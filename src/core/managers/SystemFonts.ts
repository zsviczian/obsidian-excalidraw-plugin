import type { App } from "obsidian";
import type { FontDefinition } from "@zsviczian/excalidraw/types/excalidraw/fonts/Fonts";
import type { FontProvider } from "@zsviczian/excalidraw/types/excalidraw/types";
import { isSettingsDataRecord } from "src/core/settings/settingsDataValidation";
import { getDataURL } from "src/utils/coreUtils";
import { isSvgEmbeddingRestricted, MAX_SYSTEM_FONT_BYTES, prepareSystemFont, type DecodeWoff2 } from "src/utils/fontMetadata";
import { FALLBACK_FONT_METRICS } from "./VaultFontRegistry";

export const SYSTEM_FONT_PROVIDER = "com.sketch-your-mind.excalidraw.system";
const STORAGE_KEY = "excalidraw-system-fonts-v1";
const POST_SCRIPT_NAME = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,62}$/;

type LocalFontFace = {postscriptName: string; fullName: string; family: string; style: string; blob(): Promise<Blob>};
type FontWindow = Window & {queryLocalFonts?: (options?: {postscriptNames: string[]}) => Promise<LocalFontFace[]>};
type Preferences = {consent: boolean; shown: boolean; embed: boolean; pickerFaces: string[]};
type FaceDetails = {weight: number; italic: boolean; width?: number; eligible: boolean};
type Discovery = "idle" | "loading" | "ready" | "empty" | "denied" | "failed";

/** Extract a device font face's PostScript name from a saved drawing reference. */
export function systemFontName(font: string | number): string | undefined {
  return typeof font === "string" && font.startsWith(SYSTEM_FONT_PROVIDER + ":")
    ? font.slice(SYSTEM_FONT_PROVIDER.length + 1) : undefined;
}

/** Discover system faces with the host's permission. Only selected faces require font bytes. */
export class SystemFonts {
  private readonly preferences: Preferences;
  private faces = new Map<string, LocalFontFace>();
  private faceOwner?: Window;
  private details = new Map<string, FaceDetails>();
  private pending = new Map<string, {owner?: Window; definition: Promise<FontDefinition>}>();
  private discovery?: Promise<void>;
  private releasePermission?: () => void;
  private generation = 0;
  private closed = false;
  private state: Discovery = "idle";

  constructor(private readonly app: Pick<App, "loadLocalStorage" | "saveLocalStorage">,
    private readonly visibleWindow: () => Window | undefined, private readonly decode: DecodeWoff2,
    private readonly unavailable: () => Error, private readonly changed: (invalidate?: readonly string[]) => void) {
    const saved: unknown = app.loadLocalStorage(STORAGE_KEY);
    const record = isSettingsDataRecord(saved) ? saved : {};
    const consent = record.consent === true;
    const pickerFaces = consent && Array.isArray(record.pickerFaces)
      ? [...new Set(record.pickerFaces.filter((name: unknown): name is string =>
          typeof name === "string" && POST_SCRIPT_NAME.test(name)))]
      : [];
    this.preferences = {consent, shown: consent && record.shown === true, embed: consent && record.embed === true, pickerFaces};
  }

  get hasConsent(): boolean { return this.preferences.consent; }
  get shown(): boolean { return this.preferences.shown; }
  get embedding(): boolean { return this.preferences.embed; }
  get status(): Discovery { return this.state; }

  supported(owner?: FontWindow): boolean {
    return typeof owner?.queryLocalFonts === "function";
  }

  private save(): void {
    const saved: unknown = this.app.loadLocalStorage(STORAGE_KEY);
    this.app.saveLocalStorage(STORAGE_KEY, {...(isSettingsDataRecord(saved) ? saved : {}), ...this.preferences});
  }

  setShown(shown: boolean): void {
    if (!this.hasConsent || this.closed) return;
    this.preferences.shown = shown;
    this.save();
    this.changed();
  }

  setEmbedding(embed: boolean): void {
    if (!this.hasConsent || this.closed) return;
    this.preferences.embed = embed;
    this.save();
  }

  /** Disconnect this plugin without changing OS permissions or drawing references. */
  disconnect(): void {
    Object.assign(this.preferences, {consent: false, shown: false, embed: false, pickerFaces: []});
    this.save();
    this.releasePermission?.();
    this.replaceFaces(new Map(), "idle");
  }

  /** Call directly from the consent or refresh button in its owning window. */
  requestAccess(owner: Window): Promise<void> {
    return this.discover(owner, true);
  }

  private getPermission(owner: Window): Promise<PermissionStatus | undefined> {
    return owner.navigator.permissions?.query({name: "local-fonts" as PermissionName}).catch((): undefined => undefined)
      ?? Promise.resolve(undefined);
  }

  /** A detached Settings window can close before the plugin disconnects. */
  private watchPermission(owner: Window, permission?: PermissionStatus): void {
    this.releasePermission?.();
    if (!permission) return;
    const change = () => {
      if (!owner.closed && permission.state !== "granted") this.replaceFaces(new Map(), "denied");
    };
    const release = () => {
      if (this.releasePermission !== release) return;
      this.releasePermission = undefined;
      if (owner.closed) return;
      permission.removeEventListener("change", change);
      owner.removeEventListener("pagehide", release);
    };
    this.releasePermission = release;
    owner.addEventListener("pagehide", release);
    permission.addEventListener("change", change);
  }

  private replaceFaces(faces: Map<string, LocalFontFace>, state: Discovery, owner?: Window): void {
    const invalidate = [...this.details.keys()];
    this.generation++;
    this.faces = faces;
    this.faceOwner = owner;
    this.state = state;
    this.details.clear();
    this.pending.clear();
    this.changed(invalidate);
  }

  private discover(owner: Window, interactive: boolean): Promise<void> {
    const host = owner as FontWindow;
    if (this.closed || owner.closed || !host.queryLocalFonts) return Promise.resolve();
    if (this.discovery !== undefined) return this.discovery;
    const generation = this.generation;
    const previous = this.state;
    const stale = () => {
      if (generation !== this.generation || this.closed) return true;
      if (!owner.closed) return false;
      this.state = previous;
      return true;
    };
    if (interactive) this.state = "loading";
    const run = async () => {
      if (!interactive) {
        const permission = await this.getPermission(owner);
        if (stale()) return;
        if (permission?.state === "denied") this.replaceFaces(new Map(), "denied");
        if (permission?.state !== "granted") return;
      }
      if (stale()) return;
      const fonts = await host.queryLocalFonts();
      if (stale()) return;
      const permission = await this.getPermission(owner);
      if (stale()) return;
      this.watchPermission(owner, permission);
      if (interactive && !this.hasConsent) {
        this.preferences.consent = true;
        this.preferences.shown = true;
        this.save();
      }
      const faces = new Map<string, LocalFontFace>();
      for (const face of fonts) {
        if (POST_SCRIPT_NAME.test(face.postscriptName) &&
            face.family && face.fullName && typeof face.blob === "function") faces.set(face.postscriptName, face);
      }
      this.replaceFaces(faces, faces.size ? "ready" : "empty", owner);
    };
    const request = run().catch((error: unknown) => {
      if (stale()) return;
      if ((error as Error | undefined)?.name === "NotAllowedError") this.replaceFaces(new Map(), "denied");
      else if (interactive) { this.state = "failed"; this.changed(); }
    }).finally(() => { if (this.discovery === request) this.discovery = undefined; });
    this.discovery = request;
    return request;
  }

  private async restoreAccess(owner = this.visibleWindow()): Promise<void> {
    if (!this.hasConsent || this.state !== "idle" || this.closed) return;
    if (owner) await this.discover(owner, false);
  }

  private label(face: LocalFontFace): string {
    return face.fullName === face.family && face.style ? `${face.family} ${face.style}` : face.fullName;
  }

  private listFaces() {
    const selected = new Set(this.preferences.pickerFaces);
    return Array.from(this.faces.values(), face => ({id: face.postscriptName, label: this.label(face),
      shown: selected.has(face.postscriptName)})).sort((a, b) => a.label.localeCompare(b.label));
  }

  /** Read available face names for the picker manager without loading their font files. */
  async pickerChoices(owner: Window) {
    await this.restoreAccess(owner);
    return this.hasConsent ? this.listFaces() : [];
  }

  /** Apply only the visibility edits made in the dialog, including across inventory refreshes. */
  setPickerChoices(changes: ReadonlyMap<string, boolean>): void {
    if (!this.hasConsent || this.closed || !changes.size) return;
    const selected = new Set(this.preferences.pickerFaces);
    for (const [name, shown] of changes) {
      if (!POST_SCRIPT_NAME.test(name)) continue;
      if (shown) selected.add(name);
      else selected.delete(name);
    }
    this.preferences.pickerFaces = [...selected];
    this.save();
    this.changed();
  }

  provider(icon?: FontProvider["icon"]): FontProvider {
    if (!this.hasConsent) {
      return {icon, availableFonts: [], resolve: this.resolve, isUnavailable: () => true};
    }
    const list = () => this.shown ? this.preferences.pickerFaces.flatMap(id => {
      const face = this.faces.get(id);
      return face ? [{id, label: this.label(face)}] : [];
    }) : [];
    if (this.shown && this.preferences.pickerFaces.length) void this.restoreAccess();
    return {
      icon,
      availableFonts: list(),
      resolve: this.resolve,
      canPreloadPreview: (name) => this.faces.has(name) && this.preferences.pickerFaces.includes(name),
      isUnavailable: (name) => this.state === "denied" || this.state === "empty" ||
        (this.state === "ready" && !this.faces.has(name)),
      search: async (query, {signal}) => {
        if (this.shown && this.preferences.pickerFaces.length && !signal.aborted) await this.restoreAccess();
        const needle = query.toLowerCase();
        return {kind: "match", fonts: !signal.aborted
          ? list().filter(({label, id}) => label.toLowerCase().includes(needle) || id.toLowerCase().includes(needle)) : []};
      },
    };
  }

  readonly resolve: FontProvider["resolve"] = async (name) => {
    try { return await this.getDefinition(name); }
    catch { throw this.unavailable(); }
  };

  /** Use the same face and variation coordinates in settings and on the canvas. */
  async preview(name: string, owner?: Window) {
    const {fontFaces: [face]} = await this.getDefinition(name, owner);
    return {source: `url("${face.uri}")`, descriptors: face.descriptors};
  }

  private async getDefinition(name: string, owner = this.visibleWindow()): Promise<FontDefinition> {
    if (!this.hasConsent || this.closed) throw this.unavailable();
    await this.restoreAccess(owner);
    const face = this.faces.get(name);
    if (!face) throw this.unavailable();
    const existing = this.pending.get(name);
    if (existing && existing.owner === owner) return existing.definition;
    const generation = this.generation;
    const prepare = async (source: LocalFontFace) => {
      let local = source;
      const current: FontWindow | undefined = owner;
      if (current?.queryLocalFonts && current !== this.faceOwner) {
        // The Settings window can close after discovery. Read from the live renderer.
        if ((await this.getPermission(current))?.state !== "granted" || generation !== this.generation) throw this.unavailable();
        const match = (await current.queryLocalFonts({postscriptNames: [source.postscriptName]}))
          .find(candidate => candidate.postscriptName === source.postscriptName);
        if (!match) throw this.unavailable();
        local = match;
      }
      if (generation !== this.generation) throw this.unavailable();
      const blob = await local.blob();
      if (blob.size > MAX_SYSTEM_FONT_BYTES || generation !== this.generation) throw this.unavailable();
      return prepareSystemFont(await blob.arrayBuffer(), face, this.decode);
    };
    const pending = (async () => {
      let prepared: Awaited<ReturnType<typeof prepare>>;
      try {
        prepared = await prepare(face);
      } catch {
        // Some hosts enumerate a named instance but only return bytes for its base face.
        const base = [...this.faces.values()].find(candidate => candidate !== face && candidate.family === face.family &&
          (candidate.fullName === face.family || candidate.style === "Regular"));
        if (!base || generation !== this.generation) throw this.unavailable();
        prepared = await prepare(base);
      }
      const {bytes, metadata, descriptors, width, embeddable} = prepared;
      const uri = await getDataURL(bytes, `font/${metadata.format}`);
      if (generation !== this.generation || this.closed) throw this.unavailable();
      this.details.set(name, {weight: metadata.weight, italic: metadata.italic, width,
        eligible: embeddable && metadata.embeddingFlags !== undefined && !isSvgEmbeddingRestricted(metadata.embeddingFlags)});
      return {label: this.label(face), metadata: {metrics: metadata.metrics ?? FALLBACK_FONT_METRICS},
        fontFaces: [{uri, descriptors}]} satisfies FontDefinition;
    })();
    const request = {owner, definition: pending};
    this.pending.set(name, request);
    try { return await pending; }
    finally { if (this.pending.get(name) === request) this.pending.delete(name); }
  }

  canEmbed(name: string): boolean { return this.embedding && this.details.get(name)?.eligible === true; }

  exportFace(name: string): {fullName: string; family: string; weight?: number; italic?: boolean; width?: number} {
    const face = this.faces.get(name);
    const details = this.details.get(name);
    return {fullName: face?.fullName ?? name, family: face?.family ?? name,
      weight: details?.weight, italic: details?.italic, width: details?.width};
  }

  destroy(): void {
    this.closed = true;
    this.generation++;
    this.releasePermission?.();
    this.faces.clear();
    this.faceOwner = undefined;
    this.details.clear();
    this.pending.clear();
  }
}
