import { normalizePath, requestUrl } from "obsidian";
import type ExcalidrawPlugin from "src/core/main";
import type { FontKind, FontProvider } from "@zsviczian/excalidraw/types/excalidraw/types";
import type { FontDefinition } from "@zsviczian/excalidraw/types/excalidraw/fonts/Fonts";
import type { RegisteredVaultFont } from "src/types/fontRegistry";
import { getDataURL } from "src/utils/coreUtils";
import { fontFingerprint, inspectVaultFont, MAX_FONT_BYTES, type DecodeWoff2 } from "src/utils/fontMetadata";
import { FONT_URLS } from "src/constants/safeUrls";
import { CATALOG_FILE, compactGoogleCatalog, GOOGLE_FAMILY_PATTERN, MAX_CATALOG_BYTES, readGoogleCatalog, type GoogleFontCategory } from "src/utils/googleFontCatalog";
import { FALLBACK_FONT_METRICS, VaultFontRegistry } from "./VaultFontRegistry";

type CatalogFont = { name: string; kind: FontKind; category?: GoogleFontCategory; previewText?: string; metrics?: FontDefinition["metadata"]["metrics"] };
const SUBSET_PATTERN = /^(?:U\+[0-9a-f]{1,6}(?:-[0-9a-f]{1,6})?)(?:,\s*U\+[0-9a-f]{1,6}(?:-[0-9a-f]{1,6})?)*$/i;
const MAX_FAMILY_BYTES = 48 * 1024 * 1024;
const MAX_CATALOG_RESPONSE = 8 * 1024 * 1024;
const MAX_PREVIEW_BYTES = 24 * 1024;
const RETRY_DELAY = 15_000;

function isGoogleFontBinary(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.origin === FONT_URLS.googleBinaries && !parsed.username && !parsed.password &&
      !parsed.search && !parsed.hash && /^\/s\/[a-z\d]+\/v\d+\/[A-Za-z0-9_-]+\.woff2$/i.test(parsed.pathname);
  } catch { return false; }
}

// Google returns text= subsets from a different path than installable families.
function isGooglePreviewBinary(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.origin === FONT_URLS.googleBinaries && !parsed.username && !parsed.password && !parsed.hash &&
      parsed.pathname === "/l/font" && /^\?kit=[\w-]{1,2048}&skey=[0-9a-f]{1,32}&v=v\d+$/.test(parsed.search);
  } catch { return false; }
}

/** Parse only normal, weight-400 Google CSS faces from a fixed HTTPS origin. */
export function parseGoogleRegularFaces(css: string, family: string, allowBinary = isGoogleFontBinary):
  {uri: string; unicodeRange?: string}[] {
  const faces = Array.from(css.matchAll(/@font-face\s*\{([^{}]+)\}/g)).flatMap(([, rule]) => {
    const properties = new Map(Array.from(rule.matchAll(/(?:^|;)\s*([a-z-]+):\s*([^;]+)/gi), ([, key, value]) => [key, value.trim()]));
    const label = properties.get("font-family")?.replace(/^['"]|['"]$/g, "");
    if (label !== family || properties.get("font-style") !== "normal" || properties.get("font-weight") !== "400") return [];
    const url = properties.get("src")?.match(/url\(\s*['"]?(https:\/\/[^\s'")]+)['"]?\s*\)\s*format\(['"]woff2['"]\)/i)?.[1];
    if (!url) return [];
    if (!allowBinary(url)) return [];
    const unicodeRange = properties.get("unicode-range");
    if (unicodeRange && (!SUBSET_PATTERN.test(unicodeRange) ||
      unicodeRange.split(",").some((range) => {
        const [low, high = low] = range.trim().slice(2).split("-").map((hex) => parseInt(hex, 16));
        return low > high || high > 0x10ffff;
      }))) return [];
    return [{ uri: url, unicodeRange }];
  });
  if (!faces.length || faces.length > 200) throw Error("No usable Google regular faces");
  return faces;
}

/** Vault-backed Google provider. Browser FontFaces and exports receive only local data URLs. */
export class GoogleVaultFonts {
  private readonly curated = new Map<string, CatalogFont>();
  private catalog = new Map<string, CatalogFont>();
  private catalogStamp?: string;
  private catalogRefresh?: Promise<"updated" | "unchanged">;
  private catalogRefreshGeneration = 0;
  private readonly pending = new Map<string, Promise<FontDefinition>>();
  private readonly removing = new Set<string>();
  private readonly cooldown = new Map<string, number>();
  private readonly partial = new Map<string, Set<string>>();
  private readonly active = new Set<AbortController>();
  private running = 0;
  private closed = false;
  private moving = false;

  constructor(
    private readonly plugin: ExcalidrawPlugin,
    private readonly registry: VaultFontRegistry,
    private readonly decode: DecodeWoff2,
    private readonly unavailable: () => Error,
    private readonly changed: () => void,
    private readonly refreshRegistration?: (family: string) => void,
  ) {}

  setCurated(fonts: readonly CatalogFont[]): void {
    for (const font of fonts) this.curated.set(font.name, font);
  }

  get families(): CatalogFont[] {
    const fonts = new Map(this.catalog);
    for (const [name, font] of this.curated) fonts.set(name, { ...font, category: fonts.get(name)?.category });
    for (const id of [...this.registry.settings.offered, ...this.registry.settings.registry.map(({id}) => id)]) {
      if (!id.startsWith("google:")) continue;
      const name = id.slice(7);
      if (!fonts.has(name)) fonts.set(name, {name, kind: "normal"});
    }
    return [...fonts.values()];
  }

  isCurated(family: string): boolean {
    return this.curated.has(family);
  }

  get compatibleFamilies(): string[] {
    return [...this.curated.keys()];
  }

  get hasCatalog(): boolean {
    return this.catalog.size > 0;
  }

  private info(family: string): CatalogFont | undefined {
    return this.curated.get(family) ?? this.catalog.get(family);
  }

  private get root() { return this.registry.folder + "/Google Fonts"; }

  async loadCatalog(): Promise<void> {
    const path = this.root + "/" + CATALOG_FILE;
    const adapter = this.plugin.app.vault.adapter;
    const stat = await adapter.stat(path).catch((): undefined => undefined);
    const stamp = path + ":" + stat?.mtime + ":" + stat?.size;
    if (this.closed || path !== this.root + "/" + CATALOG_FILE || stamp === this.catalogStamp) return;
    if (stat?.type !== "file" || stat.size > MAX_CATALOG_BYTES) {
      this.catalog = new Map();
      this.catalogStamp = stamp;
      return;
    }
    try {
      const rows = readGoogleCatalog(await adapter.read(path));
      if (this.closed || path !== this.root + "/" + CATALOG_FILE) return;
      this.catalog = new Map(rows.map(([name, kind, previewText, category]) =>
        [name, {name, kind, category, previewText: previewText || undefined}]));
      this.catalogStamp = stamp;
    } catch {
      // Sync may still be writing the file. Keep the last successfully read catalog.
    }
  }

  /** Refresh the saved catalog and report whether it changed. */
  refreshCatalog(): Promise<"updated" | "unchanged"> {
    this.catalogRefresh ??= this.downloadCatalog().finally(() => { this.catalogRefresh = undefined; });
    return this.catalogRefresh;
  }

  private async downloadCatalog(): Promise<"updated" | "unchanged"> {
    if (!this.canDownload()) throw this.unavailable();
    const root = this.root;
    const generation = this.catalogRefreshGeneration;
    // The public metadata endpoint omits CORS headers. Only this explicit,
    // fixed catalog request uses Obsidian's native HTTP API.
    const response = await requestUrl({url: FONT_URLS.googleCatalog});
    if (response.status !== 200 || response.arrayBuffer.byteLength > MAX_CATALOG_RESPONSE ||
        !this.canDownload() || generation !== this.catalogRefreshGeneration || root !== this.root) throw this.unavailable();
    const data = compactGoogleCatalog(new TextDecoder().decode(response.arrayBuffer));
    if (new TextEncoder().encode(data).byteLength > MAX_CATALOG_BYTES) throw this.unavailable();
    await this.ensureFolders(root);
    if (!this.canDownload() || generation !== this.catalogRefreshGeneration || root !== this.root) throw this.unavailable();
    const adapter = this.plugin.app.vault.adapter;
    // Serialize the replacement with other adapter writers and preserve the
    // existing snapshot if the download or validation failed.
    const path = root + "/" + CATALOG_FILE;
    const exists = await adapter.exists(path);
    const unchanged = exists && await adapter.read(path).catch((): undefined => undefined) === data;
    if (!this.canDownload() || generation !== this.catalogRefreshGeneration || root !== this.root) throw this.unavailable();
    if (unchanged) {
      await this.loadCatalog();
      return "unchanged";
    }
    if (exists) await adapter.process(path, () => data);
    else await adapter.write(path, data);
    this.catalogStamp = undefined;
    await this.loadCatalog();
    this.changed();
    return "updated";
  }

  private familyFolder(family: string): string {
    if (!GOOGLE_FAMILY_PATTERN.test(family)) throw this.unavailable();
    return this.root + "/" + encodeURIComponent(family);
  }

  cancel(): void {
    for (const controller of this.active) controller.abort();
    this.catalogRefreshGeneration++;
    this.cooldown.clear();
  }

  destroy(): void {
    this.closed = true;
    this.cancel();
  }

  /** Quiesce requests and vault writers before relocating these assets. */
  async moveAssetFolder<T>(move: () => Promise<T>): Promise<T> {
    if (this.closed || this.moving || this.removing.size) throw this.unavailable();
    this.moving = true;
    this.cancel();
    try {
      await Promise.allSettled([...this.pending.values(), this.catalogRefresh]);
      return await move();
    } finally { this.moving = false; }
  }

  reconcileSyncedFile(path: string): string[] {
    const families: string[] = [];
    for (const [family, missing] of this.partial) {
      if (missing.delete(path)) families.push(family);
      if (!missing.size) this.partial.delete(family);
    }
    return families;
  }

  private canDownload(): boolean {
    return !this.closed && !this.moving && this.registry.settings.network !== "offline";
  }

  canDownloadAutomatically(): boolean {
    const {network, setupComplete} = this.registry.settings;
    return !this.closed && !this.moving && setupComplete === true && (network === "on-demand" || network === "cache");
  }

  async request(url: string, limit: number, signal?: AbortSignal): Promise<ArrayBuffer> {
    if (!(url.startsWith(FONT_URLS.googleCss + "?") ||
      isGoogleFontBinary(url) || url.startsWith(FONT_URLS.xiaolai))) throw this.unavailable();
    return this.fetchBytes(url, limit, signal);
  }

  /** Fetch only the public catalog name's glyphs. Preview bytes never enter the registry. */
  async preview(family: string, signal: AbortSignal): Promise<ArrayBuffer> {
    if (!this.registry.settings.setupComplete || !this.info(family)) throw this.unavailable();
    const url = new URL(FONT_URLS.googleCss);
    url.searchParams.set("family", family + ":wght@400");
    url.searchParams.set("text", family);
    const css = new TextDecoder().decode(await this.request(url.href, 4096, signal));
    const faces = parseGoogleRegularFaces(css, family, isGooglePreviewBinary);
    if (faces.length !== 1) throw this.unavailable();
    const bytes = await this.fetchBytes(faces[0].uri, MAX_PREVIEW_BYTES, signal);
    if (bytes.byteLength < 48 || new DataView(bytes).getUint32(0) !== 0x774f4632) throw this.unavailable();
    return bytes;
  }

  private async fetchBytes(url: string, limit: number, signal?: AbortSignal): Promise<ArrayBuffer> {
    if (!this.canDownload() || limit <= 0) throw this.unavailable();
    const controller = new AbortController();
    this.active.add(controller);
    const abort = () => controller.abort();
    signal?.addEventListener("abort", abort, {once: true});
    const timer = window.setTimeout(abort, 20000);
    try {
      if (signal?.aborted) throw this.unavailable();
      // These public CORS endpoints support a cancellable, byte-limited stream.
      // Obsidian's requestUrl buffers the entire response before returning.
      const response = await window.fetch(url, { signal: controller.signal, credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
      if (!response.ok || !response.body || Number(response.headers.get("content-length")) > limit) throw this.unavailable();
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > limit) throw this.unavailable();
          chunks.push(value);
        }
      } finally {
        await reader.cancel();
      }
      if (!this.canDownload() || controller.signal.aborted) throw this.unavailable();
      const result = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return result.buffer;
    } finally {
      window.clearTimeout(timer);
      this.active.delete(controller);
      signal?.removeEventListener("abort", abort);
    }
  }

  async ensureFolders(path: string): Promise<void> {
    const adapter = this.plugin.app.vault.adapter;
    let parent = "";
    for (const part of normalizePath(path).split("/")) {
      parent = parent ? parent + "/" + part : part;
      if (!await adapter.exists(parent)) {
        await adapter.mkdir(parent).catch(async (error: unknown) => {
          if (!await adapter.exists(parent)) throw error;
        });
      }
    }
  }

  private async saveFontAsset(path: string, bytes: ArrayBuffer): Promise<void> {
    const {vault} = this.plugin.app;
    // The Vault API indexes the file before returning, so Apply can immediately
    // report the correct offline state even before the filesystem watcher runs.
    const parent = path.slice(0, path.lastIndexOf("/"));
    if (!vault.getFolderByPath(parent)) {
      await vault.createFolder(parent).catch((error: unknown) => {
        if (!vault.getFolderByPath(parent)) throw error;
      });
    }
    if (!this.canDownload()) throw this.unavailable();
    if (!vault.getFileByPath(path)) await vault.createBinary(path, bytes);
  }

  async restoreManifest(family: string, persist = true): Promise<RegisteredVaultFont | undefined> {
    const registryEntry = this.registry.find("google:" + family);
    if (registryEntry) return registryEntry;
    const folder = this.familyFolder(family);
    const adapter = this.plugin.app.vault.adapter;
    const bytes = await adapter.read(folder + "/manifest.json").catch(() => "");
    if (!bytes || bytes.length > 256000) return;
    try {
      const entry = JSON.parse(bytes) as RegisteredVaultFont;
      if (entry.id !== "google:" + family || entry.source !== "google" || entry.metadataVersion !== 1 ||
          !entry.metadata || !Array.isArray(entry.assets) || !entry.assets.length || entry.assets.length > 200 ||
          entry.assets.some((asset) => typeof asset.path !== "string" ||
            !asset.path.endsWith("/Google Fonts/" + encodeURIComponent(family) + "/" + asset.fingerprint + ".woff2") ||
            !/^[a-f0-9]{64}$/.test(asset.fingerprint) || !Number.isInteger(asset.size) || asset.size <= 0 ||
            asset.size > MAX_FONT_BYTES || (asset.unicodeRange && !SUBSET_PATTERN.test(asset.unicodeRange)))) return;
      if (this.closed || this.moving || folder !== this.familyFolder(family)) return;
      // Vault folder moves may leave old absolute paths in downloaded manifests.
      // Always use the verified filenames within the current family folder.
      for (const asset of entry.assets) asset.path = folder + "/" + asset.fingerprint + ".woff2";
      this.registry.settings.registry.push(entry);
      if (persist) await this.registry.persist();
      return entry;
    } catch { return; }
  }

  isLocal(family: string): boolean {
    const entry = this.registry.find("google:" + family);
    return !!entry?.assets.length && entry.assets.every((asset) => this.registry.getFile(asset.path));
  }

  private ownsAssets(entry: RegisteredVaultFont, family: string): boolean {
    const folder = this.familyFolder(family);
    return entry.source === "google" && entry.assets.length > 0 && entry.assets.every((asset) =>
      asset.remote && isGoogleFontBinary(asset.remote) &&
      asset.path === folder + "/" + asset.fingerprint + ".woff2" &&
      !this.registry.settings.registry.some((other) => other !== entry &&
        other.assets.some(({path}) => path === asset.path)),
    );
  }

  /** Distinguish managed downloads from linked vault fonts and incomplete downloads. */
  offlineState(family: string): "missing" | "partial" | "stored" | "linked" {
    const entry = this.registry.find("google:" + family);
    if (!entry || !GOOGLE_FAMILY_PATTERN.test(family)) return "missing";
    const available = entry.assets.filter(({path}) => this.registry.getFile(path)).length;
    if (!available) return "missing";
    if (!this.ownsAssets(entry, family)) return available === entry.assets.length ? "linked" : "missing";
    return available === entry.assets.length ? "stored" : "partial";
  }

  /** Store a family, or trash only verified downloads while retaining its saved font identity. */
  async setOfflineStorage(family: string, store: boolean, persist = true): Promise<void> {
    if (store) {
      await this.resolve(family, true, persist);
      this.refreshRegistration?.(family);
      if (persist) this.changed();
      return;
    }
    if (this.closed || this.moving || !GOOGLE_FAMILY_PATTERN.test(family) || this.removing.has(family)) throw this.unavailable();
    this.removing.add(family);
    try {
      await this.pending.get(family)?.catch((): undefined => undefined);
      const entry = this.registry.find("google:" + family);
      if (!entry) return;
      if (!this.ownsAssets(entry, family)) throw this.unavailable();
      const {vault, fileManager} = this.plugin.app;
      const verified = [];
      for (const {path, fingerprint, size} of entry.assets) {
        const file = this.registry.getFile(path);
        if (!file) continue;
        const bytes = await vault.readBinary(file);
        if (bytes.byteLength !== size || await fontFingerprint(bytes) !== fingerprint) throw this.unavailable();
        verified.push({path, file, mtime: file.stat.mtime});
      }
      for (const {path, file, mtime} of verified) {
        if (this.closed || this.registry.find(entry.id) !== entry || !this.ownsAssets(entry, family) ||
            this.registry.getFile(path) !== file || file.stat.mtime !== mtime) throw this.unavailable();
        await fileManager.trashFile(file);
      }
    } finally {
      this.removing.delete(family);
      this.partial.delete(family);
      this.cooldown.delete(family);
      this.refreshRegistration?.(family);
      if (persist) this.changed();
    }
  }

  matchingRegularFamily(entry: RegisteredVaultFont): string | undefined {
    const meta = entry.metadata;
    return meta.weight === 400 && !meta.italic && !meta.axes.length && this.info(meta.family)
      ? meta.family : undefined;
  }

  async confirmLocalFamily(entry: RegisteredVaultFont): Promise<void> {
    const name = this.matchingRegularFamily(entry);
    if (!name) throw this.unavailable();
    const previous = await this.restoreManifest(name);
    const ranges = entry.metadata.unicodeRanges?.join(", ");
    const assets = entry.assets.map((asset) => ({...asset, unicodeRange: asset.unicodeRange ?? ranges}));
    if (previous) {
      const additions = assets.filter(({fingerprint}) => !previous.assets.some((asset) => asset.fingerprint === fingerprint));
      if (!additions.length) return;
      const prior = previous.metadata;
      if (previous.externalEmbedding !== false || !prior.postScriptName || prior.postScriptName !== entry.metadata.postScriptName ||
          !prior.version || prior.version !== entry.metadata.version ||
          prior.format !== entry.metadata.format ||
          previous.assets.length + additions.length > 200 ||
          JSON.stringify(prior.metrics) !== JSON.stringify(entry.metadata.metrics) ||
          !this.disjointSubsets([...previous.assets, ...additions])) {
        throw Error("The canonical family already has different font files");
      }
      previous.assets.push(...additions);
      this.refreshRegistration?.(name);
      this.changed();
      await this.registry.persist();
      return;
    }
    const id = `google:${name}` as const;
    this.registry.settings.registry.push({ ...entry, id, label: name, source: "google",
      assets, aliases: [], externalEmbedding: false });
    if (!this.registry.settings.offered.includes(id)) this.registry.settings.offered.push(id);
    this.refreshRegistration?.(name);
    await this.registry.persist();
    this.changed();
  }

  private disjointSubsets(assets: RegisteredVaultFont["assets"]): boolean {
    if (assets.some(({ unicodeRange }) => !unicodeRange || !SUBSET_PATTERN.test(unicodeRange))) return false;
    const ranges = assets.flatMap(({ unicodeRange }, source) => unicodeRange.split(",").map((range) => {
      const [first, last = first] = range.trim().slice(2).split("-").map((value) => parseInt(value, 16));
      return {first, last, source};
    })).sort((a, b) => a.first - b.first);
    let activeEnd = -1;
    let activeSource = -1;
    for (const {first, last, source} of ranges) {
      if (first <= activeEnd && source !== activeSource) return false;
      if (last > activeEnd) {
        activeEnd = last;
        activeSource = source;
      }
    }
    return true;
  }

  provider(): FontProvider {
    const describe = (name: string) => ({ id: name, label: name });
    const list = () => this.pickerFamilies();
    return {
      availableFonts: list().map(describe),
      resolve: (name) => this.resolve(name),
      canPreloadPreview: (name) => this.isLocal(name),
      isUnavailable: (name) => !this.isLocal(name) &&
        (!this.canDownloadAutomatically() || (this.cooldown.get(name) ?? 0) > Date.now()),
      getKind: (name) => this.info(name)?.kind,
      getPreviewText: (name) => this.info(name)?.previewText ?? "",
      search: async (query, {signal}) => ({
        kind: "match",
        fonts: signal.aborted ? [] : list().filter((name) => name.toLowerCase().includes(query.toLowerCase())).map(describe),
      }),
      loadMore: async ({ offset, limit, signal }) => signal.aborted ? [] : list().slice(offset, offset + limit).map(describe),
    };
  }

  pickerFamilies(): string[] {
    if (!this.registry.settings.setupComplete) return [];
    const offered = this.registry.settings.offered.filter((id) => id.startsWith("google:")).map((id) => id.slice(7));
    const automatic = this.canDownloadAutomatically();
    return [...new Set([...this.curated.keys(), ...offered])]
      .filter((name) => automatic || this.isLocal(name));
  }

  async resolve(family: string, install = false, persist = true): Promise<FontDefinition> {
    if (!GOOGLE_FAMILY_PATTERN.test(family) || this.closed || this.moving || this.removing.has(family)) throw this.unavailable();
    const pending = this.pending.get(family);
    if (pending !== undefined) {
      const definition = await pending;
      if (this.closed || this.moving || this.removing.has(family)) throw this.unavailable();
      if (!install || this.isLocal(family)) return definition;
    }
    if (this.running >= 4 || (!install && (this.cooldown.get(family) ?? 0) > Date.now())) throw this.unavailable();
    const load = this.loadFamily(family, install, persist);
    this.pending.set(family, load);
    this.running++;
    try {
      return await load;
    } catch {
      const publishFallback = this.canDownloadAutomatically() &&
        !this.isLocal(family) && (this.cooldown.get(family) ?? 0) <= Date.now();
      this.cooldown.set(family, Date.now() + RETRY_DELAY);
      if (publishFallback) this.changed();
      throw this.unavailable();
    } finally {
      this.running--;
      if (this.pending.get(family) === load) this.pending.delete(family);
    }
  }

  private async loadFamily(family: string, install: boolean, persist: boolean): Promise<FontDefinition> {
    const known = await this.restoreManifest(family, persist);
    if (known) {
      const loaded = await this.readRegistered(known, install);
      if (loaded) return loaded;
      // Files that already identify a particular revision must not silently be replaced online.
      throw this.unavailable();
    }
    const canResolve = () => install ? this.canDownload() : this.canDownloadAutomatically();
    if (!canResolve()) throw this.unavailable();
    if (!this.info(family)) await this.loadCatalog();
    if (!canResolve() || (!this.info(family) &&
        !this.registry.settings.offered.includes(`google:${family}`))) throw this.unavailable();
    const cssUrl = new URL(FONT_URLS.googleCss);
    cssUrl.searchParams.set("family", family + ":wght@400");
    const css = new TextDecoder().decode(await this.request(cssUrl.href, 256000));
    const assets: RegisteredVaultFont["assets"] = [];
    const fontFaces: FontDefinition["fontFaces"][number][] = [];
    const folder = this.familyFolder(family);
    const shouldPersist = () => install || this.registry.settings.network === "cache";
    let total = 0;
    let metadata: RegisteredVaultFont["metadata"] | undefined;
    for (const {uri, unicodeRange} of parseGoogleRegularFaces(css, family)) {
      const bytes = await this.request(uri, Math.min(MAX_FONT_BYTES, MAX_FAMILY_BYTES - total));
      total += bytes.byteLength;
      const face = await inspectVaultFont(bytes, this.decode);
      if (face.format !== "woff2" || face.italic || (face.weight !== 400 &&
          !face.axes.some(({tag, min, max}) => tag === "wght" && min <= 400 && max >= 400))) throw this.unavailable();
      if (!metadata?.metrics) metadata = face;
      const path = folder + "/" + face.fingerprint + ".woff2";
      if (shouldPersist()) {
        if (!canResolve()) throw this.unavailable();
        await this.saveFontAsset(path, bytes);
      }
      assets.push({path, fingerprint: face.fingerprint, size: bytes.byteLength, unicodeRange, remote: uri});
      fontFaces.push({uri: await getDataURL(bytes, "font/woff2"), descriptors: { unicodeRange, style: "normal", weight: "400" }});
    }
    if (!canResolve() || !metadata) throw this.unavailable();
    const curated = this.curated.get(family);
    if (shouldPersist()) {
      const entry: RegisteredVaultFont = { id: `google:${family}`, source: "google", label: family,
        metadata: { ...metadata, metrics: curated?.metrics as RegisteredVaultFont["metadata"]["metrics"] ?? metadata.metrics },
        metadataVersion: 1, aliases: [], assets };
      await this.plugin.app.vault.adapter.write(folder + "/manifest.json", JSON.stringify(entry));
      this.registry.settings.registry.push(entry);
      if (persist) {
        await this.registry.persist();
        this.changed();
      }
    }
    const [first, ...rest] = fontFaces;
    if (!first) throw this.unavailable();
    return { label: family, metadata: {metrics: curated?.metrics ?? metadata.metrics ?? FALLBACK_FONT_METRICS}, fontFaces: [first, ...rest] };
  }

  private async readRegistered(entry: RegisteredVaultFont, install: boolean): Promise<FontDefinition | undefined> {
    const fontFaces: FontDefinition["fontFaces"][number][] = [];
    const missing = new Set<string>();
    for (const asset of entry.assets) {
      let data = await this.registry.readAsset(asset);
      if (!data && asset.remote && isGoogleFontBinary(asset.remote) &&
          (install ? this.canDownload() : this.canDownloadAutomatically())) {
        const downloaded = await this.request(asset.remote, asset.size).catch((): undefined => undefined);
        if (downloaded?.byteLength === asset.size && await fontFingerprint(downloaded) === asset.fingerprint) {
          data = downloaded;
          if (install || this.registry.settings.network === "cache") await this.saveFontAsset(asset.path, data);
        }
      }
      if (!data && install) throw this.unavailable();
      if (!data) missing.add(asset.path);
      if (data) fontFaces.push({
        uri: await getDataURL(data, "font/" + entry.metadata.format),
        descriptors: { style: "normal", weight: "400", unicodeRange: asset.unicodeRange },
      });
    }
    const [first, ...rest] = fontFaces;
    if (first && missing.size) this.partial.set(entry.label, missing);
    else this.partial.delete(entry.label);
    if (first) return { label: entry.label, metadata: {
      metrics: this.curated.get(entry.label)?.metrics ?? entry.metadata.metrics ?? FALLBACK_FONT_METRICS,
    }, fontFaces: [first, ...rest] };
  }
}
