import type { App } from "obsidian";
import type { FontDefinition } from "@zsviczian/excalidraw/types/excalidraw/fonts/Fonts";
import type { FontProvider } from "@zsviczian/excalidraw/types/excalidraw/types";
import { t } from "src/lang/helpers";
import { getDataURL } from "src/utils/coreUtils";
import { inspectVaultFont, isSvgEmbeddingRestricted, MAX_FONT_BYTES, type DecodeWoff2 } from "src/utils/fontMetadata";
import { FALLBACK_FONT_METRICS } from "./VaultFontRegistry";

export const SYSTEM_FONT_PROVIDER = "com.sketch-your-mind.excalidraw.system";
const STORAGE_KEY = "excalidraw-system-fonts-v1";

type LocalFontFace = {postscriptName: string; fullName: string; family: string; style: string; blob(): Promise<Blob>};
type FontWindow = Window & {queryLocalFonts?: () => Promise<LocalFontFace[]>};
type Preferences = {consent: boolean; shown: boolean; embed: boolean};
type FaceDetails = {weight: number; italic: boolean; eligible: boolean};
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
  private details = new Map<string, FaceDetails>();
  private failed = new Set<string>();
  private pending = new Map<string, Promise<FontDefinition>>();
  private discovery?: Promise<void>;
  private permission?: PermissionStatus;
  private generation = 0;
  private closed = false;
  private state: Discovery = "idle";

  constructor(private readonly app: Pick<App, "loadLocalStorage" | "saveLocalStorage">,
    private readonly visibleWindow: () => Window | undefined, private readonly decode: DecodeWoff2,
    private readonly unavailable: () => Error, private readonly changed: (invalidate?: readonly string[]) => void) {
    const saved = app.loadLocalStorage(STORAGE_KEY) as Partial<Preferences> | null;
    const consent = saved?.consent === true;
    this.preferences = {consent, shown: consent && saved?.shown === true, embed: consent && saved?.embed === true};
  }

  get hasConsent(): boolean { return this.preferences.consent; }
  get shown(): boolean { return this.preferences.shown; }
  get embedding(): boolean { return this.preferences.embed; }
  get status(): Discovery { return this.state; }

  supported(owner?: Window): boolean {
    return typeof (owner as FontWindow | undefined)?.queryLocalFonts === "function";
  }

  private save(): void { this.app.saveLocalStorage(STORAGE_KEY, {...this.preferences}); }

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
    Object.assign(this.preferences, {consent: false, shown: false, embed: false});
    this.save();
    this.permission?.removeEventListener("change", this.onPermissionChange);
    this.permission = undefined;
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

  private readonly onPermissionChange = () => {
    if (this.permission?.state !== "granted") this.replaceFaces(new Map(), "denied");
  };

  private replaceFaces(faces: Map<string, LocalFontFace>, state: Discovery): void {
    const invalidate = [...this.details.keys()];
    this.generation++;
    this.faces = faces;
    this.state = state;
    this.details.clear();
    this.failed.clear();
    this.pending.clear();
    this.changed(invalidate);
  }

  private discover(owner: Window, interactive: boolean): Promise<void> {
    const host = owner as FontWindow;
    if (this.closed || !host.queryLocalFonts) return Promise.resolve();
    if (this.discovery !== undefined) return this.discovery;
    const generation = this.generation;
    if (interactive) this.state = "loading";
    const run = async () => {
      if (!interactive) {
        const permission = await this.getPermission(owner);
        if (generation !== this.generation || this.closed) return;
        if (permission?.state === "denied") this.replaceFaces(new Map(), "denied");
        if (permission?.state !== "granted") return;
      }
      if (generation !== this.generation || this.closed) return;
      const fonts = await host.queryLocalFonts();
      const permission = await this.getPermission(owner);
      if (generation !== this.generation || this.closed) return;
      this.permission?.removeEventListener("change", this.onPermissionChange);
      this.permission = permission;
      permission?.addEventListener("change", this.onPermissionChange);
      if (interactive && !this.hasConsent) {
        this.preferences.consent = true;
        this.preferences.shown = true;
        this.save();
      }
      const faces = new Map<string, LocalFontFace>();
      for (const face of fonts) {
        if (/^[A-Za-z0-9][A-Za-z0-9._+-]{0,62}$/.test(face.postscriptName) &&
            face.family && face.fullName && typeof face.blob === "function") faces.set(face.postscriptName, face);
      }
      this.replaceFaces(faces, faces.size ? "ready" : "empty");
    };
    const request = run().catch((error: unknown) => {
      if (generation !== this.generation || this.closed) return;
      if ((error as Error | undefined)?.name === "NotAllowedError") this.replaceFaces(new Map(), "denied");
      else if (interactive) { this.state = "failed"; this.changed(); }
    }).finally(() => { if (this.discovery === request) this.discovery = undefined; });
    this.discovery = request;
    return request;
  }

  private async restoreAccess(): Promise<void> {
    if (!this.hasConsent || this.state !== "idle" || this.closed) return;
    const owner = this.visibleWindow();
    if (owner) await this.discover(owner, false);
  }

  private label(face: LocalFontFace): string {
    return (face.fullName === face.family && face.style ? `${face.family} ${face.style}` : face.fullName) +
      ` · ${t("FONT_SYSTEM_LABEL")}`;
  }

  provider(): FontProvider {
    const list = () => [...this.faces.values()].filter(face => !this.failed.has(face.postscriptName))
      .map(face => ({id: face.postscriptName, label: this.label(face)})).sort((a, b) => a.label.localeCompare(b.label));
    return {
      availableFonts: [],
      resolve: this.resolve,
      // Avoid reading every system binary while the picker scrolls.
      canPreloadPreview: () => false,
      isUnavailable: (name) => this.failed.has(name) || (this.state === "ready" && !this.faces.has(name)),
      loadMore: async ({offset, limit, signal}) => {
        if (this.shown) await this.restoreAccess();
        return this.shown && !signal.aborted ? list().slice(offset, offset + limit) : [];
      },
      search: async (query, {signal}) => {
        if (this.shown) await this.restoreAccess();
        const needle = query.toLowerCase();
        return {kind: "match", fonts: this.shown && !signal.aborted
          ? list().filter(({label, id}) => label.toLowerCase().includes(needle) || id.toLowerCase().includes(needle)) : []};
      },
    };
  }

  /** Resolve bytes lazily and preserve the selected physical face under its own alias. */
  readonly resolve: FontProvider["resolve"] = async (name) => {
    if (!this.hasConsent || this.closed) throw this.unavailable();
    await this.restoreAccess();
    const face = this.faces.get(name);
    if (!face || this.failed.has(name)) throw this.unavailable();
    const existing = this.pending.get(name);
    if (existing !== undefined) return existing;
    const generation = this.generation;
    const pending = (async () => {
      try {
        const blob = await face.blob();
        if (blob.size > MAX_FONT_BYTES) throw this.unavailable();
        const bytes = await blob.arrayBuffer();
        const metadata = await inspectVaultFont(bytes, this.decode);
        if (metadata.axes.length || metadata.postScriptName !== name) throw this.unavailable();
        const uri = await getDataURL(bytes, `font/${metadata.format}`);
        if (generation !== this.generation || this.closed) throw this.unavailable();
        this.details.set(name, {weight: metadata.weight, italic: metadata.italic,
          eligible: metadata.embeddingFlags !== undefined && !isSvgEmbeddingRestricted(metadata.embeddingFlags)});
        return {label: this.label(face), metadata: {metrics: metadata.metrics ?? FALLBACK_FONT_METRICS},
          fontFaces: [{uri}]} satisfies FontDefinition;
      } catch {
        if (generation === this.generation && !this.closed) this.failed.add(name);
        throw this.unavailable();
      }
    })();
    this.pending.set(name, pending);
    try { return await pending; }
    finally { if (this.pending.get(name) === pending) this.pending.delete(name); }
  };

  canEmbed(name: string): boolean { return this.embedding && this.details.get(name)?.eligible === true; }

  exportFace(name: string): {fullName: string; family: string; weight?: number; italic?: boolean} {
    const face = this.faces.get(name);
    const details = this.details.get(name);
    return {fullName: face?.fullName ?? name, family: face?.family ?? name,
      weight: details?.weight, italic: details?.italic};
  }

  destroy(): void {
    this.closed = true;
    this.generation++;
    this.permission?.removeEventListener("change", this.onPermissionChange);
    this.faces.clear();
    this.details.clear();
    this.pending.clear();
    this.failed.clear();
  }
}
