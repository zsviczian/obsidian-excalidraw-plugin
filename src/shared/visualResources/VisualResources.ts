import { FileSystemAdapter, getIcon, MarkdownView, Notice, Platform, type HoverParent, type TFile, type View } from "obsidian";
import type { LibraryItem } from "@zsviczian/excalidraw/types/excalidraw/types";
import type { ExcalidrawElement } from "@zsviczian/excalidraw/types/element/src/types";
import { IMAGE_TYPES, nanoid } from "src/constants/constants";
import type ExcalidrawPlugin from "src/core/main";
import { t } from "src/lang/helpers";
import { FRAME_ANCHORS_PROPERTY, FRAME_THUMBNAIL_PROPERTY, getSceneFrames } from "src/utils/frameMetadata";
import { getTemplate } from "src/utils/excalidrawAutomateUtils";
import { readDrawingPreviewElements, readDrawingPreviewScene } from "src/utils/drawingPreviewScene";
import { repositionElementsToCursor } from "src/utils/excalidrawElementUtils";
import { getExcalidrawEmbeddedFilesFiletree, getIMGFilename } from "src/utils/fileUtils";
import { blobToDataURL } from "src/utils/coreUtils";
import type { VisualDiscoveryRule, VisualResource, VisualResourceLocator } from "src/types/visualResourceTypes";
import type ExcalidrawView from "src/view/ExcalidrawView";
import { FrameworkLibraryModal } from "../Dialogs/FrameworkLibraryModal";
import { EmbeddedFilesLoader } from "../EmbeddedFileLoader";
import { getLucideIcons, prepareLucideIcon } from "../lucideIcons";
import { FRAMEWORK_CATALOG_CHECK_INTERVAL, FrameworkCatalog } from "./FrameworkCatalog";
import { ResourceCollections } from "./ResourceCollections";
import { addCanvasResource, drawingTarget, writableDocument } from "./VisualResourceTargets";
import { compileVisualExclusions, compileVisualRules, DEFAULT_DARK_THUMBNAIL_BACKGROUND, DRAWING_PREVIEW_SCENE_LENGTH, DRAWING_PREVIEW_SOURCE_BYTES,
  frameworkResource,
  MAX_THUMBNAIL_ELEMENTS, readIconLibrarySettings, visualResourceKey } from "./visualResourceModel";
import { indexedVisualFrameNames, readVisualResourceCandidate } from "./visualResourceDiscovery";
import { rasterizeDrawingResource } from "./drawingResourceThumbnail";
import { DrawingThumbnailCache } from "./DrawingThumbnailCache";

const DRAG_TYPE = "application/x-obsidian-excalidraw-visual-resource";
const HOVER_SOURCE = "excalidraw-visual-resources";
const THUMBNAIL_VERSION = "png-v2";
const PREVIEW_CACHE_BYTES = 2 * 1024 * 1024;
const DRAWING_PREVIEW_BYTES = 256 * 1024;
const COLD_DRAWING_BYTES = 64 * 1024;

type ScenePoint = { x: number; y: number };
export type PreviewDependencyStamps = Map<TFile, [path: string, modified: number, size: number][]>;
type MindMapBuilder = {
  ready(): boolean;
  getView(): { ok: boolean; data?: { view: ExcalidrawView } };
  getSelection(): { ok: boolean; data?: { nodeId?: string } };
  addNode(options: { text: string; parentId: string }): Promise<{ ok: boolean }>;
};

/** Coordinates existing vault, library, and Lucide providers for both gallery surfaces. */
export class VisualResources {
  public readonly collections: ResourceCollections;
  public readonly frameworks: FrameworkCatalog;
  private frameworkLibrary: { dialog: FrameworkLibraryModal; closed: Promise<void> } | null = null;
  private drag: { token: string; resource: VisualResource; file: TFile | null } | null = null;
  private disposed = false;
  private readonly previews = new Map<string, string>();
  private readonly libraryPreviewKeys = new WeakMap<LibraryItem["elements"], string>();
  private readonly framePreviews = new Map<string, { stamp: string; frames: Promise<VisualResource[]> }>();
  private previewBytes = 0;
  private previewEpoch = 0;
  private readonly thumbnailCache: DrawingThumbnailCache;
  private drawingPreviewQueue: Promise<unknown> = Promise.resolve();
  private previewScene: { file: TFile; path: string; mtime: number; scene: Awaited<ReturnType<typeof readDrawingPreviewScene>> } | null = null;

  constructor(private readonly plugin: ExcalidrawPlugin) {
    this.collections = plugin.addChild(new ResourceCollections(plugin));
    this.frameworks = new FrameworkCatalog(plugin);
    this.refreshFrameworkAvailability();
    plugin.registerInterval(window.setInterval(() => this.refreshFrameworkAvailability(), FRAMEWORK_CATALOG_CHECK_INTERVAL));
    const owner = plugin.app.workspace.containerEl.ownerDocument.defaultView;
    this.thumbnailCache = new DrawingThumbnailCache(owner, "Excalidraw Visual Resources " + plugin.app.appId,
      () => plugin.settings.imageCacheRetentionDays ?? 30);
    if (Platform.isDesktopApp) plugin.registerHoverLinkSource(HOVER_SOURCE, { display: t("VR_TITLE"), defaultMod: true });
    plugin.register(() => {
      this.disposed = true;
      this.frameworks.destroy();
      this.frameworkLibrary?.dialog.close();
      this.thumbnailCache.destroy();
      this.endDrag();
      this.previews.clear();
      this.framePreviews.clear();
      this.previewScene = null;
    });
  }

  /** Open the shared catalog dialog and settle when the user returns to the picker or workspace. */
  public openFrameworkLibrary(): Promise<void> {
    if (this.disposed || !this.plugin.frameworksEnabled) return Promise.resolve();
    if (this.frameworkLibrary) return this.frameworkLibrary.closed;
    let finish: () => void;
    const closed = new Promise<void>(resolve => { finish = resolve; });
    const dialog = new FrameworkLibraryModal(this.plugin.app, this.frameworks, () => {
      this.frameworkLibrary = null;
      finish();
    });
    this.frameworkLibrary = { dialog, closed };
    dialog.open();
    return closed;
  }

  /** Refresh the enabled catalog or close it when the feature is hidden. */
  public refreshFrameworkAvailability(): void {
    if (this.plugin.frameworksEnabled) void this.frameworks.updates().catch(() => {});
    else this.frameworkLibrary?.dialog.close();
  }

  /** Read compatible script settings as defaults without altering the installed script. */
  public iconSettings(scriptName = "Icon Library") {
    const settings = this.plugin.settings.scriptEngineSettings;
    const stock = Object.keys(settings).find(name => name.startsWith("Downloaded/") && name.endsWith("/Icon Library"));
    return readIconLibrarySettings(settings[scriptName] ?? (stock ? settings[stock] : undefined));
  }

  /** Resolve the shared layout and theme-specific preview background. */
  public galleryOptions(owner: Document, scriptName?: string) {
    const defaults = this.iconSettings(scriptName);
    const preferences = this.plugin.settings.visualResources;
    const dark = owner.body.hasClass("theme-dark");
    return {
      list: preferences.list,
      size: preferences.thumbnailSize ?? defaults.thumbnailSize,
      background: dark ? preferences.darkBackground ?? DEFAULT_DARK_THUMBNAIL_BACKGROUND : preferences.lightBackground ?? defaults.lightBackground,
    };
  }

  /** The browser's new rules override imported defaults once explicitly configured. */
  public rules(scriptName?: string): Record<"icon" | "drawing" | "frame", VisualDiscoveryRule[]> {
    return this.plugin.settings.visualResources.rules ?? {
      icon: this.iconSettings(scriptName).rules,
      drawing: [],
      frame: [{ name: t("VR_FRAME"), pattern: "(.+)" }],
    };
  }

  /** Enumerate indexed descriptors. Drawings are read when inspecting children or rendering previews. */
  public async list(scriptName?: string, progress?: (resources: VisualResource[]) => void): Promise<VisualResource[]> {
    const rules = this.rules(scriptName);
    const icon = compileVisualRules("icon", rules.icon);
    const drawing = compileVisualRules("drawing", rules.drawing);
    const frame = compileVisualRules("frame", rules.frame);
    const excluded = compileVisualExclusions(this.plugin.settings.visualResources.excludeFolders ?? this.iconSettings(scriptName).exclusion);
    const curated = new Set(this.collections.curated.map(record => visualResourceKey(record.locator)));
    const result: VisualResource[] = [];
    for (const file of this.plugin.app.vault.getFiles()) {
      if (file.extension === "excalidrawlib") continue;
      const locator = { provider: "vault", path: file.path } as const;
      const explicit = curated.has(visualResourceKey(locator));
      if (!explicit && excluded(file.path)) continue;
      const candidate = readVisualResourceCandidate(this.plugin, file);
      const icons = icon(candidate);
      const drawings = drawing(candidate);
      const children = indexedVisualFrameNames(candidate).map(name => {
        const matches = frame({ ...candidate, frame: { name } });
        return this.frameResource(file, name, name, matches.map(match => match.group), matches.map(match => match.keyword));
      });
      if (!candidate.image && !candidate.drawing && !(candidate.extension === "md" && (explicit || icons.length))) continue;
      const matches = [...icons, ...drawings];
      const kind = candidate.drawing && (drawings.length || children.length || !icons.length) ? "drawing"
        : candidate.extension === "md" && !candidate.drawing ? "note"
          : icons.length ? "icon" : "image";
      const keywords = matches.map(match => match.keyword);
      result.push({ locator, kind, title: keywords[0] || file.basename, source: file.path, keywords,
        groups: [...new Set([...matches.map(match => match.group), ...children.flatMap(child => child.groups ?? [])])],
        frames: children, drawing: candidate.drawing,
        inspectFrames: children.length > 0 || candidate.drawing && candidate.extension === "excalidraw",
      });
    }
    for (const icon of getLucideIcons()) {
      result.push({ locator: { provider: "lucide", icon: icon.icon }, kind: "icon", title: icon.name, source: "Lucide", keywords: [icon.icon] });
    }
    if (progress) progress([...result].sort((a, b) => a.title.localeCompare(b.title)));
    const [stencils, frameworks] = await Promise.all([
      this.plugin.stencilLibraryManager.getResourceLibraries(),
      this.plugin.frameworksEnabled ? this.frameworks.list() : [] as const,
    ]);
    for (const { item, path } of stencils.items) {
      result.push({ locator: { provider: "stencil", id: item.id, path }, kind: "stencil",
        title: item.name || item.id, source: path ?? t("VR_DEFAULT_LIBRARY"), keywords: [], previewElements: item.elements });
    }
    if (this.plugin.frameworksEnabled) {
      for (const { item, path } of frameworks) result.push(frameworkResource(path, item));
    }
    return result.sort((a, b) => a.title.localeCompare(b.title));
  }

  /** Load the chosen drawing once to give duplicate names unambiguous native references. */
  public async frames(resource: VisualResource, scriptName?: string): Promise<VisualResource[]> {
    if (resource.locator.provider !== "vault") return [];
    const file = this.sourceFile(resource);
    if (!file || !this.plugin.isExcalidrawFile(file)) return [];
    const frames = file.stat.size > COLD_DRAWING_BYTES && resource.frames?.length
      ? resource.frames
      : file.stat.size <= DRAWING_PREVIEW_SOURCE_BYTES ? await this.inspectFrames(file, scriptName) : [];
    return frames.length && this.thumbnailFrameName(file)?.trim()
      ? [this.frameResource(file, "", t("FRAME_WHOLE"), []), ...frames]
      : frames;
  }

  private async inspectFrames(file: TFile, scriptName?: string): Promise<VisualResource[]> {
    const frameRules = this.rules(scriptName).frame;
    const stamp = JSON.stringify([file.stat.mtime, frameRules]);
    const cached = this.framePreviews.get(file.path);
    if (cached?.stamp === stamp) return cached.frames;
    const pending = this.readFrameResources(file, frameRules);
    this.framePreviews.set(file.path, { stamp, frames: pending });
    if (this.framePreviews.size > 64) this.framePreviews.delete([...this.framePreviews.keys()][0]);
    try { return await pending; }
    catch (error: unknown) {
      if (this.framePreviews.get(file.path)?.frames === pending) this.framePreviews.delete(file.path);
      throw error;
    }
  }

  private async readFrameResources(file: TFile, frameRules: VisualDiscoveryRule[]): Promise<VisualResource[]> {
    const candidate = readVisualResourceCandidate(this.plugin, file);
    const matches = compileVisualRules("frame", frameRules);
    const frames = getSceneFrames(await readDrawingPreviewElements(this.plugin.app.vault, file, DRAWING_PREVIEW_SCENE_LENGTH));
    const nameCounts = new Map<string, number>();
    for (const frame of frames) nameCounts.set(frame.name, (nameCounts.get(frame.name) ?? 0) + 1);
    return frames.flatMap(frame => {
      if (!frame.name?.trim()) return [];
      const rules = matches({ ...candidate, frame: { name: frame.name, type: frame.frameRole === "marker" ? "magicframe" : "frame" } });
      const resource = this.frameResource(file, frame.id, frame.name, rules.map(rule => rule.group), rules.map(rule => rule.keyword));
      if (nameCounts.get(frame.name) > 1) resource.title += " (" + frame.id.slice(0, 8) + ")";
      return [resource];
    });
  }

  private frameResource(file: TFile, id: string, name: string, groups: string[], keywords: string[] = []): VisualResource {
    return { locator: { provider: "vault", path: file.path, frame: id }, kind: "frame",
      title: name, source: file.path, keywords: [...new Set([name, ...keywords])], groups: [...new Set(groups)] };
  }

  /** Resolve curated frames by stored frame ID, including those no longer matching discovery rules. */
  public async curatedFrames(scriptName?: string): Promise<VisualResource[]> {
    const grouped = new Map<string, Set<string>>();
    for (const { locator } of this.collections.curated) {
      if (locator.provider !== "vault" || locator.frame === undefined) continue;
      const frames = grouped.get(locator.path) ?? new Set<string>();
      frames.add(locator.frame);
      grouped.set(locator.path, frames);
    }
    const results: VisualResource[] = [];
    for (const [path, ids] of grouped) {
      const file = this.plugin.app.vault.getFileByPath(path);
      if (!file || !this.plugin.isExcalidrawFile(file)) continue;
      if (ids.delete("")) results.push(this.frameResource(file, "", t("FRAME_WHOLE"), []));
      // Large drawings can supply named references from metadata. Preserve
      // those saved curation keys even if the drawing later becomes smaller.
      for (const name of indexedVisualFrameNames(readVisualResourceCandidate(this.plugin, file))) {
        if (ids.delete(name)) results.push(this.frameResource(file, name, name, []));
      }
      if (!ids.size || file.stat.size > DRAWING_PREVIEW_SOURCE_BYTES) continue;
      try {
        for (const frame of await this.inspectFrames(file, scriptName)) {
          if (frame.locator.provider === "vault" && ids.has(frame.locator.frame)) results.push(frame);
        }
      } catch { /* A temporarily unreadable source retains its curation. */ }
    }
    return results;
  }

  /** Resolve a library item by its current provider and owner. */
  public async libraryItem(locator: VisualResourceLocator): Promise<LibraryItem | undefined> {
    if (locator.provider === "framework" && this.plugin.frameworksEnabled) {
      return (await this.frameworks.items(locator.path)).find(item => item.id === locator.id);
    }
    if (locator.provider !== "stencil") return;
    const library = await this.plugin.stencilLibraryManager.getResourceLibraries();
    return library.items.find(({ item, path }) => item.id === locator.id && locator.path === path)?.item;
  }

  /** Resolve the vault file behind a resource (including a backing library when present). */
  public sourceFile(resource: VisualResource): TFile | null {
    const locator = resource.locator;
    return "path" in locator && locator.path ? this.plugin.app.vault.getFileByPath(locator.path) : null;
  }

  /** Open the source in a new tab, using the existing frame-link navigation route. */
  public async openSource(resource: VisualResource): Promise<void> {
    if (resource.locator.provider !== "vault") return;
    const file = this.sourceFile(resource);
    if (file) await this.plugin.app.workspace.openLinkText(this.link(resource, file), "", "tab");
  }

  private frameSubpath(resource: VisualResource): string | undefined {
    if (resource.locator.provider === "vault" && resource.locator.frame !== undefined) return "#^frame=" + resource.locator.frame;
  }

  private link(resource: VisualResource, file: TFile): string {
    return file.path + (this.frameSubpath(resource) ?? "");
  }

  /** Route eligible gallery cards through Obsidian's Page Preview and its modifier settings. */
  public hover(resource: VisualResource, event: MouseEvent, targetEl: HTMLElement, hoverParent: HoverParent): boolean {
    if (!Platform.isDesktopApp || resource.locator.provider !== "vault") return false;
    const file = this.sourceFile(resource);
    if (!file || !this.plugin.isExcalidrawFile(file) && !IMAGE_TYPES.includes(file.extension.toLowerCase())) return false;
    this.plugin.app.workspace.trigger("hover-link", {
      event, targetEl, hoverParent, source: HOVER_SOURCE, sourcePath: "", linktext: this.link(resource, file),
    });
    return true;
  }

  private markdownLink(source: TFile, target: TFile, subpath?: string): string {
    const link = this.plugin.app.fileManager.generateMarkdownLink(source, target.path, subpath);
    const embed = IMAGE_TYPES.includes(source.extension.toLowerCase()) || this.plugin.isExcalidrawFile(source);
    return embed ? "!" + link : link;
  }

  /** A drawing can receive inserts only while the current editor and file are live. */
  public writable(view: ExcalidrawView | null): view is ExcalidrawView {
    return !!view?.file && view.isLoaded && view.leaf.view === view && !!view.excalidrawAPI && !view.excalidrawAPI.isDestroyed &&
      !view.isClosingOrMigrating() && !view.isSameFileEditingActive() &&
      !view.excalidrawAPI.getAppState().viewModeEnabled &&
      this.plugin.app.vault.getFileByPath(view.file.path) === view.file;
  }

  private async waitForDrawing(view: ExcalidrawView, validate: () => void): Promise<void> {
    for (let attempts = 0; view.isPersistenceBusy(); attempts++) {
      validate();
      if (attempts >= 120) throw Error("Drawing did not finish saving");
      await new Promise<void>(resolve => window.setTimeout(resolve, 25));
    }
    validate();
  }

  /** Document targets can link only to existing vault resources. */
  public canInsertInto(resource: VisualResource, view: View | null): boolean {
    if (this.writable(drawingTarget(view))) return true;
    if (!writableDocument(view)) return false;
    const source = this.sourceFile(resource);
    return resource.locator.provider === "vault" && !!source && source !== view.file;
  }

  /** Place a vault link in a Markdown editor or native Canvas, or insert on an Excalidraw scene. */
  public async insertInto(resource: VisualResource, view: View | null, active: () => boolean, scriptName?: string): Promise<void> {
    const drawing = drawingTarget(view);
    if (drawing) return this.insert(resource, drawing, active, undefined, scriptName);
    if (!this.canInsertInto(resource, view) || !active()) return;
    const vault = this.plugin.app.vault;
    const target = view.file;
    const path = target.path;
    const valid = () => !this.disposed && active() && view.file === target && target.path === path &&
      vault.getFileByPath(path) === target && writableDocument(view);
    const subpath = this.frameSubpath(resource);
    try {
      const source = this.sourceFile(resource);
      if (!source || !valid()) return;
      if (view instanceof MarkdownView) {
        view.editor.replaceSelection(this.markdownLink(source, target, subpath));
      } else {
        addCanvasResource(view, source, subpath);
      }
    } catch { if (active()) new Notice(t("VR_INSERT_FAILED")); }
  }

  /** Insert through the corresponding native engine, revalidating after each asynchronous preparation. */
  public insert(resource: VisualResource, view: ExcalidrawView | null, active: () => boolean, point?: ScenePoint, scriptName?: string): Promise<void> {
    return this.insertMany([resource], view, active, point, scriptName);
  }

  /** Prepare the selection together and publish one undoable scene update. */
  public async insertMany(resources: readonly VisualResource[], view: ExcalidrawView | null, active: () => boolean, point?: ScenePoint, scriptName?: string): Promise<void> {
    if (!resources.length || !this.writable(view) || this.disposed || !active()) return;
    const file = view.file, path = file.path, api = view.excalidrawAPI, owner = view.ownerDocument;
    const validate = () => {
      if (this.disposed || !active() || !this.writable(view) || view.file !== file || file.path !== path ||
          view.excalidrawAPI !== api || view.ownerDocument !== owner) throw Error("Visual resource target retired");
    };
    const state = api.getAppState();
    const center = point ?? { x: -state.scrollX + state.width / (2 * state.zoom.value), y: -state.scrollY + state.height / (2 * state.zoom.value) };
    const size = this.plugin.settings.visualResources.iconWidth ?? this.iconSettings(scriptName).iconWidth;
    const ea = this.plugin.ea.getAPI(view);
    const sources: Array<{ resource: VisualResource; file: TFile }> = [];
    let approximated = false;
    const prepare = async (resource: VisualResource): Promise<ExcalidrawElement[]> => {
      validate();
      if (resource.locator.provider === "lucide") {
        const lucideSize = this.plugin.lucidePicker.insertionSize;
        const prepared = prepareLucideIcon({ icon: resource.locator.icon, size: lucideSize, x: center.x - lucideSize / 2, y: center.y - lucideSize / 2,
          strokeColor: state.currentItemStrokeColor, roughness: state.currentItemRoughness, opacity: state.currentItemOpacity });
        for (const element of prepared.elements) {
          element.x += (lucideSize - prepared.result.viewport.width) / 2;
          element.y += (lucideSize - prepared.result.viewport.height) / 2;
        }
        approximated ||= !!prepared.result.warnings.length;
        return prepared.elements;
      }
      if (resource.locator.provider !== "vault") {
        const item = await this.libraryItem(resource.locator);
        if (!item) return [];
        validate();
        // Native library files can carry display text with empty Obsidian raw text.
        const copies = ea.cloneElements([...item.elements]).map(element =>
          element.type === "text" && !element.rawText
            ? { ...element, rawText: element.originalText || element.text }
            : element,
        );
        return repositionElementsToCursor(copies, center, true);
      }
      const source = this.sourceFile(resource);
      if (!source || source === file && this.plugin.isExcalidrawFile(source)) return [];
      const frameId = resource.locator.frame;
      const anchors: unknown = frameId && this.plugin.app.metadataCache.getFileCache(source)?.frontmatter?.[FRAME_ANCHORS_PROPERTY];
      if (frameId && !(Array.isArray(anchors) && anchors.includes(frameId))) {
        const data = await getTemplate(this.plugin, source.path, false, null, 0);
        if (!getSceneFrames(data.elements).some(frame => frame.id === frameId)) return [];
        validate();
      }
      const link = this.link(resource, source);
      const isNote = source.extension === "md" && !this.plugin.isExcalidrawFile(source);
      type MindMapWindow = Window & { MindMapBuilderAPI?: MindMapBuilder };
      const mainWindow = this.plugin.app.workspace.containerEl.ownerDocument.defaultView;
      const mindMap = resources.length === 1 && !point && scriptName && !isNote && (
        (owner.defaultView as MindMapWindow).MindMapBuilderAPI ?? (mainWindow as MindMapWindow).MindMapBuilderAPI);
      if (mindMap && typeof mindMap.ready === "function" && mindMap.ready() && mindMap.getView?.().data?.view === view) {
        const selection = mindMap.getSelection();
        if (selection.ok && selection.data?.nodeId && (await mindMap.addNode({ text: "![["
          + link + "|" + size + "]]", parentId: selection.data.nodeId })).ok) return [];
        validate();
      }
      if (!isNote && !this.plugin.isExcalidrawFile(source) && !IMAGE_TYPES.includes(source.extension.toLowerCase())) return [];
      const id = isNote ? ea.addText(center.x, center.y, "[[" + link + "]]") :
        await ea.addImage(0, 0, frameId === undefined ? source : link, true);
      const element = ea.getElement(id);
      if (!element) return [];
      if ((resource.kind === "icon" || !!scriptName) && !isNote) {
        element.height = size * (element.width ? element.height / element.width : 1);
        element.width = size;
      }
      element.x = center.x - element.width / 2;
      element.y = center.y - element.height / 2;
      sources.push({ resource, file: source });
      return [element];
    };
    try {
      await this.waitForDrawing(view, validate);
      const elements: ExcalidrawElement[] = [];
      let right: number | undefined;
      for (const resource of resources) {
        const prepared = await prepare(resource);
        if (!prepared.length) continue;
        const bounds = ea.getBoundingBox(prepared);
        const left = right === undefined ? bounds.topX : right + 24;
        elements.push(...(right === undefined ? prepared : repositionElementsToCursor(prepared, { x: left, y: bounds.topY }, false)));
        right = left + bounds.width;
      }
      if (!elements.length) return;
      await this.waitForDrawing(view, validate);
      const publish = () => {
        validate();
        if (sources.some(source => this.sourceFile(source.resource) !== source.file)) throw Error("Visual resource source retired");
      };
      if (await view.addElements({ newElements: elements, images: ea.imagesDict, newElementsOnTop: true, validateBeforePublish: publish })) {
        api.selectElements(elements);
        await view.saveWithOutcome();
        if (approximated) new Notice(t("LUCIDE_APPROXIMATION"));
      }
    } catch {
      if (active()) new Notice(t("VR_INSERT_FAILED"));
    } finally { ea.destroy(); }
  }

  /** Insert editable SVG geometry and optionally add a vault wikilink to the drawing's properties. */
  public async insertSvgStrokes(resource: VisualResource, view: ExcalidrawView | null, active: () => boolean, retainSource: boolean | string): Promise<void> {
    if (!this.writable(view) || !active() || resource.locator.provider !== "vault") return;
    const source = this.sourceFile(resource);
    if (source?.extension.toLowerCase() !== "svg" || source.stat.size > 2_000_000) return;
    const vault = this.plugin.app.vault;
    const file = view.file, path = file.path, api = view.excalidrawAPI, owner = view.ownerDocument;
    const stillTarget = () => view.file === file && file.path === path && view.excalidrawAPI === api &&
      view.ownerDocument === owner && view.leaf.view === view && !view.isClosingOrMigrating() && vault.getFileByPath(path) === file;
    const validate = () => {
      if (this.disposed || !active() || !stillTarget() || !this.writable(view) || this.sourceFile(resource) !== source) throw Error("SVG target retired");
    };
    const ea = this.plugin.ea.getAPI(view);
    try {
      await this.waitForDrawing(view, validate);
      const text = await vault.read(source);
      validate();
      if (!ea.importSVG(text) || !ea.getElements().length) return;
      const elements = ea.getElements();
      ea.addToGroup(elements.map(element => element.id));
      view.setCurrentPositionToCenter();
      if (!await view.addElements({ newElements: elements, newElementsOnTop: true, repositionToCursor: true,
        shouldRestoreElements: true, validateBeforePublish: validate })) return;
      api.selectElements(elements);
      const saved = await view.saveWithOutcome();
      if (!retainSource || file.extension !== "md" || !stillTarget() || this.sourceFile(resource) !== source) return;
      if (saved.acknowledgedRevision === null || saved.acknowledgedRevision < saved.requestedRevision) throw Error("SVG insertion save was not acknowledged");
      const link = "[[" + this.plugin.app.metadataCache.fileToLinktext(source, file.path) + "]]";
      await this.plugin.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
        if (!stillTarget()) return;
        const property = typeof retainSource === "string" ? retainSource : "excalidraw-svg-sources";
        const current: unknown = Object.hasOwn(frontmatter, property) ? frontmatter[property] : undefined;
        const links: unknown[] = Array.isArray(current) ? current : current === undefined ? [] : [current];
        if (!links.includes(link)) Object.defineProperty(frontmatter, property, { value: [...links, link], enumerable: true, writable: true, configurable: true });
      });
    } finally { ea.destroy(); }
  }

  /** Start an internal drag with an opaque, one-use token. */
  public startDrag(transfer: DataTransfer, resource: VisualResource): void {
    const token = nanoid();
    this.drag = { token, resource, file: this.sourceFile(resource) };
    transfer.setData(DRAG_TYPE, token);
    transfer.effectAllowed = "copy";
  }

  /** Clear in-memory identity when an internal drag ends or its source retires. */
  public endDrag(): void { this.drag = null; }

  /** Accept only the current in-process drag payload. */
  public isDrag(transfer: DataTransfer | null): boolean { return !!this.drag && !!transfer?.types.includes(DRAG_TYPE); }

  public canDropInMarkdown(transfer: DataTransfer, target: TFile): boolean {
    const drag = this.drag;
    return !this.disposed && this.isDrag(transfer) && drag.resource.locator.provider === "vault" &&
      !!drag.file && drag.file !== target && this.sourceFile(drag.resource) === drag.file &&
      this.plugin.app.vault.getFileByPath(target.path) === target;
  }

  /** Consume a vault-resource drag and produce the same link as a click insertion. */
  public markdownDrop(transfer: DataTransfer, target: TFile): string | null {
    if (!this.canDropInMarkdown(transfer, target) || transfer.getData(DRAG_TYPE) !== this.drag.token) return null;
    const { resource, file } = this.drag;
    this.endDrag();
    return this.markdownLink(file, target, this.frameSubpath(resource));
  }

  /** Consume a drop once in the receiving drawing. */
  public drop(transfer: DataTransfer | null, view: ExcalidrawView, point: ScenePoint): boolean {
    if (!this.drag || transfer?.getData(DRAG_TYPE) !== this.drag.token) return false;
    const { resource, file } = this.drag;
    this.endDrag();
    void this.insert(resource, view, () => this.sourceFile(resource) === file, point);
    return true;
  }

  /** Identify the rendered content independently of gallery ordering and labels. */
  public previewKey(resource: VisualResource, dark: boolean, memo?: PreviewDependencyStamps): string {
    if (resource.previewElements) {
      let geometry = this.libraryPreviewKeys.get(resource.previewElements);
      if (geometry === undefined) {
        // Restoring older items can repair indices and bump version metadata.
        geometry = JSON.stringify(resource.previewElements.map(({ version, versionNonce, updated, ...element }) => element));
        this.libraryPreviewKeys.set(resource.previewElements, geometry);
      }
      return JSON.stringify([visualResourceKey(resource.locator), dark]) + geometry;
    }
    const file = this.sourceFile(resource);
    const drawing = file && this.plugin.isExcalidrawFile(file);
    let dependencies = memo?.get(file);
    if (drawing && !dependencies) {
      dependencies = getExcalidrawEmbeddedFilesFiletree(file, this.plugin).sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0)
        .map(source => [source.path, source.stat.mtime, source.stat.size]);
      memo?.set(file, dependencies);
    }
    const rendition = drawing && resource.locator.provider === "vault" && resource.locator.frame === undefined ? this.exportedPreview(file, dark) : null;
    const thumbnail = drawing ? this.thumbnailFrameName(file) : undefined;
    return JSON.stringify([visualResourceKey(resource.locator), !!drawing, file?.stat.mtime, file?.stat.size, dark, dependencies ?? [],
      rendition?.path, rendition?.stat.mtime, thumbnail ?? null]);
  }

  private thumbnailFrameName(file: TFile): string | undefined {
    const value: unknown = this.plugin.app.metadataCache.getFileCache(file)?.frontmatter?.[FRAME_THUMBNAIL_PROPERTY];
    return typeof value === "string" ? value : undefined;
  }

  private exportedPreview(file: TFile, dark: boolean): TFile | null {
    const vault = this.plugin.app.vault;
    if (this.thumbnailFrameName(file)?.trim()) return null;
    const theme = dark ? "dark" : "light";
    const extensions = [theme + ".png", theme + ".svg"];
    if (!dark) extensions.push("png", "svg");
    for (const extension of extensions) {
      const candidate = vault.getFileByPath(getIMGFilename(file.path, extension));
      if (candidate && candidate.stat.mtime >= file.stat.mtime && candidate.stat.size <= DRAWING_PREVIEW_BYTES) return candidate;
    }
    return null;
  }

  /** Return a local image preview, with SVG markup used only as an image URL. */
  public async preview(resource: VisualResource, dark: boolean, active: () => boolean = () => true): Promise<string | SVGSVGElement | null> {
    if (resource.locator.provider === "lucide") return getIcon(resource.locator.icon);
    const file = this.sourceFile(resource);
    if (resource.locator.provider === "vault" && file && !this.plugin.isExcalidrawFile(file))
      return IMAGE_TYPES.includes(file.extension.toLowerCase()) ? this.plugin.app.vault.getResourcePath(file) : null;
    const key = this.previewKey(resource, dark);
    const cached = this.previews.get(key);
    if (cached) {
      this.previews.delete(key);
      this.previews.set(key, cached);
      return cached;
    }
    if (resource.locator.provider === "vault" && file) {
      const frame = resource.locator.frame;
      const path = file.path, mtime = file.stat.mtime;
      const epoch = this.previewEpoch;
      const pending = this.drawingPreviewQueue.then(async () => {
        if (this.disposed || !active() || this.sourceFile(resource) !== file || file.path !== path || file.stat.mtime !== mtime) return null;
        const rendition = frame === undefined && this.exportedPreview(file, dark);
        if (rendition) return this.plugin.app.vault.getResourcePath(rendition);
        const current = () => !this.disposed && active() && this.sourceFile(resource) === file && file.path === path && file.stat.mtime === mtime;
        const persistent = () => epoch === this.previewEpoch && this.plugin.settings.allowImageCache;
        const cacheId = JSON.stringify([path, frame ?? null, dark]);
        const stamp = (dark ? "png-v3" : THUMBNAIL_VERSION) + key;
        const png = persistent() ? await this.thumbnailCache.get(cacheId, stamp) : null;
        if (!current()) return null;
        let image = png && persistent() ? await blobToDataURL(png) : null;
        // The shared embed cache can contain a light export under a dark-canvas key.
        if (!image && frame === undefined && !dark) {
          const loader = new EmbeddedFilesLoader(this.plugin, dark);
          const result = await loader.getObsidianImage(file, 0, {
            cachedExcalidrawMaxBytes: DRAWING_PREVIEW_BYTES,
          });
          image = result?.dataURL ?? null;
        }
        let rendered: Blob | null = null;
        if (!image && current() && file.stat.size <= DRAWING_PREVIEW_SOURCE_BYTES) {
          // Yield between cold previews so scrolling and editing can continue.
          await new Promise<void>(resolve => window.setTimeout(resolve, 16));
          if (!current()) return null;
          const previous = this.previewScene;
          const scene = previous?.file === file && previous.path === path && previous.mtime === mtime
            ? previous.scene : await readDrawingPreviewScene(this.plugin.app.vault, file, DRAWING_PREVIEW_SCENE_LENGTH);
          if (!current()) return null;
          if (scene.elements.length <= MAX_THUMBNAIL_ELEMENTS) this.previewScene = { file, path, mtime, scene };
          const thumbnail = this.thumbnailFrameName(file);
          rendered = await rasterizeDrawingResource(this.plugin, file, scene, frame, thumbnail, dark, current);
          if (rendered && current()) image = await blobToDataURL(rendered);
        }
        if (!image || !current() || this.previewKey(resource, dark) !== key) return null;
        if (rendered && persistent()) await this.thumbnailCache.put(cacheId, stamp, rendered);
        if (!current()) return null;
        if (epoch === this.previewEpoch) this.rememberPreview(key, image);
        return image;
      });
      this.drawingPreviewQueue = pending.catch(() => {});
      return pending;
    }
    const ea = this.plugin.ea.getAPI();
    try {
      const options = { ...ea.getExportSettings(false, true), drawingThumbnail: true };
      const source = resource.previewElements ?? (await this.libraryItem(resource.locator))?.elements;
      if (!source) return null;
      const elements = structuredClone(Array.from(source));
      for (const element of elements) ea.elementsDict[element.id] = element;
      const svg = await ea.createSVG(undefined, false, options, undefined, dark ? "dark" : "light", 4);
      if (!svg) return null;
      const data = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.outerHTML);
      if (resource.previewElements) this.rememberPreview(key, data);
      return data;
    } finally { ea.destroy(); }
  }

  /** Clears both thumbnail tiers and retires writes already rendering. */
  public async clearThumbnailCache(): Promise<void> {
    this.previewEpoch++;
    this.previews.clear();
    this.previewBytes = 0;
    await this.thumbnailCache.clear();
  }

  private rememberPreview(key: string, data: string): void {
    if (this.disposed || key.length + data.length >= PREVIEW_CACHE_BYTES) return;
    const previous = this.previews.get(key);
    this.previewBytes += previous === undefined ? key.length + data.length : data.length - previous.length;
    this.previews.set(key, data);
    for (const [oldKey, preview] of this.previews) {
      if (this.previewBytes <= PREVIEW_CACHE_BYTES) break;
      this.previews.delete(oldKey);
      this.previewBytes -= oldKey.length + preview.length;
    }
  }

  /** Drop frame discovery entries owned by the changed path or a moved folder. */
  public invalidatePreview(path: string): void {
    for (const source of this.framePreviews.keys()) if (source === path || source.startsWith(path + "/")) this.framePreviews.delete(source);
  }

  /** Reveal a backing file in the system explorer when the desktop adapter exposes that operation. */
  public revealSystem(resource: VisualResource): (() => void) | null {
    const file = this.sourceFile(resource);
    const app = this.plugin.app;
    if (!Platform.isDesktopApp || !file || !(app.vault.adapter instanceof FileSystemAdapter) || !app.showInFolder) return null;
    return () => app.showInFolder?.(file.path);
  }
}
