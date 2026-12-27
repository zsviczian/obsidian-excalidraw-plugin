import type { ExactDrawingCreationOptions, PreparedDrawing } from "src/types/drawingCreationTypes";
import type { LibraryItem } from "@zsviczian/excalidraw/types/excalidraw/types";
import type { ExcalidrawElement } from "@zsviczian/excalidraw/types/element/src/types";
import { ThinkingFrameworksPicker } from "src/shared/Dialogs/ThinkingFrameworksPicker";
import {
  App,
  FrontMatterCache,
  MarkdownView,
  MetadataCache,
  normalizePath,
  Notice,
  TAbstractFile,
  TFile,
  WorkspaceLeaf,
} from "obsidian";
import {
  BLANK_DRAWING,
  DARK_BLANK_DRAWING,
  DEVICE,
  EXPORT_TYPES,
  FRONTMATTER,
  FRONTMATTER_KEYS,
  JSON_parse,
  nanoid,
  syncInvalidIndices,
  VIEW_TYPE_EXCALIDRAW,
} from "src/constants/constants";
import { selectDrawingTemplate } from "src/shared/Dialogs/TemplatePrompt";
import { FileAndFolderSelectorModal } from "src/shared/Dialogs/FileAndFolderSelectorModal";
import {
  changeThemeOfExcalidrawMD,
  ExcalidrawData,
  getMarkdownDrawingSection,
} from "../../shared/ExcalidrawData";
import { getJSON, replaceMarkdownDrawingScene } from "src/shared/excalidrawMarkdownParsing";
import { estimateBounds, repositionElementsToCursor } from "src/utils/excalidrawElementUtils";
import ExcalidrawView from "src/view/ExcalidrawView";
import { getTextMode } from "src/shared/TextMode";
import type ExcalidrawPlugin from "src/core/main";
import {
  checkAndCreateFolder,
  createFileAndAwaitMetacacheUpdate,
  createOrOverwriteFile,
  download,
  getIMGFilename,
  getLink,
  getListOfTemplateFiles,
  getNewUniqueFilepath,
} from "src/utils/fileUtils";
import {
  getExcalidrawViews,
  getNewOrAdjacentLeaf,
  isObsidianThemeDark,
  openLeaf,
} from "src/utils/obsidianUtils";
import { errorlog, getExportTheme } from "src/utils/utils";
import { getImageCache } from "src/shared/ImageCache";
import { PaneTarget } from "src/types/utilTypes";
import { t } from "src/lang/helpers";
import {
  getDrawingModifyRoute,
  shouldInspectSuppressedModifyContent,
} from "./fileModifyRouting";

export class PluginFileManager {
  private plugin: ExcalidrawPlugin;
  private app: App;
  private excalidrawFiles: Set<TFile> = new Set<TFile>();
  private frameworkPickers = new Set<ThinkingFrameworksPicker>();
  private disposed = false;

  get settings() {
    return this.plugin.settings;
  }

  constructor(plugin: ExcalidrawPlugin) {
    this.plugin = plugin;
    this.app = plugin.app;
  }

  public async initialize() {
    await this.plugin.awaitInit();
    if (this.disposed) return;
    const metaCache: MetadataCache = this.app.metadataCache;
    metaCache.getCachedFiles().forEach((filename: string) => {
      const fm = metaCache.getCache(filename)?.frontmatter;
      if (
        (fm && typeof fm[FRONTMATTER_KEYS.plugin.name] !== "undefined") ||
        filename.match(/\.excalidraw$/)
      ) {
        this.updateFileCache(this.app.vault.getFileByPath(filename), fm);
      }
    });
  }

  /**
   * Returns whether a vault file is an Excalidraw drawing.
   *
   * Parsed frontmatter is authoritative when available. During a vault write,
   * Obsidian can temporarily remove that frontmatter from the metadata cache;
   * in that gap, retain the last confirmed classification from
   * {@link excalidrawFiles}. The metadata `changed` event updates that set, so
   * deliberately removing the Excalidraw frontmatter still declassifies the
   * file once the replacement metadata is published.
   */
  public isExcalidrawFile(f: TFile): boolean {
    if (!f) {
      return false;
    }
    if (f.extension === "excalidraw") {
      return true;
    }
    const frontmatter = this.plugin.app.metadataCache.getFileCache(f)?.frontmatter;
    if (frontmatter) {
      return !!frontmatter[FRONTMATTER_KEYS.plugin.name];
    }

    return this.excalidrawFiles.has(f);
  }

  //managing my own list of Excalidraw files because in the onDelete event handler
  //the file object is already gone from metadataCache, thus I can't check if it was an Excalidraw file
  public updateFileCache(
    file: TFile,
    frontmatter?: FrontMatterCache,
    deleted: boolean = false,
  ) {
    if (
      frontmatter &&
      typeof frontmatter[FRONTMATTER_KEYS.plugin.name] !== "undefined"
    ) {
      this.excalidrawFiles.add(file);
      return;
    }
    if (!deleted && file.extension === "excalidraw") {
      this.excalidrawFiles.add(file);
      return;
    }
    this.excalidrawFiles.delete(file);
  }

  public getExcalidrawFiles(): Set<TFile> {
    return this.excalidrawFiles;
  }

  public destroy() {
    this.disposed = true;
    this.closeFrameworkPickers();
    this.excalidrawFiles.clear();
  }

  /** Dismiss pending framework choices when the feature is hidden or the manager unloads. */
  public closeFrameworkPickers(): void {
    for (const picker of this.frameworkPickers) picker.close();
    this.frameworkPickers.clear();
  }

  public async createDrawing(
    filename: string,
    foldername?: string,
    initData?: string,
    exact?: ExactDrawingCreationOptions,
  ): Promise<TFile> {
    if (exact && (initData === undefined || normalizePath(exact.exactPath) !== exact.exactPath || exact.exactPath.split("/").some(part => !part || part === "." || part === ".." || part.startsWith(".")))) {
      throw new Error("Exact drawing creation requires a visible vault-relative path");
    }
    const data = initData ?? (await this.plugin.getBlankDrawing());
    const folderpath = normalizePath(
      exact ? exact.exactPath.split("/").slice(0, -1).join("/") : foldername ? foldername : this.settings.folder,
    );
    exact?.validateBeforeCreate?.();
    await checkAndCreateFolder(folderpath); //create folder if it does not exist
    const fname = exact?.exactPath ?? getNewUniqueFilepath(this.app.vault, filename, folderpath);
    exact?.validateBeforeCreate?.();
    const file = await this.app.vault.create(
      fname,
      data,
    );

    //wait for metadata cache
    let counter = 0;
    while (
      file instanceof TFile &&
      !this.isExcalidrawFile(file) &&
      counter++ < 10
    ) {
      await sleep(50);
    }

    if (counter > 10) {
      errorlog({
        file,
        error: "new drawing not recognized as an excalidraw file",
        fn: "createDrawing",
      });
    }

    return file;
  }

  public async getBlankDrawing(): Promise<string> {
    // Retain the public string-returning script contract, including dismissal.
    const result = await this.prepareDrawing();
    return result.kind === "ready" ? result.data : this.getDrawingContent();
  }

  public async prepareDrawing(): Promise<PreparedDrawing> {
    const selection = await this.selectTemplate();
    if (selection.kind === "cancel") return selection;
    return { kind: "ready", data: await this.getDrawingContent(selection.kind === "template" ? selection.file : undefined) };
  }

  /** Resolve all prompts before the interactive creation path touches the vault or workspace. */
  public async prepareInteractiveDrawing(forceFramework = false): Promise<PreparedDrawing> {
    const selection = await this.selectTemplate();
    if (selection.kind === "cancel") return selection;
    const template = selection.kind === "template" ? selection.file : undefined;
    if (!this.plugin.frameworksEnabled || !this.plugin.visualResources || (!forceFramework && !this.settings.frameworksOnBlank)) {
      return this.finishInteractiveDrawing(template);
    }
    const picker = new ThinkingFrameworksPicker(this.plugin);
    this.frameworkPickers.add(picker);
    try {
      picker.open();
      const choice = await picker.result;
      if (this.disposed || choice.kind === "cancel") return { kind: "cancel" };
      return await this.finishInteractiveDrawing(template, choice.kind === "framework" ? choice.item : undefined);
    } finally { this.frameworkPickers.delete(picker); }
  }

  private async finishInteractiveDrawing(template?: TFile, framework?: LibraryItem): Promise<PreparedDrawing> {
    const data = await this.getDrawingContent(template, framework);
    return this.disposed ? { kind: "cancel" } : { kind: "ready", data };
  }

  private async selectTemplate() {
    if (this.disposed) return { kind: "cancel" } as const;
    const selection = await selectDrawingTemplate(getListOfTemplateFiles(this.plugin), this.app, normalizePath(this.settings.templateFilePath));
    return this.disposed ? { kind: "cancel" } as const : selection;
  }

  private async getDrawingContent(template?: TFile, framework?: LibraryItem): Promise<string> {
    let templateData: string | undefined;
    if (template?.extension === (this.settings.compatibilityMode ? "excalidraw" : "md")) {
      const data = await this.app.vault.read(template);
      if (data) templateData = this.settings.matchTheme ? changeThemeOfExcalidrawMD(data) : data;
    }
    if (templateData && !framework) return templateData;
    const blank =
      this.settings.matchTheme && isObsidianThemeDark()
        ? DARK_BLANK_DRAWING
        : BLANK_DRAWING;
    if (framework) {
      if (templateData && !this.settings.compatibilityMode) templateData = templateData.replace(/\r\n/g, "\n");
      const markdown = templateData && !this.settings.compatibilityMode ? getJSON(templateData) : null;
      const scene = JSON_parse<{ elements: ExcalidrawElement[] }>(markdown?.scene ?? templateData ?? blank);
      // Reassign framework IDs without changing template anchors, groups, or bindings.
      const ea = this.plugin.ea.getAPI();
      let elements: ExcalidrawElement[];
      try { elements = ea.cloneElements([...framework.elements]); }
      finally { ea.destroy(); }
      const existing = scene.elements.filter(element => !element.isDeleted);
      if (existing.length) {
        const [, top, right] = estimateBounds(existing);
        elements = repositionElementsToCursor(elements, { x: right + 32, y: top });
      }
      scene.elements = syncInvalidIndices([...scene.elements, ...elements]);
      const json = JSON.stringify(scene);
      if (this.settings.compatibilityMode) return json;
      const text = elements.flatMap(element => element.type === "text" && !element.isDeleted
        ? [(element.rawText || element.originalText || element.text) + " ^" + element.id + "\n\n"] : []).join("");
      if (markdown) return replaceMarkdownDrawingScene(templateData, markdown, json, text);
      return FRONTMATTER + "\n# Excalidraw Data\n\n## Text Elements\n" + text + "\n" + getMarkdownDrawingSection(json, this.settings.compress);
    }
    if (this.settings.compatibilityMode) return blank;
    return `${FRONTMATTER}\n${getMarkdownDrawingSection(
      blank,
      this.settings.compress,
    )}`;
  }

  public async embedDrawing(file: TFile) {
    const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (activeView && activeView.file) {
      const excalidrawRelativePath = this.app.metadataCache.fileToLinktext(
        file,
        activeView.file.path,
        this.settings.embedType === "excalidraw",
      );
      const editor = activeView.editor;

      //embed Excalidraw
      if (this.settings.embedType === "excalidraw") {
        editor.replaceSelection(
          getLink(this.plugin, { path: excalidrawRelativePath }),
        );
        editor.focus();
        return;
      }

      //embed image
      let theme = this.settings.autoExportLightAndDark
        ? getExportTheme(
            this.plugin,
            file,
            this.settings.exportWithTheme
              ? isObsidianThemeDark()
                ? "dark"
                : "light"
              : "light",
          )
        : "";

      theme = theme === "" ? "" : `${theme}.`;

      const exportExtension = theme + this.settings.embedType.toLowerCase();
      let imageFullpath = getIMGFilename(file.path, exportExtension);

      if (this.plugin.ea?.onImageExportPathHook) {
        try {
          imageFullpath =
            this.plugin.ea.onImageExportPathHook({
              exportFilepath: imageFullpath,
              exportExtension,
              excalidrawFile: file,
              action: "export",
            }) ?? imageFullpath;
        } catch (e: unknown) {
          errorlog({
            where: "FileManager.embedDrawing",
            fn: "plugin.ea.onImageExportPathHook",
            error: e,
          });
        }
      }

      const createFile = async (path: string): Promise<TFile> => {
        return await createFileAndAwaitMetacacheUpdate(
          this.app,
          path,
          this.settings.embedType === "SVG"
            ? `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="0" height="0"></svg>`
            : new Uint8Array([
                0x89,
                0x50,
                0x4e,
                0x47,
                0x0d,
                0x0a,
                0x1a,
                0x0a, // PNG signature
                0x00,
                0x00,
                0x00,
                0x0d, // IHDR chunk length
                0x49,
                0x48,
                0x44,
                0x52, // IHDR
                0x00,
                0x00,
                0x00,
                0x01, // width: 1
                0x00,
                0x00,
                0x00,
                0x01, // height: 1
                0x08,
                0x06,
                0x00,
                0x00,
                0x00, // bit depth: 8, color type: 6 (RGBA), compression: 0, filter: 0, interlace: 0
                0x1f,
                0x15,
                0xc4,
                0x89, // IHDR CRC
                0x00,
                0x00,
                0x00,
                0x0b, // IDAT chunk length
                0x49,
                0x44,
                0x41,
                0x54, // IDAT
                0x78,
                0x9c,
                0x62,
                0x00,
                0x02,
                0x00,
                0x00,
                0x05,
                0x00,
                0x01,
                0x0d, // compressed data (1x1 transparent pixel)
                0x0a,
                0x2d,
                0xb4, // IDAT CRC
                0x00,
                0x00,
                0x00,
                0x00, // IEND chunk length
                0x49,
                0x45,
                0x4e,
                0x44, // IEND
                0xae,
                0x42,
                0x60,
                0x82, // IEND CRC
              ]).buffer,
        );
      };

      let imgFile = this.app.vault.getFileByPath(imageFullpath);
      if (!imgFile) {
        imgFile = await createFile(imageFullpath);
      }

      const imageRelativePath = this.app.metadataCache.fileToLinktext(
        imgFile,
        activeView.file.path,
        false,
      );

      //will hold incorrect value if theme==="", however in that case it won't be used
      const otherTheme = theme === "dark." ? "light." : "dark.";
      //if the hook tinkers with the extension, then I cannot predict the other theme's extension
      //it would become a messy heuristic to try to guess the other theme's extension
      const otherImageRelativePath =
        theme === "" || !imageRelativePath.endsWith(exportExtension)
          ? null
          : imageRelativePath.substring(
              0,
              imageRelativePath.lastIndexOf(exportExtension),
            ) +
            otherTheme +
            this.settings.embedType.toLowerCase();

      if (otherImageRelativePath) {
        await createFile(
          imgFile.path.substring(0, imgFile.path.lastIndexOf(exportExtension)) +
            otherTheme +
            this.settings.embedType.toLowerCase(),
        );
      }

      const inclCom = this.settings.embedMarkdownCommentLinks;

      editor.replaceSelection(
        this.settings.embedWikiLink
          ? `![[${imageRelativePath}]]\n${
              inclCom
                ? `%%[[${excalidrawRelativePath}|🖋 Edit in Excalidraw]]${
                    otherImageRelativePath
                      ? `, and the [[${otherImageRelativePath}|${
                          otherTheme.split(".")[0]
                        } exported image]]`
                      : ""
                  }%%`
                : ""
            }`
          : `![](${encodeURI(imageRelativePath)})\n${
              inclCom
                ? `%%[🖋 Edit in Excalidraw](${encodeURI(
                    excalidrawRelativePath,
                  )})${otherImageRelativePath ? `, and the [${otherTheme.split(".")[0]} exported image](${encodeURI(otherImageRelativePath)})` : ""}%%`
                : ""
            }`,
      );
      editor.focus();
    }
  }

  public async exportLibrary() {
    if (DEVICE.isMobile) {
      const location = await new FileAndFolderSelectorModal(this.app, {
        title: t("FILE_AND_FOLDER_SELECTOR_EXPORT_TITLE"),
        folderLabel: t("FILE_AND_FOLDER_SELECTOR_FOLDER"),
        fileNameLabel: t("FILE_AND_FOLDER_SELECTOR_FILENAME"),
        submitButtonText: t("FILE_AND_FOLDER_SELECTOR_EXPORT"),
        folderPath: normalizePath(this.settings.folder),
        fileName: "my-library.excalidrawlib",
      }).start();
      if (!location) {
        return;
      }
      const filename = location.fileName
        .toLowerCase()
        .endsWith(".excalidrawlib")
        ? location.fileName
        : `${location.fileName}.excalidrawlib`;
      const fname = getNewUniqueFilepath(
        this.app.vault,
        filename,
        location.folderPath,
      );
      await createOrOverwriteFile(this.app, fname, this.settings.library);
      new Notice(`Exported library to ${fname}`, 6000);
      return;
    }
    download(
      "data:text/plain;charset=utf-8",
      encodeURIComponent(JSON.stringify(this.settings.library2, null, "\t")),
      "my-obsidian-library.excalidrawlib",
    );
  }

  /**
   * Opens a drawing file
   * @param drawingFile
   * @param location
   * @param active
   * @param subpath
   * @param justCreated
   * @param popoutLocation
   */
  public openDrawing(
    drawingFile: TFile,
    location: PaneTarget,
    active: boolean = false,
    subpath?: string,
    justCreated: boolean = false,
    popoutLocation?: {
      x?: number;
      y?: number;
      width?: number;
      height?: number;
    },
  ) {
    const fnGetLeaf = (): WorkspaceLeaf => {
      if (location === "md-properties") {
        location = "new-tab";
      }
      let leaf: WorkspaceLeaf;
      if (location === "popout-window") {
        leaf = this.app.workspace.openPopoutLeaf(popoutLocation);
      }
      if (location === "new-tab") {
        leaf = this.app.workspace.getLeaf("tab");
      }
      if (!leaf) {
        leaf = this.app.workspace.getLeaf(false);
        if (leaf.view.getViewType() !== "empty" && location === "new-pane") {
          leaf = getNewOrAdjacentLeaf(this.plugin, leaf);
        }
      }
      return leaf;
    };

    const { leaf, promise } = openLeaf({
      plugin: this.plugin,
      fnGetLeaf: () => fnGetLeaf(),
      file: drawingFile,
      openState:
        !subpath || subpath === ""
          ? { active }
          : { active, eState: { subpath } },
    });

    void promise.then(() => {
      const ea = this.plugin.ea;
      if (justCreated && ea.onFileCreateHook) {
        try {
          void ea.onFileCreateHook({
            ea,
            excalidrawFile: drawingFile,
            view: leaf.view as ExcalidrawView,
          });
        } catch (e) {
          console.error(e);
        }
      }
    });
  }

  /**
   * Extracts the text elements from an Excalidraw scene into a string of ids as headers followed by the text contents
   * @param {string} data - Excalidraw scene JSON string
   * @returns {string} - Text starting with the "# Text Elements" header and followed by each "## id-value" and text
   */
  public async exportSceneToMD(
    data: string,
    compressOverride?: boolean,
  ): Promise<string> {
    if (!data) {
      return "";
    }
    type LegacySceneElement = {
      id: string;
      type?: string;
      text?: string;
      originalText?: string;
      containerId?: string | null;
      frameId?: string | null;
      boundElements?: { id: string }[] | null;
      boundElementIds?: string[];
      startBinding?: { elementId: string } | null;
      endBinding?: { elementId: string } | null;
    };

    const scene = JSON_parse<{ elements?: LegacySceneElement[] }>(data);
    const elements = scene.elements ?? [];
    const textElements = elements.filter(
      (element) => element.type === "text",
    );
    const occupiedIds = new Set(elements.map((element) => element.id));
    const idMap = new Map<string, string>();
    // Keep long text IDs compatible with Obsidian block references.
    let outString = `# Excalidraw Data\n\n## Text Elements\n`;
    for (const text of textElements) {
      if (text.id.length > 8 && !idMap.has(text.id)) {
        let id: string;
        do {
          id = nanoid();
        } while (occupiedIds.has(id));
        occupiedIds.add(id);
        idMap.set(text.id, id);
      }
      outString += `${text.originalText ?? text.text} ^${idMap.get(text.id) ?? text.id}\n\n`;
    }
    if (idMap.size) {
      const remap = (id: string) => idMap.get(id) ?? id;
      // Rewrite element references at their schema locations. IDs can occur
      // verbatim in user text, links, custom data, group IDs and file IDs.
      for (const element of elements) {
        element.id = remap(element.id);
        if (element.containerId) element.containerId = remap(element.containerId);
        if (element.frameId) element.frameId = remap(element.frameId);
        for (const binding of element.boundElements ?? []) {
          binding.id = remap(binding.id);
        }
        if (element.boundElementIds) {
          element.boundElementIds = element.boundElementIds.map(remap);
        }
        if (element.startBinding) {
          element.startBinding.elementId = remap(element.startBinding.elementId);
        }
        if (element.endBinding) {
          element.endBinding.elementId = remap(element.endBinding.elementId);
        }
      }
    }
    return (
      outString +
      getMarkdownDrawingSection(
        JSON.stringify(scene, null, "\t"),
        typeof compressOverride === "undefined"
          ? this.settings.compress
          : compressOverride,
      )
    );
  }

  /**
   * Extracts binary files embedded in a converted legacy scene and rewrites
   * the Markdown drawing with durable vault attachment links.
   *
   * The target file must already exist because Obsidian determines its
   * attachment folder relative to that file. This method resolves only after
   * every embedded file has been persisted.
   */
  public async persistLegacySceneFilesInMarkdown(
    markdown: string,
    file: TFile,
  ): Promise<string> {
    const convertedData = new ExcalidrawData(this.plugin);
    try {
      const loaded = await convertedData.loadData(
        markdown,
        file,
        getTextMode(markdown),
      );
      if (!loaded) {
        throw new Error(`Failed to load converted drawing: ${file.path}`);
      }

      convertedData.disableCompression = true;
      await convertedData.syncElements(convertedData.scene);
      return (
        FRONTMATTER +
        (await convertedData.generateMDAsync(convertedData.deletedElements))
      );
    } finally {
      convertedData.destroy();
    }
  }

  // -------------------------------------------------------
  // ------------------ Event Handlers ---------------------
  // -------------------------------------------------------

  /**
   * watch filename change to rename .svg, .png; to sync to .md; to update links
   * @param file
   * @param oldPath
   * @returns
   */
  public async renameEventHandler(file: TAbstractFile, oldPath: string) {
    if (!(file instanceof TFile)) {
      return;
    }
    if (!this.isExcalidrawFile(file)) {
      return;
    }

    if (
      this.app.workspace.getMostRecentLeaf()?.view instanceof ExcalidrawView &&
      this.app.workspace.getMostRecentLeaf()?.view.file === file
    ) {
      this.plugin.lastActiveExcalidrawFilePath = file.path;
    }

    await this.moveBAKFile(oldPath, file.path);

    if (!this.settings.keepInSync) {
      return;
    }
    const imgMap = new Map<
      string,
      { oldImgPath: string; newImgPath: string }
    >();
    [EXPORT_TYPES, "excalidraw"].flat().forEach((ext) => {
      let oldImgPath = getIMGFilename(oldPath, ext);
      let newImgPath = getIMGFilename(file.path, ext);
      if (this.plugin.ea?.onImageExportPathHook) {
        try {
          oldImgPath =
            this.plugin.ea.onImageExportPathHook({
              exportFilepath: oldImgPath,
              exportExtension: ext,
              excalidrawFile: file,
              oldExcalidrawPath: oldPath,
              action: "move",
            }) ?? oldImgPath;
          newImgPath =
            this.plugin.ea.onImageExportPathHook({
              exportFilepath: newImgPath,
              exportExtension: ext,
              excalidrawFile: file,
              action: "export",
            }) ?? newImgPath;
        } catch (e: unknown) {
          errorlog({
            where: "FileManager.renameEventHandler",
            fn: "plugin.ea.onImageExportPathHook",
            error: e,
          });
        }
      }
      imgMap.set(ext, { oldImgPath, newImgPath });
    });

    imgMap.forEach((path) => {
      const imgFile = this.app.vault.getFileByPath(
        normalizePath(path.oldImgPath),
      );
      if (imgFile) {
        void this.app.fileManager.renameFile(
          imgFile,
          normalizePath(path.newImgPath),
        );
      }
    });
  }

  public async modifyEventHandler(file: TAbstractFile) {
    if (!(file instanceof TFile)) {
      return;
    }
    const matchesModifiedDrawing = (view: ExcalidrawView): boolean =>
      Boolean(
        view.file &&
          (view.file.path === file.path ||
            (file.extension === "excalidraw" &&
              `${file.path.substring(
                0,
                file.path.lastIndexOf(".excalidraw"),
              )}.md` === view.file.path)),
      );
    const excalidrawViews = getExcalidrawViews(this.app, true);
    excalidrawViews.forEach((excalidrawView) => {
      void (async () => {
        if (excalidrawView.isClosingOrMigrating()) {
          return;
        }
        if (matchesModifiedDrawing(excalidrawView)) {
          const suppressionConsumed =
            excalidrawView.consumeOwnWriteReloadSuppression();
          if (
            suppressionConsumed &&
            !shouldInspectSuppressedModifyContent(file.extension)
          ) {
            return;
          }

          // Avoid synchronizing or reloading if the user hasn't interacted with the file for 5 minutes.
          // This prevents complex sync issues when multiple remote changes occur outside an active collaboration session.

          // The following logic handles a rare edge case where:
          // 1. The user opens an Excalidraw file.
          // 2. Immediately splits the view without saving Excalidraw (since no changes were made).
          // 3. Switches the new split view to Markdown, edits the file, and quickly returns to Excalidraw.
          // 4. The "modify" event may fire while Excalidraw is active, triggering an unwanted reload and zoom reset.

          // To address this:
          // - We check if the user is currently editing the Markdown version of the Excalidraw file in a split view.
          // - As a heuristic, we also check for recent leaf switches.
          //   This is not perfectly accurate (e.g., rapid switching between views within a few seconds),
          //   but it is sufficient to avoid most edge cases without introducing complexity.

          // Edge case impact:
          // - In extremely rare situations, an update arriving within the "recent switch" timeframe (e.g., from Obsidian Sync)
          //   might not trigger a reload. This is unlikely and an acceptable trade-off for better user experience.
          const activeView = this.app.workspace.getMostRecentLeaf()?.view;
          if (!activeView) {
            return;
          }
          const isEditingMarkdownSideInSplitView =
            (activeView !== excalidrawView &&
              activeView instanceof MarkdownView &&
              activeView.file === excalidrawView.file) ||
            (activeView === excalidrawView &&
              this.plugin.isRecentSplitViewSwitch());

          const route = getDrawingModifyRoute({
            fileExtension: file.extension,
            isEditingMarkdownSideInSplitView,
            isDirty: excalidrawView.isDirty(),
            isPersistenceBusy: excalidrawView.isPersistenceBusy(),
            isStale: excalidrawView.lastSaveTimestamp + 300000 < Date.now(),
          });
          if (route === "full-reload") {
            await excalidrawView.reload(true, excalidrawView.file);
            return;
          }
          if (route === "incremental-sync") {
            excalidrawView.requestExternalSynchronization(file);
          } else {
            await excalidrawView.reload(true, excalidrawView.file);
          }
        }
      })();
    });
  }

  private async removeBAKFromCache(path: string) {
    //this will not work in a short period when Obsidian is starting up, however
    //because there is housekeeping in ImageCache at each startup to delete
    //BAK files, this is not a major issue.
    if (!getImageCache().isReady() || !path) {
      return;
    }
    await getImageCache().removeBAKFromCache(path);
  }

  private async moveBAKFile(oldPath: string, newPath: string) {
    if (!oldPath || !newPath) {
      return;
    }
    //this will not work in the short period when Obsidian is starting up, however
    //this will only affect very few files, statistically unlikely to cause
    //much/any real user impact. Flush the shared queue so a recently scheduled
    //backup is moved with the drawing instead of later recreating the old key.
    if (!getImageCache().isReady()) {
      return;
    }
    await getImageCache().flushPendingBAK(oldPath);
    const backup = await getImageCache().getBAKFromCache(oldPath);
    if (backup) {
      await getImageCache().addBAKToCache(newPath, `${backup}`);
      await this.removeBAKFromCache(oldPath);
    }
  }

  /**
   * watch file delete and delete corresponding .svg and .png
   * @param file
   * @returns
   */
  public async deleteEventHandler(file: TAbstractFile) {
    if (!(file instanceof TFile)) {
      return;
    }

    const isExcalidrawFile = this.getExcalidrawFiles().has(file);
    this.updateFileCache(file, undefined, true);
    if (!isExcalidrawFile) {
      return;
    }

    //close excalidraw view where this file is open
    const excalidrawViews = getExcalidrawViews(this.app);
    for (const excalidrawView of excalidrawViews) {
      if (file?.path && excalidrawView?.file?.path === file.path) {
        await excalidrawView.leaf.setViewState({
          type: VIEW_TYPE_EXCALIDRAW,
          state: { file: null },
        });
      }
    }

    void this.removeBAKFromCache(file.path);

    //delete PNG and SVG files as well
    if (this.settings.keepInSync) {
      const imgMap = new Map<string, string>();
      [EXPORT_TYPES, "excalidraw"].flat().forEach((ext) => {
        let imgPath = getIMGFilename(file.path, ext);
        if (this.plugin.ea?.onImageExportPathHook) {
          try {
            imgPath =
              this.plugin.ea.onImageExportPathHook({
                exportFilepath: imgPath,
                exportExtension: ext,
                excalidrawFile: file,
                action: "delete",
              }) ?? imgPath;
          } catch (e: unknown) {
            errorlog({
              where: "FileManager.deleteEventHandler",
              fn: "plugin.ea.onImageExportPathHook",
              error: e,
            });
          }
        }
        imgMap.set(ext, imgPath);
      });

      window.setTimeout(() => {
        imgMap.forEach((imgPath: string) => {
          const imgFile = this.app.vault.getFileByPath(normalizePath(imgPath));
          if (imgFile) {
            void this.app.fileManager.trashFile(imgFile);
          }
        });
      }, 500);
    }
  }
}
