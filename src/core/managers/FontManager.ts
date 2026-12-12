import type { Packages } from "src/types/types";
import { Notice, normalizePath, type TAbstractFile, TFile } from "obsidian";
import {
  CJK_STYLE_ID,
  DEVICE,
} from "src/constants/constants";
import { t } from "src/lang/helpers";
import { getXiaolaiSubsets, matchesCJKRange, preloadXiaolaiSubsets } from "src/utils/CJKLoader";
import { getVaultFontDataURL } from "src/utils/embeddedAssetUtils";
import { getFontMetrics } from "src/utils/fontMetrics";
import { isVaultFontFile, isXiaolaiSubset } from "src/utils/fontUtils";
import { FONT_URLS } from "src/constants/safeUrls";
import { fontFingerprint, isSvgEmbeddingRestricted } from "src/utils/fontMetadata";
import { getDataURL, errorlog } from "src/utils/coreUtils";
import { GoogleVaultFonts } from "./GoogleVaultFonts";
import { FALLBACK_FONT_METRICS, VAULT_FONT_PROVIDER, VaultFontRegistry } from "./VaultFontRegistry";
import { SYSTEM_FONT_PROVIDER, SystemFonts, systemFontName } from "./SystemFonts";
import type { DrawingFontFamily, FontAsset, FontNetworkPolicy, RegisteredVaultFont, VaultFontChange, VaultFontChangeFailure } from "src/types/fontRegistry";
import { isVaultFontPath } from "src/core/settings/userFontSettings";
import type { FontDefinition } from "@zsviczian/excalidraw/types/excalidraw/fonts/Fonts";
import type { FontProvider, FontProviders } from "@zsviczian/excalidraw/types/excalidraw/types";
import type ExcalidrawPlugin from "src/core/main";

declare const mainDocument: Document;

type RuntimePackageProvider = () => Packages;

/**
 * Owns CJK and custom-font discovery, document registration, and
 * readiness state while preserving the plugin's existing public font facade.
 */
export class FontManager {
  // Intentionally true to preserve the existing startup race behavior.
  private fontsReady = true;
  private unregisterFontResolvers?: () => void;
  private unregisterLocalFontMigration?: () => void;
  private readonly fontAvailabilityListeners = new Set<() => void>();
  public readonly registry: VaultFontRegistry;
  public readonly google: GoogleVaultFonts;
  public readonly system: SystemFonts;
  private migration?: Promise<void>;
  private cjkWrite?: Promise<void>;
  private readonly pendingCjk = new Map<string, Promise<ArrayBuffer | undefined>>();
  private readonly missingCjk = new Map<string, number>();

  public constructor(
    private readonly plugin: ExcalidrawPlugin,
    private readonly getRuntimePackage: RuntimePackageProvider,
  ) {
    const decode = async (data: ArrayBuffer) => {
      const codec = await this.getRuntimePackage().excalidrawLib.loadWoff2Codec();
      return codec.decompress(data).buffer;
    };
    this.registry = new VaultFontRegistry(plugin, decode);
    this.google = new GoogleVaultFonts(plugin, this.registry, decode,
      () => new (this.getRuntimePackage().excalidrawLib.FontUnavailableError)(),
      () => this.notifyFontAvailability(),
      (family) => this.refreshGoogleFontRegistration(family),
    );
    this.system = new SystemFonts(plugin.app,
      () => this.getOpenObsidianDocuments().find(doc => !doc.hidden)?.defaultView,
      decode, () => new (this.getRuntimePackage().excalidrawLib.FontUnavailableError)(),
      (names) => {
        if (names?.length && this.unregisterFontResolvers) {
          const documents = this.getOpenObsidianDocuments();
          const {Fonts} = this.getRuntimePackage().excalidrawLib;
          for (const name of names) {
            for (const face of Fonts.invalidateCustomFont(`${SYSTEM_FONT_PROVIDER}:${name}`)) {
              documents.forEach(doc => doc.fonts.delete(face));
            }
          }
        }
        this.notifyFontAvailability();
      });
    const vault = plugin.app.vault;
    const notifyFontChanged = (file: TAbstractFile, oldPath?: string) => {
      if (file instanceof TFile) {
        if (isVaultFontFile(file) || (oldPath && this.isTrackedFontPath(oldPath))) {
          if (this.registry.fileChanged(file.path, oldPath)) this.persistFontSettings();
          for (const family of this.google.reconcileSyncedFile(file.path)) {
            this.refreshGoogleFontRegistration(family);
          }
          if (this.isTrackedFontPath(file.path)) this.migrateConfiguredFonts();
          if (file.path.startsWith(this.registry.localFolder + "/")) this.reconcileManagedLocalFonts(file.path);
          this.notifyFontAvailability();
        }
      } else if (this.isTrackedFontPath(oldPath ?? file.path)) {
        if (this.registry.fileChanged(file.path, oldPath)) this.persistFontSettings();
        this.notifyFontAvailability();
      }
    };
    plugin.registerEvent(vault.on("create", notifyFontChanged));
    plugin.registerEvent(vault.on("delete", notifyFontChanged));
    plugin.registerEvent(vault.on("rename", notifyFontChanged));
    plugin.registerEvent(vault.on("modify", notifyFontChanged));
  }

  /** Whether font initialization permits the plugin readiness wait to finish. */
  public get isReady(): boolean {
    return this.fontsReady;
  }

  private getVaultFont(path: string): TFile | null {
    return this.registry.getFile(path);
  }

  private refreshGoogleFontRegistration(family: string): void {
    if (!this.unregisterFontResolvers) return;
    const documents = this.getOpenObsidianDocuments();
    const { Fonts } = this.getRuntimePackage().excalidrawLib;
    for (const face of Fonts.invalidateCustomFont(`google:${family}`)) {
      documents.forEach((document) => document.fonts.delete(face));
    }
  }

  private isTrackedFontPath(path: string): boolean {
    return [...(this.plugin.settings?.additionalFonts ?? []), this.plugin.settings?.legacyVaultFontPath,
      ...(this.plugin.settings?.userFonts?.registry ?? []).flatMap((font) => font.assets.map((asset) => asset.path))]
      .some((fontPath) => fontPath === path || fontPath?.startsWith(`${path}/`));
  }

  private persistFontSettings(): void {
    void this.registry.persist().catch((error: unknown) => errorlog({ where: "persistFontSettings", error }));
  }

  private migrateConfiguredFonts(): void {
    if (!this.unregisterFontResolvers || this.migration !== undefined) return;
    this.migration = this.registry.migrateSlots().then(() => {
      if (!this.unregisterFontResolvers) return;
      this.updateLocalFontMigration();
      this.notifyFontAvailability();
    }).catch((error: unknown) => errorlog({ where: "migrateConfiguredFonts", error }))
      .finally(() => { this.migration = undefined; });
  }

  public reconcileManagedLocalFonts(changedPath?: string): void {
    if (!this.unregisterFontResolvers) return;
    void this.registry.reconcileManagedLocalPaths(changedPath).then((updated) => {
      if (updated && this.unregisterFontResolvers) this.notifyFontAvailability();
    }).catch((error: unknown) => errorlog({ where: "reconcileManagedLocalFonts", error }));
  }

  public subscribeToFontAvailability(listener: () => void): () => void {
    this.fontAvailabilityListeners.add(listener);
    return () => this.fontAvailabilityListeners.delete(listener);
  }

  public notifyFontAvailability(): void {
    this.fontAvailabilityListeners.forEach((listener) => listener());
  }

  public updateLocalFontMigration(): void {
    const { registerObsidianLocalFontMigration } = this.getRuntimePackage().excalidrawLib;
    const path = this.plugin.settings.legacyVaultFontPath;
    this.unregisterLocalFontMigration?.();
    this.unregisterLocalFontMigration = registerObsidianLocalFontMigration(
      this.registry.settings.legacyIdentity ?? (path ? `${VAULT_FONT_PROVIDER}:${path}` : 1),
    );
  }

  private readonly resolveVaultFont: FontProvider["resolve"] = async (path) => {
    // Older drawings can name a valid path that was never kept in settings.
    // Preserve its alias on first use without adding it to the picker.
    const { FontUnavailableError } = this.getRuntimePackage().excalidrawLib;
    const file = this.getVaultFont(path);
    const entry = this.registry.findLocal(path) ??
      (file ? await this.registry.register(path, false).catch((): undefined => undefined) : undefined);
    if (entry) {
      const fontFaces: FontDefinition["fontFaces"][number][] = [];
      for (const asset of entry.assets) {
        const bytes = await this.registry.readAsset(asset);
        if (bytes) fontFaces.push({ uri: await getDataURL(bytes, "font/" + entry.metadata.format),
          descriptors: { unicodeRange: asset.unicodeRange, weight: "400", style: "normal" } });
      }
      const [first, ...rest] = fontFaces;
      if (!first || !this.unregisterFontResolvers) throw new FontUnavailableError();
      return { label: entry.label, metadata: { metrics: entry.metadata.metrics ?? FALLBACK_FONT_METRICS }, fontFaces: [first, ...rest] };
    }
    if (!file) {
      throw new FontUnavailableError();
    }
    const { dataURL, arrayBuffer } = await getVaultFontDataURL(this.plugin.app, file).catch((error: unknown) => {
      if (this.getVaultFont(path) !== file) {
        throw new FontUnavailableError();
      }
      throw error;
    });
    if (!this.unregisterFontResolvers || this.getVaultFont(path) !== file) {
      throw new FontUnavailableError();
    }
    const metrics = arrayBuffer && !file.extension.toLowerCase().startsWith("woff")
      ? getFontMetrics(arrayBuffer)
      : undefined;
    return {
      label: file.basename,
      metadata: { metrics: metrics || FALLBACK_FONT_METRICS },
      fontFaces: [{ uri: dataURL }],
    };
  };

  private getVaultPickerFonts() {
    const complete = this.registry.settings.setupComplete;
    const legacy = [...new Set(this.plugin.settings.additionalFonts)]
      .filter(Boolean)
      .flatMap((path) => {
        const file = this.getVaultFont(path);
        const registered = this.registry.findLocal(path);
        if ((complete && registered) || (!file && !registered)) return [];
        const id = registered?.id.startsWith(VAULT_FONT_PROVIDER + ":")
          ? registered.id.slice(VAULT_FONT_PROVIDER.length + 1) : path;
        return [{id, label: registered?.label ?? file.basename}];
      });
    if (!complete) return legacy;
    const offered = this.registry.availableEntries.filter(({source}) => source === "local")
      .map((entry) => ({
        id: entry.id.slice(VAULT_FONT_PROVIDER.length + 1),
        label: entry.assets.some((asset) => this.registry.getFile(asset.path))
          ? entry.label : entry.label + " · " + t("FONT_FILE_MISSING"),
      }));
    return [...offered, ...legacy];
  }

  public getFontProviders(): FontProviders {
    const systemBadge = this.getRuntimePackage().react.createElement("span", {
      className: "excalidraw-custom-font-badge excalidraw-system-font-badge",
    }, t("FONT_SYSTEM_LABEL"));
    return {
      [VAULT_FONT_PROVIDER]: { availableFonts: this.getVaultPickerFonts(), resolve: this.resolveVaultFont,
        canPreloadPreview: (key) => this.registry.findLocal(key)?.assets.some((asset) => this.registry.getFile(asset.path)) ?? !!this.getVaultFont(key) },
      google: this.google.provider(),
      [SYSTEM_FONT_PROVIDER]: this.system.provider(systemBadge),
    };
  }

  public canInlineFont(family: DrawingFontFamily): boolean {
    if (typeof family !== "string") return family !== 4;
    const system = systemFontName(family);
    if (system !== undefined) return this.system.canEmbed(system);
    const entry = family.startsWith(VAULT_FONT_PROVIDER + ":")
      ? this.registry.findLocal(family.slice(VAULT_FONT_PROVIDER.length + 1))
      : this.registry.find(family);
    return !isSvgEmbeddingRestricted(entry?.metadata.embeddingFlags) &&
      (family.startsWith("google:") || entry !== undefined) && entry?.externalEmbedding !== false;
  }

  async setNetworkPolicy(policy: FontNetworkPolicy): Promise<void> {
    this.registry.settings.network = policy;
    this.google.cancel();
    this.missingCjk.clear();
    await this.registry.persist();
    this.notifyFontAvailability();
  }

  async finishFontSetup(): Promise<void> {
    this.registry.settings.setupComplete = true;
    await this.registry.persist();
    this.notifyFontAvailability();
  }

  getPickerFavorites(): DrawingFontFamily[] {
    const local = this.registry.settings.setupComplete ? undefined
      : new Set(this.getVaultPickerFonts().map(({id}) => VAULT_FONT_PROVIDER + ":" + id));
    const google = new Set(this.google.pickerFamilies().map((name) => "google:" + name));
    return this.registry.settings.favorites.filter((family) => typeof family === "number" ||
      (family.startsWith("google:") ? google.has(family) : !local || local.has(family)));
  }

  setPickerFavorites(favorites: DrawingFontFamily[]): Promise<void> {
    const visible = new Set(this.getPickerFavorites());
    return this.setFavorites([...favorites, ...this.registry.settings.favorites.filter((family) => !visible.has(family))]);
  }

  async setFavorites(favorites: DrawingFontFamily[]): Promise<void> {
    this.registry.settings.favorites = [...new Set(favorites)];
    await this.registry.persist();
    this.notifyFontAvailability();
  }

  async setOffered(entry: RegisteredVaultFont, offered: boolean): Promise<void> {
    const remaining = this.registry.settings.offered.filter((id) => id !== entry.id);
    this.registry.settings.offered = offered ? [...remaining, entry.id] : remaining;
    await this.registry.persist();
    this.notifyFontAvailability();
  }

  /** Apply vault font choices while preserving registered identities. */
  async applyVaultFontChanges(changes: ReadonlyMap<string, VaultFontChange>,
    progress?: (path: string) => void): Promise<VaultFontChangeFailure[]> {
    const failed: VaultFontChangeFailure[] = [];
    const {vault} = this.plugin.app;
    for (const [key, {id, path: requestedPath, shown, move, externalEmbedding}] of changes) {
      let entry = id ? this.registry.find(id) : undefined;
      const asset = entry?.assets[0];
      const path = asset?.path ?? requestedPath;
      progress?.(path);
      const needsRegistration = !entry && (shown || externalEmbedding !== undefined);
      const needsFile = move || needsRegistration;
      const file = needsFile && isVaultFontPath(path) ? vault.getFileByPath(path) : null;
      if ((id && !entry) || (needsFile && (!file || !isVaultFontFile(file)))) {
        failed.push({key, path, reason: "FONT_FILE_MISSING"});
        continue;
      }
      if (needsRegistration) {
        try {
          entry = await this.registry.register(path, false, false);
        } catch {
          failed.push({key, path, reason: "FONT_VAULT_REGISTER_FAILED"});
          continue;
        }
      }
      if (externalEmbedding === true && isSvgEmbeddingRestricted(entry?.metadata.embeddingFlags)) {
        failed.push({key, path, reason: "FONT_SVG_EMBED_RESTRICTED"});
        continue;
      }
      if (move && file) {
        const reason = await this.moveLocalFontFile(file, path, asset);
        if (reason) {
          failed.push({key, path, reason});
          continue;
        }
      }
      if (entry && shown !== undefined) this.setFontOffered(entry.id, shown);
      if (entry && externalEmbedding !== undefined) entry.externalEmbedding = externalEmbedding;
    }
    await this.registry.persist();
    this.notifyFontAvailability();
    return failed;
  }

  private setFontOffered(id: RegisteredVaultFont["id"], offered: boolean): void {
    if (offered && !this.registry.settings.offered.includes(id)) this.registry.settings.offered.push(id);
    if (!offered) this.registry.settings.offered = this.registry.settings.offered.filter((font) => font !== id);
  }

  /** Apply a selection with one settings save after processing the font files. */
  async applyGoogleFontChanges(changes: ReadonlyMap<string, {stored?: boolean; offered?: boolean}>,
    progress?: (name: string) => void): Promise<string[]> {
    const failed: string[] = [];
    for (const [name, {stored, offered}] of changes) {
      progress?.(name);
      try {
        if (stored !== undefined) await this.google.setOfflineStorage(name, stored, false);
        if (offered !== undefined || (stored && !this.google.isCurated(name))) {
          this.setFontOffered(`google:${name}`, offered ?? true);
        }
      } catch { failed.push(name); }
    }
    await this.registry.persist();
    this.notifyFontAvailability();
    return failed;
  }

  private async moveLocalFontFile(file: TFile, path: string, asset?: FontAsset): Promise<VaultFontChangeFailure["reason"] | undefined> {
    if (path.startsWith(this.registry.folder + "/")) return;
    const {vault, fileManager} = this.plugin.app;
    const folder = this.registry.localFolder;
    const destination = folder + "/" + file.name;
    try {
      await this.google.ensureFolders(folder);
      const mtime = file.stat.mtime;
      if (asset && await fontFingerprint(await vault.readBinary(file)) !== asset.fingerprint) {
        return "FONT_VAULT_MOVE_CHANGED";
      }
      if (await vault.adapter.exists(destination)) return "FONT_VAULT_MOVE_CONFLICT";
      if (folder !== this.registry.localFolder || file.path !== path || file.stat.mtime !== mtime ||
        vault.getFileByPath(path) !== file) return "FONT_VAULT_MOVE_CHANGED";
      await fileManager.renameFile(file, destination);
      this.registry.fileChanged(destination, path);
    } catch {
      return "FONT_VAULT_MOVE_FAILED";
    }
  }

  /** Move managed subfolders with Obsidian's link-aware rename. Return false on a destination conflict. */
  async changeAssetFolder(folder: string): Promise<boolean> {
    if (!isVaultFontPath(folder)) throw Error("Select a folder within the vault");
    if (this.cjkWrite !== undefined) throw Error("Wait for the current built-in font installation to finish");
    const old = this.registry.folder;
    if (old === folder) return true;
    const {vault, fileManager} = this.plugin.app;
    const result = await this.google.moveAssetFolder(async () => {
      await Promise.allSettled(this.pendingCjk.values());
      const roots = ["Local", "Google Fonts", "Built-in/Xiaolai"].map((name) => ({
        from: `${old}/${name}`, to: `${folder}/${name}`,
      }));
      const moves = roots.flatMap((paths) => {
        const source = vault.getFolderByPath(paths.from);
        return source ? [{...paths, source}] : [];
      });
      if (vault.getFileByPath(folder) || moves.some(({from, to}) =>
        (folder === from || folder.startsWith(from + "/")) || vault.getAbstractFileByPath(to))) return false;
      await this.google.ensureFolders(folder);
      const moved: typeof moves = [];
      try {
        for (const move of moves) {
          const {source, from, to} = move;
          await this.google.ensureFolders(to.slice(0, to.lastIndexOf("/")));
          await fileManager.renameFile(source, to);
          moved.push(move);
          this.registry.fileChanged(to, from);
        }
      } catch (error) {
        for (const {source, from, to} of moved.reverse()) {
          try {
            await fileManager.renameFile(source, from);
            this.registry.fileChanged(from, to);
          } catch (rollbackError: unknown) { errorlog({where: "changeAssetFolder", error: rollbackError}); }
        }
        await this.registry.persist();
        throw error;
      }
      const relocate = (path: string) => {
        const root = roots.find(({from}) => path === from || path.startsWith(from + "/"));
        return root ? root.to + path.slice(root.from.length) : path;
      };
      for (const {from, to} of roots) this.registry.fileChanged(to, from);
      const settings = this.registry.settings;
      if (settings.cjkLocations) settings.cjkLocations = settings.cjkLocations.map(relocate);
      if (this.plugin.settings.fontAssetsPath) this.plugin.settings.fontAssetsPath = relocate(this.plugin.settings.fontAssetsPath);
      settings.folder = folder;
      await this.registry.persist();
      return true;
    });
    if (result) await this.google.loadCatalog();
    this.notifyFontAvailability();
    return result;
  }

  /** Returns the enabled CJK ranges when local CJK font assets are available. */
  public getCJKFontSettings(): { c: boolean; j: boolean; k: boolean } {
    return {
      c: this.plugin.settings.loadChineseFonts,
      j: this.plugin.settings.loadJapaneseFonts,
      k: this.plugin.settings.loadKoreanFonts,
    };
  }

  /** Reads a configured CJK font asset from the vault. */
  public async loadFontFromFile(
    fontName: string,
  ): Promise<ArrayBuffer | undefined> {
    const local = await this.readCjkAsset(fontName);
    if (local || !isXiaolaiSubset(fontName) || !this.google.canDownloadAutomatically() ||
        !this.unregisterFontResolvers) return local;
    const pending = this.pendingCjk.get(fontName);
    if (pending !== undefined) return pending;
    if (this.pendingCjk.size >= 4 || (this.missingCjk.get(fontName) ?? 0) > Date.now() ||
        !this.cjkAssets({ c: true, j: true, k: true }).some((face) => face.uri === fontName)) return;
    const download = this.downloadCjkAsset(fontName);
    this.pendingCjk.set(fontName, download);
    try { return await download; } finally { this.pendingCjk.delete(fontName); }
  }

  private async downloadCjkAsset(fontName: string): Promise<ArrayBuffer | undefined> {
    try {
      const bytes = await this.google.request(FONT_URLS.xiaolai + fontName, 1024 * 1024);
      if (!this.validCjkAsset(bytes) || !this.unregisterFontResolvers || !this.google.canDownloadAutomatically()) return;
      if (this.registry.settings.network === "cache") {
        const folder = this.registry.folder + "/Built-in/Xiaolai";
        const adapter = this.plugin.app.vault.adapter;
        await this.google.ensureFolders(folder);
        const path = folder + "/" + fontName;
        if (this.registry.settings.network === "cache" && !await adapter.exists(path)) await adapter.writeBinary(path, bytes);
        await this.rememberCjkLocation(folder);
      }
      return bytes;
    } catch {
      this.missingCjk.set(fontName, Date.now() + 15000);
    }
  }

  private validCjkAsset(bytes: ArrayBuffer): boolean {
    if (bytes.byteLength < 48) return false;
    const view = new DataView(bytes);
    return view.getUint32(0) === 0x774f4632 && view.getUint32(8) === bytes.byteLength;
  }

  private async readCjkAsset(fontName: string): Promise<ArrayBuffer | undefined> {
    if (!isXiaolaiSubset(fontName)) return;
    const vault = this.plugin.app.vault;
    for (const folder of this.cjkLocations()) {
      if (!folder) continue;
      const file = this.registry.getFile(normalizePath(folder + "/" + fontName));
      if (!file) continue;
      const data = await vault.readBinary(file).catch((): undefined => undefined);
      if (data && this.validCjkAsset(data)) return data;
    }
  }

  private cjkLocations(): Set<string> {
    return new Set([this.registry.folder + "/Built-in/Xiaolai", this.plugin.settings.fontAssetsPath,
      ...(this.registry.settings.cjkLocations ?? [])].filter(Boolean));
  }

  cjkAvailability() {
    const subsets = this.cjkAssets({ c: true, j: true, k: true });
    const folders = [...this.cjkLocations()];
    let hasPreviousAssets = false;
    const files = subsets.flatMap(({uri}) => {
      const currentPath = folders[0] + "/" + uri;
      const file = this.registry.getFile(currentPath) ?? folders.slice(1)
        .map((folder) => this.registry.getFile(folder + "/" + uri)).find(Boolean);
      if (file && file.path !== currentPath) hasPreviousAssets = true;
      return file ? [file] : [];
    });
    return { done: files.length, total: subsets.length, bytes: files.reduce((total, file) => total + file.stat.size, 0), hasPreviousAssets };
  }

  private async rememberCjkLocation(folder: string): Promise<void> {
    const locations = this.registry.settings.cjkLocations ??= [];
    if (!locations.includes(folder)) {
      locations.push(folder);
      await this.registry.persist();
    }
  }

  cjkAssets(languages: {c: boolean; j: boolean; k: boolean}) {
    return getXiaolaiSubsets(this.getRuntimePackage().excalidrawLib.Fonts)
      .filter((face) => isXiaolaiSubset(face.uri) && matchesCJKRange(face, languages));
  }

  async installCjk(languages: {c: boolean; j: boolean; k: boolean}, download: boolean,
    progress: (done: number, total: number, bytes: number) => void): Promise<void> {
    if (this.cjkWrite !== undefined) return this.cjkWrite;
    const install = this.writeCjkAssets(languages, download, progress);
    this.cjkWrite = install;
    try { await install; } finally { this.cjkWrite = undefined; }
  }

  private async writeCjkAssets(languages: {c: boolean; j: boolean; k: boolean}, download: boolean,
    progress: (done: number, total: number, bytes: number) => void): Promise<void> {
    const root = this.registry.folder + "/Built-in/Xiaolai";
    const faces = this.cjkAssets(languages);
    const adapter = this.plugin.app.vault.adapter;
    let done = 0, size = 0;
    for (const {uri} of faces) {
      if (!this.unregisterFontResolvers) return;
      const target = root + "/" + uri;
      let bytes = await this.readCjkAsset(uri);
      if (!bytes && download) bytes = await this.google.request(FONT_URLS.xiaolai + uri, 1024 * 1024);
      if (bytes && this.validCjkAsset(bytes)) {
        if (!await adapter.exists(target)) {
          await this.google.ensureFolders(root);
          await adapter.writeBinary(target, bytes);
          if (await fontFingerprint(await adapter.readBinary(target)) !== await fontFingerprint(bytes)) {
            throw Error("Font asset copy did not verify");
          }
        }
        done++;
        size += bytes.byteLength;
      }
      progress(done, faces.length, size);
    }
    if (download && done !== faces.length) throw Error("Font pack is incomplete");
    if (done) {
      await this.rememberCjkLocation(root);
      await this.initializeFonts();
    }
  }

  /**
   * Loads configured CJK and custom fonts into every open Obsidian document
   * and registers custom font metrics with the shared Excalidraw runtime.
   */
  public async initializeFonts(): Promise<void> {
    const { excalidrawLib } = this.getRuntimePackage();
    this.unregisterFontResolvers ??= excalidrawLib.registerFontResolvers({
      [VAULT_FONT_PROVIDER]: this.resolveVaultFont,
      google: (family) => this.google.resolve(family),
      [SYSTEM_FONT_PROVIDER]: this.system.resolve,
    });
    if (!this.unregisterLocalFontMigration) {
      this.updateLocalFontMigration();
      this.migrateConfiguredFonts();
      this.reconcileManagedLocalFonts();
      void excalidrawLib.loadGoogleFontCatalog().then(({fonts}) => {
        this.google.setCurated(fonts);
        if (this.unregisterFontResolvers) this.notifyFontAvailability();
      }).catch(() => this.notifyFontAvailability());
    }
    const documents = this.getOpenObsidianDocuments();
    const loadedCjk = await preloadXiaolaiSubsets(
      excalidrawLib.Fonts,
      this.getCJKFontSettings(),
      documents,
      (filename) => this.readCjkAsset(filename),
    );
    if (!this.unregisterFontResolvers) return;
    if (loadedCjk === false) {
      new Notice(
        t("FONTS_LOAD_ERROR") + this.plugin.settings.fontAssetsPath,
        6000,
      );
    }

    if (loadedCjk) {
      documents.forEach((doc) => doc.getElementById(CJK_STYLE_ID)?.remove());
      new Notice(t("FONTS_LOADED"));
    }

    this.fontsReady = true;
  }

  /** Removes custom and CJK font registrations from all open documents. */
  public removeFonts(): void {
    const documents = this.getOpenObsidianDocuments();
    const fonts = this.unregisterFontResolvers && this.getRuntimePackage().excalidrawLib.Fonts;
    const vaultFontFaces = fonts
      ? [...fonts.registered]
        .flatMap(([family, entry]) =>
          typeof family === "string" && (family.startsWith(`${VAULT_FONT_PROVIDER}:`) || family.startsWith("google:") ||
            systemFontName(family) !== undefined)
            ? entry.fontFaces.map(({ fontFace }) => fontFace)
            : [],
        )
      : [];
    if (fonts) {
      const fontSets = documents.map((doc) => doc.fonts);
      getXiaolaiSubsets(fonts).forEach(({face}) => face.clearManagedFace(fontSets));
    }
    this.unregisterFontResolvers?.();
    this.unregisterFontResolvers = undefined;
    this.unregisterLocalFontMigration?.();
    this.unregisterLocalFontMigration = undefined;
    documents.forEach((ownerDocument) => {
      vaultFontFaces.forEach((face) => ownerDocument.fonts.delete(face));
      const oldCJKFontStylesheet = ownerDocument.getElementById(CJK_STYLE_ID);
      if (oldCJKFontStylesheet) {
        ownerDocument.head.removeChild(oldCJKFontStylesheet);
      }
    });
  }

  public destroy(): void {
    this.removeFonts();
    this.google.destroy();
    this.system.destroy();
    this.registry.destroy();
    this.fontAvailabilityListeners.clear();
  }

  private getOpenObsidianDocuments(): Document[] {
    const visitedDocuments = new Set<Document>([mainDocument]);
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const ownerDocument = DEVICE.isMobile
        ? mainDocument
        : leaf.view.containerEl.ownerDocument;
      if (!ownerDocument || visitedDocuments.has(ownerDocument)) {
        return;
      }
      visitedDocuments.add(ownerDocument);
    });
    return Array.from(visitedDocuments);
  }
}
