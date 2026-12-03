import { normalizePath, type TFile } from "obsidian";
import type ExcalidrawPlugin from "src/core/main";
import type { FontAsset, RegisteredVaultFont } from "src/types/fontRegistry";
import { DEFAULT_USER_FONTS, isVaultFontPath } from "src/core/settings/userFontSettings";
import { fontFingerprint, inspectVaultFont, localFontIdentity, MAX_FONT_BYTES, type DecodeWoff2 } from "src/utils/fontMetadata";
import type { VaultFontMetadata } from "src/utils/fontMetadata";
import { isVaultFontFile } from "src/utils/fontUtils";

export const VAULT_FONT_PROVIDER = "com.sketch-your-mind.excalidraw.vault";
export const FALLBACK_FONT_METRICS = { unitsPerEm: 1000, ascender: 750, descender: -250, lineHeight: 1.2 };
const maxRecoveryCandidates = 64;

/** Persistent locations and fingerprints for a vault's font identities. */
export class VaultFontRegistry {
  private readonly imports = new Map<string, Promise<RegisteredVaultFont>>();
  private readonly inspected = new Map<string, { mtime: number; size: number; metadata: Promise<VaultFontMetadata> }>();
  private bySize?: Map<number, TFile[]>;
  private recovery = new Map<string, Promise<ArrayBuffer | undefined>>();
  private readonly missing = new Set<string>();
  private closed = false;

  constructor(private readonly plugin: ExcalidrawPlugin, private readonly decode: DecodeWoff2) {}

  get settings() {
    return this.plugin.settings.userFonts ??= structuredClone(DEFAULT_USER_FONTS);
  }

  get folder(): string {
    return normalizePath(this.settings.folder || `${this.plugin.settings.folder}/Fonts`);
  }

  get localFolder(): string {
    return this.folder + "/Local";
  }

  getFile(path: string): TFile | null {
    if (!isVaultFontPath(path)) return null;
    const file = this.plugin.app.vault.getFileByPath(path);
    return file?.path === path && isVaultFontFile(file) && file.stat.size <= MAX_FONT_BYTES ? file : null;
  }

  find(id: string): RegisteredVaultFont | undefined {
    return this.settings.registry.find((entry) => entry.id === id);
  }

  findLocal(id: string): RegisteredVaultFont | undefined {
    return this.find(`${VAULT_FONT_PROVIDER}:${id}`) ??
      this.settings.registry.find((entry) => entry.aliases.includes(id));
  }

  /** Look up the already registered identity for an inspected font file. */
  findByMetadata(metadata: VaultFontMetadata): RegisteredVaultFont | undefined {
    // Keep an existing local identity. An exact match for a known complete Google
    // face can use its canonical ID without guessing from a family name.
    return this.find(`${VAULT_FONT_PROVIDER}:${localFontIdentity(metadata)}`) ??
      this.settings.registry.find((entry) => entry.source === "google" && entry.assets.length === 1 &&
        entry.assets[0].fingerprint === metadata.fingerprint);
  }

  async persist(): Promise<void> {
    if (!this.closed) await this.plugin.saveSettings();
  }

  async register(path: string, offer = true, persist = true): Promise<RegisteredVaultFont> {
    const existing = this.imports.get(path);
    if (existing !== undefined) {
      const entry = await existing;
      if (offer && !this.settings.offered.includes(entry.id)) {
        this.settings.offered.push(entry.id);
        if (persist) await this.persist();
      }
      return entry;
    }
    const registration = this.inspectAndRegister(path, offer, persist);
    this.imports.set(path, registration);
    try {
      return await registration;
    } finally {
      this.imports.delete(path);
    }
  }

  inspect(file: TFile): Promise<VaultFontMetadata> {
    const {size, mtime} = file.stat;
    if (size > MAX_FONT_BYTES || this.closed) return Promise.reject(Error("Font file is unavailable"));
    const cached = this.inspected.get(file.path);
    if (cached?.size === size && cached.mtime === mtime) return cached.metadata;
    const metadata = this.plugin.app.vault.readBinary(file)
      .then((bytes) => inspectVaultFont(bytes, this.decode));
    if (this.inspected.size >= 100) {
      const [oldest] = this.inspected.keys();
      this.inspected.delete(oldest);
    }
    this.inspected.set(file.path, { size, mtime, metadata });
    return metadata;
  }

  private async inspectAndRegister(path: string, offer: boolean, persist: boolean): Promise<RegisteredVaultFont> {
    const file = this.getFile(path);
    if (!file) throw Error("Font file is unavailable");
    const mtime = file.stat.mtime;
    const metadata = await this.inspect(file);
    if (metadata.axes.length) throw Error("Use a fixed face instead of a variable font");
    if (this.closed || file !== this.getFile(path) || mtime !== file.stat.mtime) throw Error("Font changed while being inspected");
    const known = this.findByMetadata(metadata);
    const asset = {path, fingerprint: metadata.fingerprint, size: file.stat.size};
    const entry: RegisteredVaultFont = known ?? {
      id: `${VAULT_FONT_PROVIDER}:${localFontIdentity(metadata)}`, label: metadata.fullName,
      source: "local", metadata, metadataVersion: 1, assets: [asset], aliases: [],
    };
    if (!known) this.settings.registry.push(entry);
    if (offer && !this.settings.offered.includes(entry.id)) this.settings.offered.push(entry.id);
    if (known && !known.assets.length) known.assets.push(asset);
    if (known && !this.getFile(known.assets[0].path)) known.assets[0].path = path;
    if (!entry.aliases.includes(path) && !this.findLocal(path)) entry.aliases.push(path);
    if (persist) await this.persist();
    return entry;
  }

  async migrateSlots(): Promise<void> {
    if (this.settings.migrationVersion === 1) return;
    const legacy = this.plugin.settings.legacyVaultFontPath;
    const paths = [...new Set([...(this.plugin.settings.additionalFonts ?? []), legacy].filter(Boolean))];
    if (!paths.length) return;
    const migrated: RegisteredVaultFont["id"][] = [];
    for (const path of paths) {
      if (this.closed || !this.getFile(path)) continue;
      try {
        const entry = this.findLocal(path) ?? await this.register(path);
        migrated.push(entry.id);
        if (path === legacy) this.settings.legacyIdentity ??= entry.id;
      } catch {
        // A missing, unsupported or malformed legacy asset keeps its original path resolver.
      }
    }
    if (this.closed) return;
    this.settings.offered = [...new Set([...migrated, ...this.settings.offered])];
    // Keep retrying only while a configured path has no registered identity.
    if (paths.every((path) => this.findLocal(path))) this.settings.migrationVersion = 1;
    if (migrated.length || this.settings.migrationVersion) await this.persist();
  }

  private async readMatching(file: TFile, asset: FontAsset): Promise<ArrayBuffer | undefined> {
    if (file.stat.size !== asset.size) return;
    const bytes = await this.plugin.app.vault.readBinary(file).catch((): undefined => undefined);
    if (!this.closed && bytes && await fontFingerprint(bytes) === asset.fingerprint) return bytes;
  }

  /** Repair saved locations left behind by a move, before the picker reads them. */
  async reconcileManagedLocalPaths(changedPath?: string): Promise<boolean> {
    const settings = this.settings;
    const folder = this.localFolder;
    let updated = false;
    for (const entry of settings.registry) {
      if (entry.source !== "local" || entry.assets.length !== 1) continue;
      const [asset] = entry.assets;
      const previous = asset.path;
      const destination = folder + "/" + previous.slice(previous.lastIndexOf("/") + 1);
      if (previous === destination || (changedPath && destination !== changedPath) || this.getFile(previous)) continue;
      const file = this.getFile(destination);
      if (!file || !await this.readMatching(file, asset)) continue;
      if (this.closed || settings !== this.settings || folder !== this.localFolder) return false;
      if (asset.path !== previous || file !== this.getFile(destination)) continue;
      asset.path = destination;
      updated = true;
    }
    if (updated) await this.persist();
    return updated;
  }

  /** Recheck missing registered fonts when the user opens vault font management. */
  async reconcileMovedLocalFiles(): Promise<boolean> {
    const settings = this.settings;
    const assets = settings.registry.filter(({source}) => source === "local")
      .flatMap(({assets}) => assets).filter(({path}) => !this.getFile(path));
    if (this.closed || !assets.length) return false;
    this.bySize = undefined;
    this.missing.clear();
    let updated = false;
    for (const asset of assets) {
      const previous = asset.path;
      await this.readAsset(asset, false);
      if (this.closed || settings !== this.settings) return false;
      if (asset.path !== previous) updated = true;
    }
    if (updated) await this.persist();
    return updated;
  }

  async readAsset(asset: FontAsset, persist = true): Promise<ArrayBuffer | undefined> {
    const file = this.getFile(asset.path);
    const exact = file && await this.readMatching(file, asset);
    if (exact) return exact;
    const key = asset.fingerprint;
    if (this.missing.has(key)) return;
    const pending = this.recovery.get(key);
    if (pending !== undefined) return pending;
    const find = this.recoverAsset(asset, persist);
    this.recovery.set(key, find);
    try {
      const { bySize } = this;
      const bytes = await find;
      if (!bytes && bySize === this.bySize) this.missing.add(key);
      return bytes;
    } finally {
      this.recovery.delete(key);
    }
  }

  private async recoverAsset(asset: FontAsset, persist: boolean): Promise<ArrayBuffer | undefined> {
    if (!this.bySize) {
      this.bySize = new Map();
      for (const file of this.plugin.app.vault.getFiles().filter(isVaultFontFile)) {
        const group = this.bySize.get(file.stat.size);
        if (group) group.push(file);
        else this.bySize.set(file.stat.size, [file]);
      }
    }
    const candidates = this.bySize.get(asset.size) ?? [];
    if (candidates.length > maxRecoveryCandidates) return;
    const previous = asset.path;
    for (const candidate of candidates) {
      if (this.closed) return;
      const bytes = await this.readMatching(candidate, asset);
      if (bytes && asset.path === previous && candidate === this.getFile(candidate.path)) {
        asset.path = candidate.path;
        if (persist) await this.persist();
        return bytes;
      }
    }
  }

  async relink(entry: RegisteredVaultFont, path: string): Promise<void> {
    const file = this.getFile(path);
    const asset = entry.assets.length === 1 ? entry.assets[0] : undefined;
    if (!file || !asset || !await this.readMatching(file, asset)) throw Error("Font fingerprint does not match");
    asset.path = file.path;
    await this.persist();
  }

  /** Indexed recovery runs only when a known location fails to resolve. */
  fileChanged(path: string, oldPath?: string): boolean {
    this.bySize = undefined;
    this.missing.clear();
    this.inspected.delete(path);
    if (oldPath) this.inspected.delete(oldPath);
    let updated = false;
    if (oldPath) {
      for (const entry of this.settings.registry) {
        for (const asset of entry.assets) {
          if (asset.path === oldPath || asset.path.startsWith(oldPath + "/")) {
            asset.path = path + asset.path.slice(oldPath.length);
            updated = true;
          }
        }
      }
    }
    return updated;
  }

  get availableEntries() {
    return this.settings.registry.filter((entry) => this.settings.offered.includes(entry.id));
  }

  destroy(): void {
    this.closed = true;
    this.inspected.clear();
    this.bySize = undefined;
  }
}
