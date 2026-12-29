import { ExcalidrawExtrasGateway } from "../utils/ExcalidrawExtrasGateway";
import { DrawingCreationUI } from "./managers/DrawingCreationUI";
import { openSVGImportForEditor } from "src/shared/svgConversionActions";
import { ExcalidrawCLI } from "./managers/ExcalidrawCLI";
import type { ExcalidrawCLIRequest, ExcalidrawCLIResult } from "src/types/excalidrawCliTypes";
import type { ExactDrawingCreationOptions, PreparedDrawing } from "src/types/drawingCreationTypes";
import {
  TFile,
  Plugin,
  WorkspaceLeaf,
  addIcon,
  App,
  PluginManifest,
  MarkdownView,
  normalizePath,
  ViewState,
  ViewStateResult,
  Notice,
  TAbstractFile,
  FrontMatterCache,
} from "obsidian";
import {
  VIEW_TYPE_EXCALIDRAW,
  VIEW_TYPE_SIDEPANEL,
  EXCALIDRAW_ICON,
  ICON_NAME,
  SCRIPTENGINE_ICON,
  SCRIPTENGINE_ICON_NAME,
  RERENDER_EVENT,
  FRONTMATTER_KEYS,
  FRONTMATTER,
  JSON_parse,
  EXPORT_TYPES,
  EXPORT_IMG_ICON_NAME,
  EXPORT_IMG_ICON,
  LOCALE,
  setExcalidrawPlugin,
  DEVICE,
  setRootElementSize,
} from "../constants/constants";
import { ExcalidrawSettingTab } from "./settings";
import type { ExcalidrawSettings } from "./settingsDefaults";
import { ExcalidrawAutomate } from "../shared/ExcalidrawAutomate";
import { initExcalidrawAutomate } from "src/utils/excalidrawAutomateUtils";
import { t } from "../lang/helpers";
import {
  createOrOverwriteFile,
  fileShouldDefaultAsExcalidraw,
  getDrawingFilename,
  getNewUniqueFilepath,
} from "../utils/fileUtils";
import {
  isVersionNewerThanOther,
  versionUpdateCheckTimer,
  calculateUIModeValue,
} from "../utils/utils";
import {
  foldExcalidrawSection,
  getExcalidrawViews,
  setExcalidrawView,
} from "../utils/obsidianUtils";
import { FileId } from "@zsviczian/excalidraw/types/element/src/types";
import { ScriptEngine } from "../shared/Scripts";
import {
  hoverEvent,
  initializeMarkdownPostProcessor,
  markdownPostProcessor,
  legacyExcalidrawPopoverObserver,
} from "./managers/MarkdownPostProcessor";
import { FieldSuggester } from "../shared/Suggesters/FieldSuggester";
import { ReleaseNotes } from "../shared/Dialogs/ReleaseNotes";
import { DeviceType, PackageLease, Packages } from "../types/types";
import { PaneTarget } from "../types/utilTypes";
import {
  emulateCTRLClickForLinks,
  linkClickModifierType,
} from "../utils/modifierkeyHelper";
import {
  getImageCache,
  scheduleBAKAfterSuccessfulPersistence,
} from "../shared/ImageCache";
import { StylesManager } from "./managers/StylesManager";
import { CustomMutationObserver, log } from "../utils/debugHelper";
import { ExcalidrawConfig } from "../shared/ExcalidrawConfig";
import { EditorHandler } from "./editor/EditorHandler";
import { Rank, SwordColors } from "../constants/actionIcons";
import { RankMessage } from "../shared/Dialogs/RankMessage";
import {
  initCompressionWorker,
  terminateCompressionWorker,
} from "../shared/Workers/compression-worker";
import { WeakArray } from "../shared/WeakArray";
import {
  ExcalidrawLoading,
  switchToExcalidraw,
} from "../view/ExcalidrawLoading";
import { PluginFileManager } from "./managers/FileManager";
import { ObserverManager } from "./managers/ObserverManager";
import { PackageManager } from "./managers/PackageManager";
import { MonkeyPatchManager } from "./managers/MonkeyPatchManager";
import ExcalidrawView from "../view/ExcalidrawView";
import { isCanvasFlowchartNavigationShortcut } from "../view/managers/flowchartNavigationShortcut";
import { handleTextSaveShortcut } from "../view/managers/textSaveShortcut";
import { ExcalidrawSidepanelView } from "../view/sidepanel/Sidepanel";
import { CommandManager } from "./managers/CommandManager";
import { LucideIconPicker } from "src/view/sidepanel/LucideIconPicker";
import { VisualResources } from "src/shared/visualResources/VisualResources";
import { VisualResourcePanel } from "src/view/sidepanel/VisualResourcePanel";
import type { ObsidianExcalidrawHostAdapter } from "@zsviczian/excalidraw/types/excalidraw/obsidianExcalidrawHost";
import { EventManager } from "./managers/EventManager";
import { UniversalInsertFileModal } from "src/shared/Dialogs/UniversalInsertFileModal";
import en from "src/lang/locale/en";
import { getHighlightColor } from "src/utils/dynamicStyling";
import { InlineLinkSuggester } from "src/shared/Suggesters/InlineLinkSuggester";
import { KeyBlocker } from "src/types/excalidrawAutomateTypes";
import { UIMode } from "src/shared/Dialogs/UIModeSettingComponent";
import { insertLaTeXToView } from "src/utils/excalidrawViewHelpers";
import type { MarkdownImageData } from "src/types/markdownImageTypes";
import { StencilLibraryManager } from "./managers/StencilLibraryManager";
import type { StencilLibraryData } from "src/types/stencilLibraryTypes";
import { PluginSettingsManager } from "./managers/PluginSettingsManager";
import { FooterSafeAreaManager } from "./managers/FooterSafeAreaManager";
import { FontManager } from "./managers/FontManager";
import { StartupTimer } from "./managers/StartupTimer";
import {
  ViewMigrationHandoffManager,
  type ViewMigrationDrawingState,
  type ViewMigrationHandoffRegistration,
  type ViewMigrationHandoffRequest,
} from "./managers/ViewMigrationHandoffManager";
import {
  type ViewMigrationPersistenceConsumption,
  type ViewMigrationPersistenceHandoff,
  ViewPersistenceQueue,
  type ViewPersistenceRequest,
  type ViewPersistenceWriteLease,
} from "./managers/ViewPersistenceQueue";
import {
  AutoexportCoordinator,
  type PreparedAutoexportRequest,
} from "./managers/AutoexportCoordinator";
import { DrawingEmbedToolbarVisibility } from "./managers/drawingEmbedActions";
import { errorlog } from "../utils/coreUtils";

declare const PLUGIN_VERSION: string;
declare const INITIAL_TIMESTAMP: number;
declare const mainDocument: Document;

type FileMasterInfo = {
  isHyperLink: boolean;
  isLocalLink: boolean;
  path: string;
  hasSVGwithBitmap: boolean;
  blockrefData: string;
  colorMapJSON?: string;
};

/**
 * Compatibility labels consumed by upstream Excalidraw via ExcalidrawPlugin.getLabel().
 * Keep these keys present in `en.ts`, and keep maintained locales in sync.
 */
const EXCALIDRAW_EXTERNAL_GET_LABEL_KEYS = [
  "COMP_FRAME_HINT",
  "COMP_FRAME",
  "COMP_IMG",
  "COMP_IMG_FROM_SYSTEM",
  "COMP_IMG_ANY_FILE",
  "INSERT_CARD",
  "COMP_IMG_LaTeX",
  "IMPORT_SVG_AS_ELEMENTS",
  "ABOUT_LIBRARIES",
] as const satisfies readonly (keyof typeof en)[];

const EXCALIDRAW_EXTERNAL_GET_LABEL_KEY_SET = new Set<keyof typeof en>(
  EXCALIDRAW_EXTERNAL_GET_LABEL_KEYS,
);

export default class ExcalidrawPlugin extends Plugin {
  private cli: ExcalidrawCLI;
  public extrasGateway: ExcalidrawExtrasGateway;
  public drawingCreationUI: DrawingCreationUI;
  private fileManager: PluginFileManager;
  private observerManager: ObserverManager;
  private packageManager: PackageManager;
  private monkeyPatchManager: MonkeyPatchManager;
  private commandManager: CommandManager;
  public lucidePicker: LucideIconPicker;
  public visualResources: VisualResources;
  public visualResourcePanel: VisualResourcePanel;
  private eventManager: EventManager;
  private settingsManager: PluginSettingsManager;
  private settingsTab: ExcalidrawSettingTab;
  private footerSafeAreaManager: FooterSafeAreaManager;
  private fontManager: FontManager;
  private startupTimer: StartupTimer;
  private viewMigrationHandoffManager: ViewMigrationHandoffManager;
  private viewPersistenceQueue: ViewPersistenceQueue;
  private autoexportCoordinator: AutoexportCoordinator;
  readonly drawingEmbedToolbar = new DrawingEmbedToolbarVisibility();
  public stencilLibraryManager: StencilLibraryManager;
  public eaInstances = new WeakArray<ExcalidrawAutomate>();
  public excalidrawConfig: ExcalidrawConfig;
  public excalidrawFileModes: { [file: string]: string } = {};
  declare public settings: ExcalidrawSettings;
  /** Session-scoped autosave gate controlled by the temporary commands. */
  public autosaveEnabled: boolean = true;
  public activeExcalidrawView: ExcalidrawView = null;
  public lastActiveExcalidrawFilePath: string = null;
  public lastActiveExcalidrawLeafID: string = null;
  public hover: { linkText: string; sourcePath: string } = {
    linkText: null,
    sourcePath: null,
  };
  private legacyExcalidrawPopoverObserver:
    | MutationObserver
    | CustomMutationObserver;
  public opencount: number = 0;
  public ea: ExcalidrawAutomate;
  //A master list of fileIds to facilitate copy / paste
  public filesMaster: Map<FileId, FileMasterInfo> = null; //fileId, path
  public equationsMaster: Map<FileId, string> = null; //fileId, formula
  public markdownImagesMaster: Map<FileId, MarkdownImageData> = null;
  public mermaidsMaster: Map<FileId, string> = null; //fileId, mermaidText
  public scriptEngine: ScriptEngine;
  private stylesManager: StylesManager;
  public editorHandler: EditorHandler;
  //if set, the next time this file is opened it will be opened as markdown
  public forceToOpenInMarkdownFilepath: string = null;
  //private slob:string;
  public loadTimestamp: number;
  public isReady = false;
  private showFrameworks = false;
  private settingsReady: boolean = false;
  public wasPenModeActivePreviously: boolean = false;
  public popScope: (() => void) | null = null;
  public lastPDFLeafID: string = null;
  public forceExcalidrawViewMode: boolean = false;

  constructor(app: App, manifest: PluginManifest) {
    super(app, manifest);
    this.loadTimestamp = INITIAL_TIMESTAMP;
    this.startupTimer = new StartupTimer(this.loadTimestamp, PLUGIN_VERSION);
    this.viewMigrationHandoffManager = new ViewMigrationHandoffManager();
    const persistenceApp = this.app;
    const persistenceWindow = window;
    this.autoexportCoordinator = new AutoexportCoordinator(this, {
      now: () => Date.now(),
      setTimeout: (callback, delayMs) =>
        persistenceWindow.setTimeout(callback, delayMs),
      clearTimeout: (timer) => persistenceWindow.clearTimeout(timer),
    });
    this.viewPersistenceQueue = new ViewPersistenceQueue({
      resolveFile: (filePath) => persistenceApp.vault.getFileByPath(filePath),
      write: (file, text) => persistenceApp.vault.modify(file, text),
      scheduleBackup: scheduleBAKAfterSuccessfulPersistence,
      now: () => Date.now(),
      scheduleCleanup: (callback, delayMs) =>
        persistenceWindow.setTimeout(callback, delayMs),
      cancelCleanup: (timer) => persistenceWindow.clearTimeout(timer),
      onFailure: (result) => {
        errorlog({
          where: "ViewPersistenceQueue",
          fn: result.request.reason,
          error: result.error,
        });
        new Notice(t("WARNING_SERIOUS_ERROR"), 60000);
      },
      onBackupScheduleFailure: (error) => {
        errorlog({
          where: "ViewPersistenceQueue",
          fn: "scheduleBackup",
          error,
        });
      },
      onPersisted: (request) => {
        if (request.autoexportRequest) {
          if (
            request.reason === "window-migration" &&
            request.migrationLeafId
          ) {
            this.autoexportCoordinator.deferUntilMigrationComplete(
              request.migrationLeafId,
              request.autoexportRequest,
            );
          } else {
            this.autoexportCoordinator.enqueue(request.autoexportRequest);
          }
        }
      },
      onPersistedCallbackFailure: (error) => {
        errorlog({
          where: "AutoexportCoordinator",
          fn: "onPersisted",
          error,
        });
      },
      beginPersistenceActivity: (request) =>
        this.autoexportCoordinator.beginSaveActivity(
          request.filePath,
          request.expectedFileCtime,
        ),
    });
    this.filesMaster = new Map<
      FileId,
      {
        isHyperLink: boolean;
        isLocalLink: boolean;
        path: string;
        hasSVGwithBitmap: boolean;
        blockrefData: string;
        colorMapJSON?: string;
      }
    >();
    this.equationsMaster = new Map<FileId, string>();
    this.markdownImagesMaster = new Map<FileId, MarkdownImageData>();
    this.mermaidsMaster = new Map<FileId, string>();

    //isExcalidraw function is used already is already used by MarkdownPostProcessor in onLoad before onLayoutReady
    this.fileManager = new PluginFileManager(this);
    this.cli = new ExcalidrawCLI(this);
    this.settingsManager = new PluginSettingsManager(this);
    this.footerSafeAreaManager = new FooterSafeAreaManager(this);
    this.fontManager = new FontManager(this, () =>
      this.packageManager.getRuntimePackage(),
    );

    setExcalidrawPlugin(this);
    /*if((process.env.NODE_ENV === 'development')) {
      this.slob = new Array(200 * 1024 * 1024 + 1).join('A'); // Create a 200MB blob
    }*/
  }

  /** Executes the versioned CLI protocol without selecting an active drawing. */
  public executeCLI(request: ExcalidrawCLIRequest): Promise<ExcalidrawCLIResult> {
    return this.cli.execute(request);
  }

  /** Returns the existing shared runtime for CLI construction and trusted scripts. */
  public getCLIRuntime(): NonNullable<Packages["excalidrawLib"]> {
    return this.packageManager.getRuntimePackage().excalidrawLib;
  }

  /** Records a startup timing event without changing lifecycle ordering. */
  public logStartupEvent(message: string): void {
    this.startupTimer.logEvent(message, this.loadTimestamp);
  }

  /** Prints the startup breakdown; spelling retained for compatibility. */
  public printStarupBreakdown(): void {
    this.startupTimer.printBreakdown();
  }

  get locale() {
    return LOCALE;
  }

  get window(): Window {
    return window;
  }

  // by adding the wrapper like this, likely in debug mode I am leaking memory because my code removes
  // the original event handlers, not the wrapped ones. I will only uncomment this if I need to debug
  /*public registerEvent(event: EventRef) {
    if (process.env.NODE_ENV !== 'development') {
      super.registerEvent(event);
      return;
    } else {
      if(!DEBUGGING) {
        super.registerEvent(event);
        return;
      }
      const originalHandler = event.fn as (
        ...handlerArgs: unknown[]
      ) => Promise<unknown> | unknown;

      // Wrap the original event handler
      const wrappedHandler = async (...args: Parameters<typeof originalHandler>) => {
        const startTime = performance.now(); // Get start time
    
        // Invoke the original event handler
        const result = await originalHandler(...args);
    
        const endTime = performance.now(); // Get end time
        const executionTime = endTime - startTime;
    
        if(executionTime > durationTreshold) {
          console.log(`Excalidraw Event '${event.name}' took ${executionTime}ms to execute`);
        }
    
        return result;
      }
  
      // Replace the original event handler with the wrapped one
      event.fn = wrappedHandler;
    
      // Register the modified event
      super.registerEvent(event);
    };
  }*/

  /**
   * used by Excalidraw to getSharedMermaidInstance
   * @returns shared mermaid instance
   */
  public async getMermaid() {
    const mermaidApi = await this.extrasGateway.getMermaid();

    if (mermaidApi) {
      return {
        loaded: true,
        // Forwarding the raw module dynamically fetched by the Extras plugin.
        // This makes your setup completely immune to upstream Mermaid signature changes.
        api: mermaidApi.getModule(),
      };
    }

    return {
      loaded: false,
      api: Promise.reject(
        new Error(
          "Mermaid to Excalidraw requires the Excalidraw Extras companion plugin.",
        ),
      ),
    };
  }

  public isPenMode() {
    return (
      this.wasPenModeActivePreviously ||
      this.settings.defaultPenMode === "always" ||
      (this.settings.defaultPenMode === "mobile" && DEVICE.isMobile)
    );
  }

  /** Returns the configured CJK ranges when local font assets are available. */
  public getCJKFontSettings(): { c: boolean; j: boolean; k: boolean } {
    return this.fontManager.getCJKFontSettings();
  }

  /** Reads a configured CJK font file from the vault. */
  public async loadFontFromFile(
    fontName: string,
  ): Promise<ArrayBuffer | undefined> {
    return await this.fontManager.loadFontFromFile(fontName);
  }

  async onload() {
    this.logStartupEvent("Plugin Constructor ready, starting onload()");
    this.registerView(VIEW_TYPE_EXCALIDRAW, (leaf: WorkspaceLeaf) => {
      if (this.isReady) {
        return new ExcalidrawView(leaf, this);
      }
      return new ExcalidrawLoading(leaf, this);
    });
    this.registerView(
      VIEW_TYPE_SIDEPANEL,
      (leaf: WorkspaceLeaf) => new ExcalidrawSidepanelView(leaf, this),
    );
    //Compatibility mode with .excalidraw files
    this.registerExtensions(["excalidraw"], VIEW_TYPE_EXCALIDRAW);

    addIcon(ICON_NAME, EXCALIDRAW_ICON);
    addIcon(SCRIPTENGINE_ICON_NAME, SCRIPTENGINE_ICON);
    addIcon(EXPORT_IMG_ICON_NAME, EXPORT_IMG_ICON);
    this.drawingCreationUI = this.addChild(new DrawingCreationUI(this, (event) => {
      void this.actionRibbonClick(event);
    }));

    try {
      void this.loadSettings().then(() =>
        this.onloadCheckForOnceOffSettingsUpdates(),
      );
    } catch (e) {
      new Notice("Error loading plugin settings", 6000);
      console.error("Error loading plugin settings", e);
    }
    this.logStartupEvent("Settings loaded");

    try {
      // need it her for ExcaliBrain
      this.ea = initExcalidrawAutomate(this);
    } catch (e) {
      new Notice(t("ERROR_INITIALIZING_EA"), 6000);
      console.error("Error initializing Excalidraw Automate", e);
    }
    this.logStartupEvent("Excalidraw Automate initialized");
    this.cli.initialize();

    try {
      //Licat: Are you registering your post processors in onLayoutReady? You should register them in onload instead
      this.addMarkdownPostProcessor();
    } catch (e) {
      new Notice("Error adding Markdown post processor", 6000);
      console.error("Error adding Markdown post processor", e);
    }
    this.logStartupEvent("Markdown post processor added");

    this.app.workspace.onLayoutReady(() => this.onloadOnLayoutReady());
    this.logStartupEvent("Workspace ready event handler added");
  }

  private async onloadCheckForOnceOffSettingsUpdates() {
    if (!this.settings) {
      return;
    }
    if (!this.settings.onceOffCompressFlagReset) {
      this.settings.compress = true;
      this.settings.onceOffCompressFlagReset = true;
      await this.saveSettings();
    }
    if (!this.settings) {
      return;
    }
    this.settingsTab = new ExcalidrawSettingTab(this.app, this);
    this.addSettingTab(this.settingsTab);
    this.settingsReady = true;
    this.drawingCreationUI.refresh();
  }

  private async onloadOnLayoutReady() {
    this.loadTimestamp = Date.now();
    this.startupTimer.reset(this.loadTimestamp);
    this.logStartupEvent(
      "\n----------------------------------\nWorkspace onLayoutReady event fired (these actions are outside the plugin initialization)",
    );
    await this.awaitSettings();
    if (!this.settings) {
      return;
    }
    this.logStartupEvent("Settings awaited");
    this.extrasGateway = new ExcalidrawExtrasGateway(this.app, this);
    if (!this.settings.overrideObsidianFontSize) {
      setRootElementSize();
    }

    this.packageManager = new PackageManager(this);
    this.eventManager = new EventManager(this);
    this.observerManager = new ObserverManager(this);
    this.monkeyPatchManager = new MonkeyPatchManager(this);
    this.commandManager = new CommandManager(this);
    this.lucidePicker = new LucideIconPicker(this);
    this.stencilLibraryManager = new StencilLibraryManager(this);
    this.visualResources = new VisualResources(this);
    this.visualResourcePanel = new VisualResourcePanel(this);

    try {
      initCompressionWorker();
    } catch (e) {
      new Notice("Error initializing compression worker", 6000);
      console.error("Error initializing compression worker", e);
    }
    this.logStartupEvent("Compression worker initialized");

    try {
      this.excalidrawConfig = new ExcalidrawConfig(this);
    } catch (e) {
      new Notice("Error initializing Excalidraw config", 6000);
      console.error("Error initializing Excalidraw config", e);
    }
    this.logStartupEvent("Excalidraw config initialized");

    this.observerManager.initialize();

    try {
      //inspiration taken from kanban:
      //https://github.com/mgmeyers/obsidian-kanban/blob/44118e25661bff9ebfe54f71ae33805dc88ffa53/src/main.ts#L267
      this.monkeyPatchManager.initialize();
    } catch (e) {
      new Notice("Error registering monkey patches", 6000);
      console.error("Error registering monkey patches", e);
    }
    this.logStartupEvent("Monkey patches registered");

    try {
      this.stylesManager = new StylesManager(this);
    } catch (e) {
      new Notice("Error initializing styles manager", 6000);
      console.error("Error initializing styles manager", e);
    }
    this.logStartupEvent("Styles manager initialized");

    this.updateFooterSafeAreaPadding();

    try {
      this.scriptEngine = new ScriptEngine(this);
    } catch (e) {
      new Notice("Error initializing script engine", 6000);
      console.error("Error initializing script engine", e);
    }
    this.logStartupEvent("Script engine initialized");

    void this.initializeFonts();

    try {
      void getImageCache().initializeDB(this);
    } catch (e) {
      new Notice("Error initializing image cache", 6000);
      console.error("Error initializing image cache", e);
    }
    this.logStartupEvent("Image cache initialized");

    try {
      this.isReady = true;
      await switchToExcalidraw(this.app);
      this.switchToExcalidrawAfterLoad();
    } catch (e) {
      new Notice("Error switching views to Excalidraw", 6000);
      console.error("Error switching views to Excalidraw", e);
    }
    this.logStartupEvent("Switched to Excalidraw views");

    try {
      if (this.settings.showReleaseNotes) {
        //I am repurposing imageElementNotice, if the value is true, this means the plugin was just newly installed to Obsidian.
        const obsidianJustInstalled =
          this.settings.previousRelease === "0.0.0" ||
          !this.settings.previousRelease;

        if (
          isVersionNewerThanOther(
            PLUGIN_VERSION,
            this.settings.previousRelease ?? "0.0.0",
          )
        ) {
          new ReleaseNotes(
            this.app,
            this,
            obsidianJustInstalled ? null : PLUGIN_VERSION,
          ).open();
        }
      }
    } catch (e) {
      new Notice("Error opening release notes", 6000);
      console.error("Error opening release notes", e);
    }
    this.logStartupEvent("Release notes opened");

    //---------------------------------------------------------------------
    //initialization that can happen after Excalidraw views are initialized
    //---------------------------------------------------------------------

    void this.fileManager.initialize(); //fileManager will preLoad the filecache
    void this.eventManager.initialize(); //eventManager also adds event listner to filecache

    try {
      void this.runStartupScript();
    } catch (e) {
      new Notice("Error running startup script", 6000);
      console.error("Error running startup script", e);
    }
    this.logStartupEvent("Startup script run");

    try {
      this.editorHandler = new EditorHandler(this);
      this.editorHandler.setup();
    } catch (e) {
      new Notice("Error setting up editor handler", 6000);
      console.error("Error setting up editor handler", e);
    }
    this.logStartupEvent("Editor handler initialized");

    this.commandManager.initialize();

    try {
      this.registerEditorSuggest(new FieldSuggester(this));
    } catch (e) {
      new Notice("Error registering editor suggester", 6000);
      console.error("Error registering editor suggester", e);
    }
    this.logStartupEvent("Editor suggester registered");

    try {
      this.setPropertyTypes();
    } catch (e) {
      new Notice("Error setting up property types", 6000);
      console.error("Error setting up property types", e);
    }
    this.logStartupEvent("Property types set");
  }

  public async awaitSettings() {
    let counter = 0;
    while (
      !this.settingsReady &&
      (counter < 150 || this.settingsManager.isAwaitingStartupRecoveryChoice)
    ) {
      await sleep(20);
      counter++;
    }
  }

  public async awaitInit() {
    let counter = 0;
    while ((!this.isReady || !this.fontManager.isReady) && counter++ < 200) {
      await sleep(50);
    }
  }

  /**
   * Loads Excalidraw properties into Obsidian's suggester after layout is ready.
   * On newer hosts the registrations last until this plugin unloads.
   */
  private setPropertyTypes(): void {
    if (!this.settings.loadPropertySuggestions) {
      return;
    }
    for (const { name, type, depricated } of Object.values(FRONTMATTER_KEYS)) {
      if (depricated) continue;
      if (typeof this.registerPropertyType === "function") {
        this.registerPropertyType(name, type);
      } else {
        // Older hosts only offer the existing vault-level assignment API.
        this.app.metadataTypeManager.setType(name, type);
      }
    }
  }

  /** Initializes configured CJK and custom fonts across open documents. */
  public async initializeFonts(): Promise<void> {
    await this.fontManager.initializeFonts();
  }

  public getFontProviders() {
    return this.fontManager.getFontProviders();
  }

  /** Shared lifetime owner for vault font settings and font resolution. */
  public getFontManager(): FontManager {
    return this.fontManager;
  }

  public subscribeToFontAvailability(listener: () => void): () => void {
    return this.fontManager.subscribeToFontAvailability(listener);
  }

  public openFontSettings(): void {
    this.settingsTab.openFontSettings();
  }

  /** @internal Whether the experimental Thinking Frameworks UI is enabled this session. */
  public get frameworksEnabled(): boolean {
    return this.showFrameworks;
  }

  /** @internal Enable or hide Thinking Frameworks for this plugin session from the console. */
  public enableFrameworks(enabled: boolean): void {
    if (this.showFrameworks === enabled) return;
    this.showFrameworks = enabled;
    this.commandManager?.setFrameworkCommands(enabled);
    this.visualResources?.refreshFrameworkAvailability();
    if (!enabled) this.fileManager?.closeFrameworkPickers();
    this.visualResourcePanel?.refreshFrameworkAvailability();
    this.refreshSettingsTab();
  }

  /** Removes plugin-owned runtime fonts from all open documents. */
  public removeFonts(): void {
    this.fontManager.removeFonts();
  }

  /** Updates the optional mobile footer padding across open documents. */
  public updateFooterSafeAreaPadding(): void {
    this.footerSafeAreaManager.updateFooterSafeAreaPadding();
  }

  /**
   * Must be called after the workspace is ready
   */
  private switchToExcalidrawAfterLoad() {
    let leaf: WorkspaceLeaf;
    for (leaf of this.app.workspace.getLeavesOfType("markdown")) {
      if (
        leaf.view instanceof MarkdownView &&
        this.isExcalidrawFile(leaf.view.file)
      ) {
        if (fileShouldDefaultAsExcalidraw(leaf.view.file?.path, this.app)) {
          this.excalidrawFileModes[leaf.id || leaf.view.file.path] =
            VIEW_TYPE_EXCALIDRAW;
          void setExcalidrawView(leaf);
        } else {
          foldExcalidrawSection(leaf.view);
        }
      }
    }
  }

  public forceSaveActiveView(checking: boolean, event?: KeyboardEvent): boolean {
    if (checking) {
      return Boolean(this.app.workspace.getActiveViewOfType(ExcalidrawView));
    }
    const view = this.app.workspace.getActiveViewOfType(ExcalidrawView);
    if (view) {
      // Obsidian's root scope can receive Ctrl+S before the view's capture handler.
      if (event && handleTextSaveShortcut(view, event)) return true;
      void view.forceSave();
      return true;
    }
    return false;
  }

  /**
   * Displays a transcluded .excalidraw image in markdown preview mode
   */
  private addMarkdownPostProcessor() {
    //Licat: Are you registering your post processors in onLayoutReady? You should register them in onload instead
    initializeMarkdownPostProcessor(this);
    this.registerMarkdownPostProcessor(markdownPostProcessor);

    this.app.workspace.onLayoutReady(async () => {
      await this.awaitInit();
      // internal-link quick preview
      this.registerEvent(this.app.workspace.on("hover-link", hoverEvent));

      //only add the legacy file observer if there are legacy files in the vault
      if (this.app.vault.getFiles().some((f) => f.extension === "excalidraw")) {
        this.enableLegacyFilePopoverObserver();
      }
    });
  }

  public enableLegacyFilePopoverObserver() {
    if (!this.legacyExcalidrawPopoverObserver) {
      //monitoring for div.popover.hover-popover.file-embed.is-loaded to be added to the DOM tree
      this.legacyExcalidrawPopoverObserver = legacyExcalidrawPopoverObserver;
      this.legacyExcalidrawPopoverObserver.observe(mainDocument.body, {
        childList: true,
        subtree: false,
      });
    }
  }

  private async actionRibbonClick(e: MouseEvent) {
    await this.createAndOpenInteractiveDrawing(
      getDrawingFilename(this.settings),
      linkClickModifierType(emulateCTRLClickForLinks(e)),
    );
  }

  public async convertSingleExcalidrawToMD(
    file: TFile,
    replaceExtension: boolean = false,
    keepOriginal: boolean = false,
  ): Promise<TFile> {
    const data = await this.app.vault.read(file);
    const hasEmbeddedFiles =
      Object.keys(
        JSON_parse<{ files?: Record<string, unknown> }>(data).files ?? {},
      ).length > 0;
    const filename =
      file.name.substring(0, file.name.lastIndexOf(".excalidraw")) +
      (replaceExtension ? ".md" : ".excalidraw.md");
    const fname = getNewUniqueFilepath(
      this.app.vault,
      filename,
      normalizePath(file.path.substring(0, file.path.lastIndexOf(file.name))),
    );
    log(fname);
    const initialMarkdown =
      FRONTMATTER + (await this.fileManager.exportSceneToMD(data, false));
    const result = await createOrOverwriteFile(
      this.app,
      fname,
      initialMarkdown,
    );
    if (hasEmbeddedFiles) {
      const convertedMarkdown =
        await this.fileManager.persistLegacySceneFilesInMarkdown(
          initialMarkdown,
          result,
        );
      await this.app.vault.modify(result, convertedMarkdown);
    }
    if (this.settings.keepInSync) {
      EXPORT_TYPES.forEach((ext: string) => {
        const oldIMGpath =
          file.path.substring(0, file.path.lastIndexOf(".excalidraw")) + ext;
        const imgFile = this.app.vault.getFileByPath(normalizePath(oldIMGpath));
        if (imgFile && imgFile instanceof TFile) {
          const newIMGpath = fname.substring(0, fname.lastIndexOf(".md")) + ext;
          void this.app.fileManager.renameFile(imgFile, newIMGpath);
        }
      });
    }
    if (!keepOriginal) {
      void this.app.fileManager.trashFile(file);
    }
    return result;
  }

  public async convertExcalidrawToMD(
    replaceExtension: boolean = false,
    keepOriginal: boolean = false,
  ) {
    const files = this.app.vault
      .getFiles()
      .filter((f) => f.extension == "excalidraw");
    for (const file of files) {
      await this.convertSingleExcalidrawToMD(
        file,
        replaceExtension,
        keepOriginal,
      );
    }
    new Notice(`Converted ${files.length} files.`);
  }

  /**
   * Loads the startup script that will add event hooks to ExcalidrawAutomate (if provided by the user)
   * Because of file operations, this must be run after the Obsidian Layout is ready
   * @returns
   */
  private async runStartupScript() {
    if (
      !this.settings.startupScriptPath ||
      this.settings.startupScriptPath === ""
    ) {
      return;
    }
    const path = this.scriptEngine.resolveStartupScriptPath(
      this.settings.startupScriptPath,
    );
    if (!path) {
      new Notice(t("STARTUP_SCRIPT_JS_DISABLED"));
      return;
    }
    const f = this.app.vault.getFileByPath(path);
    if (!f || !(f instanceof TFile)) {
      new Notice(`Startup script not found: ${path}`);
      return;
    }
    try {
      await this.scriptEngine.executeStartupScript(f, this.ea);
    } catch (e) {
      new Notice(`Error running startup script: ${e}`);
    }
  }

  public getLastActivePDFPageLink(requestorFile: TFile): string {
    if (!this.lastPDFLeafID) {
      return;
    }
    const leaf = this.app.workspace.getLeafById(this.lastPDFLeafID);
    if (!leaf || !leaf.view || leaf.view.getViewType() !== "pdf") {
      return;
    }
    const view = leaf.view as {
      file?: TFile;
      viewer?: {
        child?: {
          pdfViewer?: {
            page?: number;
          };
        };
      };
    };
    const file = view.file;
    const page = view.viewer.child.pdfViewer.page;
    if (!file || !page) {
      return;
    }
    return `${this.app.metadataCache.fileToLinktext(
      file,
      requestorFile?.path,
      false,
    )}#page=${page}`;
  }

  public async activeLeafChangeEventHandler(leaf: WorkspaceLeaf) {
    await this.eventManager.onActiveLeafChangeHandler(leaf);
  }

  public setDebounceActiveLeafChangeHandler() {
    this.eventManager.setDebounceActiveLeafChangeHandler();
  }

  public registerHotkeyOverrides() {
    //this is repeated here because the same function is called when settings is closed after hotkeys have changed
    if (this.popScope) {
      this.popScope();
      this.popScope = null;
    }

    if (!this.activeExcalidrawView) {
      return;
    }

    const scope = this.app.keymap.getRootScope();
    // Register overrides from settings
    const overrideHandlers = this.settings.modifierKeyOverrides.map(
      (override) => {
        return scope.register(override.modifiers, override.key, () => true);
      },
    );
    // Force handlers to the front of the list
    overrideHandlers.forEach(() => scope.keys.unshift(scope.keys.pop()));

    // A wildcard may decline unrelated keys; an explicit key handler cannot.
    // Claim only canvas navigation so core editor shortcuts cannot swallow it.
    const flowchartHandler = scope.register(null, null, (event) => {
      if (isCanvasFlowchartNavigationShortcut(this.activeExcalidrawView, event)) return true;
    });
    scope.keys.unshift(scope.keys.pop());

    const handler_ctrlF = scope.register(["Mod"], "f", () => true);
    scope.keys.unshift(scope.keys.pop()); // Force our handler to the front of the list
    const forceSaveCommand = this.commandManager?.forceSaveCommand;
    const overridSaveShortcut =
      forceSaveCommand &&
      forceSaveCommand.hotkeys[0].key === "s" &&
      forceSaveCommand.hotkeys[0].modifiers.includes("Ctrl");
    const saveHandler = overridSaveShortcut
      ? scope.register(["Ctrl"], "s", (event) => this.forceSaveActiveView(false, event))
      : undefined;
    if (saveHandler) {
      scope.keys.unshift(scope.keys.pop()); // Force our handler to the front of the list
    }
    this.popScope = () => {
      overrideHandlers.forEach((handler) => scope.unregister(handler));
      scope.unregister(flowchartHandler);
      scope.unregister(handler_ctrlF);
      if (saveHandler) {
        scope.unregister(saveHandler);
      }
    };
  }

  onunload() {
    this.cli.destroy();
    ExcalidrawSidepanelView.onPluginUnload(this);
    const excalidrawViews = getExcalidrawViews(this.app);
    excalidrawViews.forEach(({ leaf }) => {
      void this.setMarkdownView(leaf);
    });
    this.autoexportCoordinator.destroy();

    if (versionUpdateCheckTimer) {
      window.clearTimeout(versionUpdateCheckTimer);
    }

    if (this.scriptEngine) {
      this.scriptEngine.destroy();
      this.scriptEngine = null;
    }

    if (getImageCache()) {
      getImageCache().destroy();
    }

    this.stylesManager.destroy();
    this.stylesManager = null;

    this.fontManager.destroy();
    this.footerSafeAreaManager.destroy();

    this.eaInstances.forEach((ea) => ea?.destroy());
    this.eaInstances.clear();
    this.eaInstances = null;

    this.ea.destroy();
    this.ea = null;

    window.ExcalidrawAutomate?.destroy();
    delete window.ExcalidrawAutomate;

    if (this.popScope) {
      this.popScope();
      this.popScope = null;
    }
    if (this.legacyExcalidrawPopoverObserver) {
      this.legacyExcalidrawPopoverObserver.disconnect();
    }
    this.observerManager.destroy();

    this.excalidrawConfig = null;

    this.editorHandler.destroy();
    this.editorHandler = null;

    this.hover = { linkText: null, sourcePath: null };

    this.fileManager.destroy();
    this.equationsMaster.clear();
    this.markdownImagesMaster.clear();
    this.filesMaster.clear();
    this.mermaidsMaster.clear();

    this.activeExcalidrawView = null;
    this.lastActiveExcalidrawFilePath = null;

    this.settingsManager.destroy();
    this.settingsTab = null;
    this.settings = null;
    //pluginPackages = null;
    //PLUGIN_VERSION = null;
    delete window.PolyBool;
    this.packageManager.destroy();
    this.viewMigrationHandoffManager.destroy();
    this.commandManager?.destroy();
    this.eventManager.destroy();
    terminateCompressionWorker();
  }

  /**
   * Loads settings through the plugin-owned settings manager.
   */
  public async loadSettings(): Promise<void> {
    if (await this.settingsManager.loadSettings()) {
      this.drawingEmbedToolbar.setVisible(this.settings.showDrawingEmbedToolbar);
    }
  }

  /** Persists the current settings through the plugin-owned settings manager. */
  async saveSettings(): Promise<void> {
    await this.settingsManager.saveSettings();
  }

  /** Refreshes the mounted settings tab after script-defined settings change. */
  public refreshSettingsTab(): void {
    this.settingsTab?.refreshAfterExternalSettingsChange();
  }

  /** Reloads externally changed settings and invalidates cached libraries. */
  async onExternalSettingsChange() {
    // Queued file notifications can outlive the plugin instance.
    if (this.settings === null) return;
    const previousDisableContextMenu = this.settings.disableContextMenu;
    const didLoadSettings = await this.settingsManager.loadSettings();
    if (didLoadSettings && this.settings !== null) {
      this.drawingEmbedToolbar.setVisible(this.settings.showDrawingEmbedToolbar);
      if (previousDisableContextMenu !== this.settings.disableContextMenu) {
        getExcalidrawViews(this.app, true).forEach((view) =>
          view.updateContextMenuDefault(),
        );
      }
      if (this.isReady) {
        this.fontManager.updateLocalFontMigration();
        this.fontManager.reconcileManagedLocalFonts();
        this.fontManager.notifyFontAvailability();
      }
      this.stencilLibraryManager?.invalidate();
      this.drawingCreationUI?.refresh();
    }
  }

  public async openSidepanel(
    reveal: boolean = true,
  ): Promise<ExcalidrawSidepanelView | null> {
    return ExcalidrawSidepanelView.getOrCreate(this, reveal);
  }

  public getLegacyStencilLibrary(): StencilLibraryData {
    if (
      this.settings.library === "" ||
      this.settings.library === "deprecated"
    ) {
      return this.settings.library2;
    }
    return JSON_parse(this.settings.library);
  }

  public async setLegacyStencilLibrary(
    library: StencilLibraryData,
    save: boolean = true,
  ) {
    this.settings.library = "deprecated";
    if (JSON.stringify(this.settings.library2) === JSON.stringify(library)) {
      return;
    }
    this.settings.library2 = library;
    if (save) {
      await this.saveSettings();
    }
  }

  public getStencilLibrary(): StencilLibraryData | Promise<StencilLibraryData> {
    return this.stencilLibraryManager.getLibrary().then((libraryItems) => ({
      type: "excalidrawlib" as const,
      version: 2,
      libraryItems,
    }));
  }

  public async setStencilLibrary(library: StencilLibraryData) {
    const data = library;
    await this.stencilLibraryManager.setLibrary(
      data.libraryItems ?? data.library ?? [],
    );
  }

  public triggerEmbedUpdates(filepath?: string) {
    const visitedDocs = new Set<Document>();
    this.app.workspace.getLeavesOfType("markdown").forEach((leaf) => {
      //    this.app.workspace.iterateAllLeaves((leaf)=>{
      const ownerDocument = DEVICE.isMobile
        ? mainDocument
        : leaf.view.containerEl.ownerDocument;
      if (!ownerDocument) {
        return;
      }
      if (visitedDocs.has(ownerDocument)) {
        return;
      }
      visitedDocs.add(ownerDocument);
      const e = new CustomEvent(RERENDER_EVENT, {
        bubbles: true,
        cancelable: false,
      });
      ownerDocument
        .querySelectorAll(
          `.excalidraw-embedded-img${
            filepath ? `[fileSource='${filepath.replaceAll("'", "\\'")}']` : ""
          }`,
        )
        .forEach((el) => el.dispatchEvent(e));
    });
  }

  //retained because some scripts make use of it
  public async getBlankDrawing(): Promise<string> {
    return await this.fileManager.getBlankDrawing();
  }

  /** Internal UI preparation; existing EA/CLI callers supply deterministic initData. */
  public prepareDrawing(): Promise<PreparedDrawing> {
    return this.fileManager.prepareDrawing();
  }

  /** Prepare a new interactive drawing before a file or leaf is created. */
  public prepareInteractiveDrawing(forceFramework = false): Promise<PreparedDrawing> {
    return this.fileManager.prepareInteractiveDrawing(forceFramework);
  }

  public async createDrawing(
    filename: string,
    foldername?: string,
    initData?: string,
    exact?: ExactDrawingCreationOptions,
  ): Promise<TFile> {
    const file = await this.fileManager.createDrawing(
      filename,
      foldername,
      initData,
      exact,
    );

    if (exact) return file;

    if (Date.now() - this.loadTimestamp > 1) {
      //2000) {
      const filecount = this.app.vault
        .getFiles()
        .filter((f) => this.isExcalidrawFile(f)).length;
      const rank: Rank =
        filecount < 200
          ? "Bronze"
          : filecount < 750
            ? "Silver"
            : filecount < 2000
              ? "Gold"
              : "Platinum";
      const { grip, decoration, blade } = SwordColors[rank];
      if (this.settings.rank !== rank) {
        //in case the message was already displayed on another device and it was synced in the mean time
        await this.loadSettings();
        if (this.settings.rank !== rank) {
          this.settings.rank = rank;
          await this.saveSettings();
          new RankMessage(
            this.app,
            filecount,
            rank,
            decoration,
            blade,
            grip,
          ).open();
        }
      }
    }

    return file;
  }

  public async createAndOpenDrawing(
    filename: string,
    location: PaneTarget,
    foldername?: string,
    initData?: string,
  ): Promise<string> {
    if (initData === undefined) {
      const prepared = await this.fileManager.prepareDrawing();
      if (prepared.kind === "cancel") return "";
      initData = prepared.data;
    }
    const file = await this.createDrawing(filename, foldername, initData);
    this.fileManager.openDrawing(file, location, true, undefined, true);
    return file.path;
  }

  /** Create a drawing from an interactive UI entry point, including the optional framework prompt. */
  public async createAndOpenInteractiveDrawing(filename: string, location: PaneTarget, foldername?: string): Promise<string> {
    const prepared = await this.prepareInteractiveDrawing();
    if (prepared.kind === "cancel") return "";
    return this.createAndOpenDrawing(filename, location, foldername, prepared.data);
  }

  public async setMarkdownView(
    leaf: WorkspaceLeaf,
    eState?: ViewStateResult,
    active?: boolean,
  ) {
    const state = leaf.view.getState();

    //Note v2.0.19: I have absolutely no idea why I thought this is necessary. Removing this.
    //This was added in 1.4.2 but there is no hint in Release notes why.
    /*await leaf.setViewState({
      type: VIEW_TYPE_EXCALIDRAW,
      state: { file: null },
    });*/

    await leaf.setViewState(
      {
        type: "markdown",
        state,
        popstate: true,
        ...(active === undefined ? {} : { active }),
      } as ViewState,
      eState ? eState : { focus: true },
    );

    const mdView = leaf.view;
    if (mdView instanceof MarkdownView) {
      foldExcalidrawSection(mdView);
    }
  }

  public isExcalidrawFile(f: TFile) {
    return this.fileManager.isExcalidrawFile(f);
  }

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
    this.fileManager.openDrawing(
      drawingFile,
      location,
      active,
      subpath,
      justCreated,
      popoutLocation,
    );
  }

  public async embedDrawing(file: TFile) {
    return await this.fileManager.embedDrawing(file);
  }

  public async exportLibrary() {
    return await this.fileManager.exportLibrary();
  }

  public async renameEventHandler(file: TAbstractFile, oldPath: string) {
    await this.fileManager.renameEventHandler(file, oldPath);
  }

  public async modifyEventHandler(file: TAbstractFile) {
    await this.fileManager.modifyEventHandler(file);
  }

  public async deleteEventHandler(file: TAbstractFile) {
    await this.fileManager.deleteEventHandler(file);
  }

  public addThemeObserver() {
    this.observerManager.addThemeObserver();
  }

  public removeThemeObserver() {
    this.observerManager.removeThemeObserver();
  }

  public addModalContainerObserver(view?: ExcalidrawView) {
    this.observerManager.addModalContainerObserver(view);
  }

  public removeModalContainerObserver() {
    this.observerManager.removeModalContainerObserver();
  }

  public experimentalFileTypeDisplayToggle(enabled: boolean) {
    this.observerManager.experimentalFileTypeDisplayToggle(enabled);
  }

  public getPackage(win: Window): Packages {
    return this.packageManager.getPackage(win);
  }

  /** Acquires explicit ownership of the runtime package for one view window. */
  public acquirePackage(win: Window): PackageLease {
    return this.packageManager.acquirePackage(win);
  }

  public deletePackage(win: Window) {
    this.packageManager.deletePackage(win);
  }

  /** Registers drawing-owned runtime state for one recreated view. */
  public registerViewMigrationHandoff(
    registration: ViewMigrationHandoffRegistration,
  ): string {
    return this.viewMigrationHandoffManager.register(registration);
  }

  /** Consumes validated drawing-owned runtime state for one recreated view. */
  public consumeViewMigrationHandoff(
    request: ViewMigrationHandoffRequest,
  ): ViewMigrationDrawingState | null {
    return this.viewMigrationHandoffManager.consume(request);
  }

  /** Registers serialized drawing text for a popout-to-main migration. */
  public registerViewMigrationPersistenceHandoff(
    handoff: ViewMigrationPersistenceHandoff,
  ): void {
    this.viewPersistenceQueue.registerMigrationHandoff(handoff);
  }

  /** Consumes serialized drawing text for the replacement main-window view. */
  public consumeViewMigrationPersistenceHandoff(
    leafId: string,
    filePath: string,
  ): ViewMigrationPersistenceConsumption | null {
    return this.viewPersistenceQueue.consumeMigrationHandoff(leafId, filePath);
  }

  /** Discards a handoff when the old view could not be replaced. */
  public discardViewMigrationPersistenceHandoff(leafId: string): void {
    this.viewPersistenceQueue.discardMigrationHandoff(leafId);
  }

  /** Transfers immutable drawing text out of a retiring view runtime. */
  public handoffViewPersistence(request: ViewPersistenceRequest): void {
    void this.viewPersistenceQueue.enqueue(request);
  }

  /** Submits an immutable autoexport after a successful live source write. */
  public enqueuePreparedAutoexport(request: PreparedAutoexportRequest): void {
    this.autoexportCoordinator.enqueue(request);
  }

  /** Marks one view save queue active for automatic-export coalescing. */
  public beginAutoexportSaveActivity(
    sourceFilePath: string,
    sourceFileCtime: number,
  ): () => void {
    return this.autoexportCoordinator.beginSaveActivity(
      sourceFilePath,
      sourceFileCtime,
    );
  }

  /** Holds heavy migration autoexport work until the replacement view loads. */
  public deferPreparedAutoexportUntilMigrationComplete(
    leafId: string,
    request: PreparedAutoexportRequest,
  ): void {
    this.autoexportCoordinator.deferUntilMigrationComplete(leafId, request);
  }

  /** Releases or discards a migration export after replacement load settles. */
  public completeMigrationAutoexport(
    leafId: string,
    filePath: string,
    loadSucceeded: boolean,
  ): void {
    this.autoexportCoordinator.completeMigration(
      leafId,
      filePath,
      loadSucceeded,
    );
  }

  /** Reserves the plugin-owned per-path boundary for a live view write. */
  public acquireViewPersistenceWriteLease(
    filePath: string,
  ): Promise<ViewPersistenceWriteLease> {
    return this.viewPersistenceQueue.acquireWriteLease(filePath);
  }

  get taskbone() {
    return this.commandManager?.taskbone;
  }

  get insertImageDialog() {
    return this.commandManager?.insertImageDialog;
  }

  get insertMDDialog() {
    return this.commandManager?.insertMDDialog;
  }

  get insertLinkDialog() {
    return this.commandManager?.insertLinkDialog;
  }

  get importSVGDialog() {
    return this.commandManager?.importSVGDialog;
  }

  public isRecentSplitViewSwitch(): boolean {
    return this.eventManager.isRecentSplitViewSwitch();
  }

  get leafChangeTimeout() {
    return this.eventManager.leafChangeTimeout;
  }

  public clearLeafChangeTimeout() {
    this.eventManager.leafChangeTimeout = null;
  }

  public updateFileCache(file: TFile, frontmatter: FrontMatterCache) {
    this.fileManager.updateFileCache(file, frontmatter);
  }

  //used by obsidianUtils in the Excalidraw Pacakge
  //aweful coding, but does the job
  public runAction(action: Parameters<ObsidianExcalidrawHostAdapter["runAction"]>[0], editorId?: string) {
    if (action === "importSVG") { openSVGImportForEditor(this, editorId); return; }
    if (action === "lucide") { this.lucidePicker.openForEditor(editorId); return; }
    if (!this.activeExcalidrawView) {
      return;
    }
    switch (action) {
      case "anyFile":
        this.activeExcalidrawView.setCurrentPositionToCenter();
        new UniversalInsertFileModal(this, this.activeExcalidrawView).open();
        break;
      case "LaTeX":
        insertLaTeXToView(this.activeExcalidrawView, true);
        break;
      case "card":
        void this.activeExcalidrawView.insertBackOfTheNoteCard(true);
        break;
    }
  }

  //used by obsidianUtils in the Excalidraw Pacakge
  //aweful coding, but does the job
  public getLabel(key: keyof typeof en): string {
    const localizedLabel = t(key);
    if (
      EXCALIDRAW_EXTERNAL_GET_LABEL_KEY_SET.has(key) &&
      localizedLabel === key
    ) {
      console.warn(
        `Excalidraw localization key '${key}' is missing. Falling back to English compatibility label.`,
      );
      return en[key];
    }
    return localizedLabel;
  }

  public getObsidianDevice(): DeviceType {
    return DEVICE;
  }

  public getHighlightColor(sceneBgColor: string, opacity: number = 1): string {
    return getHighlightColor(this.ea, sceneBgColor, opacity);
  }

  /**
   * Attaches one shared link/tag/optional public K-Plex ontology suggester to the input element.
   * @param inputEl The text input element to attach the suggester to.
   * @param widthWrapper Optional HTML element to wrap the width of suggester element.
   * @param containerEl Optional container element used as collision boundary.
   * @param suppressPlaceholder Whether to suppress the placeholder text. Defaults to true.
   * @returns A KeyBlocker instance for managing keyboard input.
   */
  public attachInlineLinkSuggester(
    inputEl: HTMLInputElement | HTMLTextAreaElement,
    widthWrapper?: HTMLElement,
    containerEl?: HTMLDivElement,
    suppressPlaceholder: boolean = true,
  ): KeyBlocker {
    const getSourcePath = () => {
      this.ea.setView();
      return this.ea.targetView?.file?.path;
    };
    return new InlineLinkSuggester(
      this.app,
      this,
      inputEl,
      getSourcePath,
      widthWrapper,
      suppressPlaceholder,
      containerEl,
    );
  }

  public getPreferredUIMode(): UIMode {
    return calculateUIModeValue(this.settings);
  }
}
