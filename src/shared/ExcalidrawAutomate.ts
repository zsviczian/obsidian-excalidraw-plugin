import type React from "react";
import { prepareLucideIcon } from "./lucideIcons";
import type { LucideIconOptions, LucideIconResult } from "src/types/lucideTypes";
import ExcalidrawPlugin from "src/core/main";
import LZString from "lz-string";
import type { ExcalidrawCLIRequest, ExcalidrawCLIResult } from "src/types/excalidrawCliTypes";
import { isCLIScript } from "src/core/cli/cliScriptContext";
import { CLIError } from "src/core/cli/cliProtocol";
import { convertWorkbenchStroke } from "src/utils/strokeConversion";
import { concatenateWorkbenchLines } from "src/utils/strokeConcatenation";
import type { ConcatenateLinesOptions, ConcatenateLinesResult, StrokeConversionOptions, StrokeConversionResult } from "src/types/strokeConversionTypes";
import {
  FillStyle,
  StrokeStyle,
  ExcalidrawElement,
  ExcalidrawArrowElement,
  ExcalidrawBindableElement,
  FileId,
  NonDeletedExcalidrawElement,
  ExcalidrawImageElement,
  ExcalidrawLinearElement,
  ExcalidrawTextElement,
  StrokeRoundness,
  RoundnessType,
  ExcalidrawFrameElement,
  ExcalidrawTextContainer,
  ElementsMap,
  FixedPointBinding,
  BoundElement,
} from "@zsviczian/excalidraw/types/element/src/types";
import { ColorMap, MimeType } from "../types/embeddedFileLoaderTypes";
import {
  Editor,
  normalizePath,
  MarkdownView,
  Notice,
  OpenViewState,
  RequestUrlResponse,
  TFile,
  TFolder,
  View,
  WorkspaceLeaf,
} from "obsidian";
import * as obsidian_module from "obsidian";
import ExcalidrawView from "src/view/ExcalidrawView";
import { TextMode } from "src/shared/TextMode";
import { ExcalidrawData, getMarkdownDrawingSection } from "./ExcalidrawData";
import {
  FRONTMATTER,
  nanoid,
  MAX_IMAGE_SIZE,
  COLOR_NAMES,
  fileid,
  getCommonBoundingBox,
  getLineHeight,
  getMaximumGroups,
  intersectElementWithLine,
  DEVICE,
  mermaidToExcalidraw,
  refreshTextDimensions,
  getFontFamilyString,
  convertToExcalidrawElements,
  VIEW_TYPE_EXCALIDRAW,
} from "src/constants/constants";
import {
  blobToBase64,
  checkAndCreateFolder,
  getDrawingFilename,
  getExcalidrawEmbeddedFilesFiletree,
  getListOfTemplateFiles,
  getNewUniqueFilepath,
  splitFolderAndFilename,
} from "src/utils/fileUtils";
import {
  //debug,
  getImageSize,
  getPNG,
  isMaskFile,
  wrapTextAtCharLength,
  arrayToMap,
  addAppendUpdateCustomData,
  getSVG,
} from "src/utils/utils";
import type { ExcalidrawCustomDataPatch } from "src/utils/elementCustomDataUtils";
import { InlineLinkSuggester } from "./Suggesters/InlineLinkSuggester";
import {
  getExcalidrawViews,
  getLeaf,
  getNewOrAdjacentLeaf,
  isObsidianThemeDark,
  mergeMarkdownFiles,
  openLeaf,
  setExcalidrawView,
} from "src/utils/obsidianUtils";
import { getAttachmentsFolderAndFilePath } from "src/utils/pathUtils";
import {
  AppState,
  BinaryFiles,
  DataURL,
  ExcalidrawImperativeAPI,
  SceneData,
} from "@zsviczian/excalidraw/types/excalidraw/types";
import { EmbeddedFile, EmbeddedFilesLoader } from "./EmbeddedFileLoader";
import { colorEquationSVG, tex2dataURL } from "./LaTeX";
import type { MathJaxRenderOptions } from "src/types/mathJaxTypes";
import {
  LatexSuitePlugin,
  MultiOptionConfirmationPrompt,
  NewFileActions,
} from "src/shared/Dialogs/Prompt";
import { t } from "src/lang/helpers";
import {
  ConnectionPoint,
  DeviceType,
  ObsidianDraggable,
  Point,
} from "src/types/types";
import CM, { ColorMaster, extendPlugins } from "@zsviczian/colormaster";
import HarmonyPlugin from "@zsviczian/colormaster/plugins/harmony";
import MixPlugin from "@zsviczian/colormaster/plugins/mix";
import A11yPlugin from "@zsviczian/colormaster/plugins/accessibility";
import NamePlugin from "@zsviczian/colormaster/plugins/name";
import LCHPlugin from "@zsviczian/colormaster/plugins/lch";
import LUVPlugin from "@zsviczian/colormaster/plugins/luv";
import LABPlugin from "@zsviczian/colormaster/plugins/lab";
import UVWPlugin from "@zsviczian/colormaster/plugins/uvw";
import XYZPlugin from "@zsviczian/colormaster/plugins/xyz";
import HWBPlugin from "@zsviczian/colormaster/plugins/hwb";
import HSVPlugin from "@zsviczian/colormaster/plugins/hsv";
import RYBPlugin from "@zsviczian/colormaster/plugins/ryb";
import CMYKPlugin from "@zsviczian/colormaster/plugins/cmyk";
import { TInput } from "@zsviczian/colormaster/types";
import {
  ConversionResult,
  svgToExcalidraw,
} from "src/shared/svgToExcalidraw/parser";
import { ROUNDNESS } from "src/constants/constants";
import { ClipboardData } from "@zsviczian/excalidraw/types/excalidraw/clipboard";
import { emulateKeysForLinkClick } from "src/utils/modifierkeyHelper";
import { Mutable } from "@zsviczian/excalidraw/types/common/src/utility-types";
import PolyBool from "polybooljs";
import { EmbeddableMDCustomProps } from "./Dialogs/EmbeddableSettings";
import {
  postAI as _postAI,
  postOpenAI as _postOpenAI,
  getAISettings as _getAISettings,
  generateAIText as _generateAIText,
  analyzeAIImage as _analyzeAIImage,
  generateAIImage as _generateAIImage,
  transformAIImage as _transformAIImage,
  maskEditAIImage as _maskEditAIImage,
  createAIChatSession as _createAIChatSession,
  extractCodeBlocks as _extractCodeBlocks,
  getAIUsage as _getAIUsage,
  formatAIUsageLabel as _formatAIUsageLabel,
} from "../utils/AIUtils";
import { AIUsageModal } from "./Dialogs/AIUsageModal";
import {
  EXCALIDRAW_AUTOMATE_INFO,
  EXCALIDRAW_SCRIPTENGINE_INFO,
} from "./Dialogs/SuggesterInfo";
import { showColorPicker } from "./Dialogs/ColorPicker";
import {
  addBackOfTheNoteCard,
  getViewColorPalette,
  sceneRemoveInternalLinks,
} from "../utils/excalidrawViewUtils";
import { log } from "../utils/debugHelper";
import { GlobalPoint } from "@zsviczian/excalidraw/types/math/src/types";
import {
  AddImageOptions,
  ElementsInAreaOptions,
  ImageInfo,
  KeyBlocker,
  SceneArea,
  ScriptSettingValue,
  SVGColorInfo,
  ViewImageExportOptions,
  ViewPNGExportOptions,
  ViewSVGExportOptions,
} from "src/types/excalidrawAutomateTypes";
import type { DrawingEmbedExportOptions, DrawingEmbedExportResult } from "src/types/drawingEmbedExportTypes";
import { renderMarkdownDrawingEmbed } from "src/utils/drawingEmbedExport";
import {
  _measureText,
  cloneElement,
  createPNG,
  createSVG,
  ensureActiveScriptSettingsObject,
  errorMessage,
  filterColorMap,
  getAppStateStrokeWidthEntry,
  getEmbeddedFileForImageElment,
  getLineBox,
  getTemplate,
  isColorStringTransparent,
  isImageOrPDFTransclusion,
  isSVGColorInfo,
  mergeColorMapIntoSVGColorInfo,
  normalizeBindMode,
  normalizeFixedPoint,
  normalizeLinePoints,
  repositionElementsToCursor,
  svgColorInfoToColorMap,
  updateOrAddSVGColorInfo,
  verifyMinimumPluginVersion,
} from "src/utils/excalidrawAutomateUtils";
import { EditorView, keymap } from "@codemirror/view";
import { EditorState, Extension } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { LRLanguage } from "@codemirror/language";
import { parser as mathParser } from "./Dialogs/math-only";

type MutableElementMapEntry = Mutable<ExcalidrawElement> &
  Record<string, unknown>;
import { getLastActiveExcalidrawView } from "src/utils/excalidrawViewLookup";
import {
  exportToPDF,
  getMarginValue,
  getPageDimensions,
} from "src/utils/exportUtils";
import {
  PageDimensions,
  PageOrientation,
  PageSize,
  PDFExportScale,
  PDFPageProperties,
  ExportSettings,
} from "src/types/exportUtilTypes";
import { PaneTarget } from "src/types/utilTypes";
import { CaptureUpdateAction } from "src/constants/constants";
import {
  AutoexportConfig,
  ExcalidrawViewScene,
} from "src/types/excalidrawViewTypes";
import { FloatingModal } from "./Dialogs/FloatingModal";
import { ExcalidrawSidepanelView } from "src/view/sidepanel/Sidepanel";
import { ExcalidrawSidepanelTab } from "src/view/sidepanel/SidepanelTab";
import { patchMobileView } from "src/utils/customEmbeddableUtils";
import { ObsidianCanvasNode } from "src/view/managers/CanvasNodeFactory";
import { AIRequest, ExcalidrawAISettings } from "src/types/AIUtilTypes";
import { getAspectRatio } from "src/utils/YoutTubeUtils";
import { getPDFCropRect } from "src/utils/PDFUtils";
import type { SelectedElementMenuAction } from "src/types/elementActionTypes";
import { CaptureUpdateActionType } from "@zsviczian/excalidraw/types/element/src";
import { URL_REGISTRY, URLs } from "src/constants/safeUrls";
import {
  createExportAreaAnchor,
  getElementsIntersectionArea as selectElementsIntersectionArea,
  normalizeSceneArea,
} from "src/utils/excalidrawElementUtils";
import { cropPNGBlob } from "src/utils/imageExportUtils";
import { RELEASE_NOTES } from "./Dialogs/Messages";

type ExcalidrawAutomateHelpTarget = ((...args: unknown[]) => unknown) | string;

/** Details supplied to an integration when a link is activated in one Excalidraw view. */
export interface ViewLinkClickContext {
  element: ExcalidrawElement;
  linkText: string;
  event: MouseEvent | null;
  action: PaneTarget;
  view: ExcalidrawView;
  ea: ExcalidrawAutomate;
}

/** A view-scoped link hook. Return `false` to prevent Excalidraw's default navigation. */
export type ViewLinkClickHook = (context: ViewLinkClickContext) => boolean | void;

extendPlugins([
  HarmonyPlugin,
  MixPlugin,
  A11yPlugin,
  NamePlugin,
  LCHPlugin,
  LUVPlugin,
  LABPlugin,
  UVWPlugin,
  XYZPlugin,
  HWBPlugin,
  HSVPlugin,
  RYBPlugin,
  CMYKPlugin,
]);

declare const PLUGIN_VERSION: string;

const GAP = 4;

/**
 * ExcalidrawAutomate is a utility class that provides a simplified API to interact with Excalidraw elements and the Excalidraw canvas.
 * Elements in the Excalidraw Scene are immutable. You should never directly change element properties in the scene object.
 * ExcalidrawAutomate provides a stateful, in-memory "workbench" where you can create, modify, and delete elements independently of the Excalidraw Scene.
 * Begin each independent transaction with clear(). To modify existing scene elements while preserving their identity, copy them to the workbench with
 * copyViewElementsToEAforEditing() and modify the copies returned by getElement(originalId). Commit persistent edits with addElementsToView(),
 * or use the modified workbench elements for a temporary EA operation such as export and then discard them with clear() without committing.
 * cloneElement() and cloneElements() deliberately generate new IDs and are only for creating genuine duplicates, never for editing an existing scene element.
 * Do not interleave asynchronous operations that mutate the same EA workbench; await the operation, then clear before starting another transaction.
 * To delete an element from the view set element.isDeleted = true and commit the changes to the scene using addElementsToView().
 *
 * At a very high level, EA has 3 type of functions:
 * - functions that modify elements in the EA workbench
 * - functions that access elements and properties of the Scene
 *   - these only work if targetView is set using setView()
 *   - Scripts executed by the Excalidraw ScritpEngine will have the targetView set automatically
 *   - These functions include the word view in their name e.g. getViewSelectedElements()
 * - utility functions that do not modify eleeemnts in the EA workbench or access the scene e.g.
 *   - ea.obsidian is a utility function that returns the Obsidian Module object.
 *   - eg.getCM() returns the ColorMaster object for manipulationg colors,
 *   - ea.help() provides information about functions and properties in the ExcalidrawAutomate class intended for use in Developer Console
 *   - checkAndCreateFolder (thought this has been superceeded by app.vault.createFolder in the Obsidian API)
 *   - etc.
 *
 * Note that some actions are asynchronous and require await to complete. e.g.:
 *   - addImage()
 *   - convertStringToDataURL()
 *   - etc.
 *
 * About the Excalidraw Automate Script Engine:
 * --------------------------------------------
 * Excalidraw Scripts utilize ExcalidrawAutomate. When the script is invoked Excalidraw passes an ExcalidrawAutomate instance to the script.
 * you may access this object via the variable `ea`. e.g. ea.addImage(); This ea object is already set to the targetView.
 * Through ea.obsidian all of the Obsidian API is available to the script. Thus you can create modal views, open files, etc.
 * You can access Obsidian type definitions here: https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts
 * In addition to the ea instance, the script also receives the `utils` object. utils includes to utility functions: suggester and inputPrompt.
 * You may access these via the variable `utils`. e.g. utils.suggester(...);
 *   - inputPrompt(inputPrompt: (
 *       header: string,
 *       placeholder?: string,
 *       value?: string,
 *       buttons?: ButtonDefinition[],
 *       lines?: number,
 *       displayEditorButtons?: boolean,
 *       customComponents?: (container: HTMLElement) => void,
 *       blockPointerInputOutsideModal?: boolean,
 *     ) => Promise<string>;
 *   -  displayItems: string[],
 *       items: any[],
 *       hint?: string,
 *       instructions?: Instruction[],
 *     ) => Promise<any>;
 */
export class ExcalidrawAutomate {
  /**
   * Utility function that returns the Obsidian Module object.
   * @returns {typeof obsidian_module} The Obsidian module object.
   */
  get obsidian() {
    return obsidian_module;
  }

  /**
   * This is a modified version of the Obsidian.Modal class
   * that allows the modal to be dragged around the screen
   * and that does not dim the background.
   */
  get FloatingModal() {
    return FloatingModal;
  }

  /**
   * Retrieves the laser pointer settings from the plugin.
   * @returns {Object} The laser pointer settings.
   */
  get LASERPOINTER() {
    return this.plugin.settings.laserSettings;
  }

  /**
   * Retrieves the device type information.
   * @returns {DeviceType} The device type.
   */
  get DEVICE(): DeviceType {
    return DEVICE;
  }

  /**
   * Prints a detailed breakdown of the startup time.
   */
  public printStartupBreakdown() {
    this.plugin.printStarupBreakdown();
  }

  /**
   * Prints all URLs grouped by their respective justifications.
   * Useful for auditing and generating scanner exception reports.
   * @returns {void}
   */
  public printURLsInCodebase(): void {
    const grouped: Record<string, string[]> = {};

    Object.keys(URL_REGISTRY).forEach((key) => {
      const entry = URL_REGISTRY[key as keyof typeof URL_REGISTRY];
      const purpose = entry.purpose || "Uncategorized";

      if (!grouped[purpose]) {
        grouped[purpose] = [];
      }
      grouped[purpose].push(entry.url);
    });

    Object.keys(grouped)
      .sort((a, b) => a.localeCompare(b))
      .forEach((purpose) => {
        // Correct: %c turns on styling for the header
        log(
          `\n%c${purpose.toUpperCase()}`,
          "font-weight: bold; font-size: 16px;",
        );

        grouped[purpose]
          .sort((a, b) => a.localeCompare(b))
          .forEach((url) => {
            // FIXED: Added %c to apply styles, and restored the bullet point hyphen
            log(`%c${url}`, "font-weight: normal; font-size: 11px;");
          });
      });
  }

  /**
   * Add or modify keys in an element's customData while preserving existing keys.
   * Creates customData={} if it does not exist.
   * @param {string} id - The element ID in elementsDict to modify.
   * @param {ExcalidrawCustomDataPatch} newData - Object containing key-value pairs to add/update. Set value to undefined to delete a key.
   * @returns {Mutable<ExcalidrawElement> | undefined} The modified element, or undefined if element does not exist.
   */
  public addAppendUpdateCustomData(
    id: string,
    newData: ExcalidrawCustomDataPatch,
  ) {
    const el = this.elementsDict[id];
    if (!el) {
      return;
    }
    return addAppendUpdateCustomData(el, newData);
  }

  /**
   * Displays help information for EA functions and properties intended to be used in Obsidian developer console.
   * @param {ExcalidrawAutomateHelpTarget} target - Function reference or property name as string.
   * Usage examples:
   * - ea.help(ea.functionName)
   * - ea.help('propertyName')
   * - ea.help('utils.functionName')
   */
  public help(target: ExcalidrawAutomateHelpTarget) {
    if (!target) {
      log(
        "Usage: ea.help(ea.functionName) or ea.help('propertyName') or ea.help('utils.functionName') - notice property name and utils function name is in quotes",
      );
      return;
    }

    let funcInfo;

    if (typeof target === "function") {
      funcInfo = EXCALIDRAW_AUTOMATE_INFO.find(
        (info) => info.field === target.name,
      );
    } else if (typeof target === "string") {
      let stringTarget: string = target;
      stringTarget = stringTarget.startsWith("utils.")
        ? stringTarget.substring(6)
        : stringTarget;
      stringTarget = stringTarget.startsWith("ea.")
        ? stringTarget.substring(3)
        : stringTarget;
      funcInfo = EXCALIDRAW_AUTOMATE_INFO.find(
        (info) => info.field === stringTarget,
      );
      if (!funcInfo) {
        funcInfo = EXCALIDRAW_SCRIPTENGINE_INFO.find(
          (info) => info.field === stringTarget,
        );
      }
    }

    if (!funcInfo) {
      log(
        "Usage: ea.help(ea.functionName) or ea.help('propertyName') or ea.help('utils.functionName') - notice property name and utils function name is in quotes",
      );
      return;
    }

    let isMissing = true;
    if (funcInfo.code) {
      isMissing = false;
      log(`Declaration: ${funcInfo.code}`);
    }
    if (funcInfo.desc) {
      isMissing = false;
      const formattedDesc = funcInfo.desc
        .replaceAll("<br>", "\n")
        .replace(/<code>(.*?)<\/code>/g, "%c\u200b$1%c") // Zero-width space
        .replace(/<b>(.*?)<\/b>/g, "%c\u200b$1%c") // Zero-width space
        .replace(
          /<a onclick='window\.open\("(.*?)"\)'>(.*?)<\/a>/g,
          (_, href, text) => `%c\u200b${text}%c\u200b (link: ${href})`,
        ); // Zero-width non-joiner

      const styles = Array.from(
        { length: (formattedDesc.match(/%c/g) || []).length },
        (_, i) => (i % 2 === 0 ? "color: #007bff;" : ""),
      );
      log(`Description: ${formattedDesc}`, ...styles);
    }
    if (isMissing) {
      log("Description not available for this function.");
    }
  }

  /**
   * Posts an AI request to the currently configured provider and returns the response.
   * @param {AIRequest} request - The AI request configuration.
   * @returns {Promise<RequestUrlResponse>} Promise resolving to the provider-normalized API response.
   */
  public async postAI(request: AIRequest): Promise<RequestUrlResponse> {
    return await _postAI(request, { plugin: this.plugin });
  }

  /**
   * Posts an AI request to the OpenAI API and returns the response.
   * @param {AIRequest} request - The AI request configuration.
   * @returns {Promise<RequestUrlResponse>} Promise resolving to the API response.
   */
  public async postOpenAI(request: AIRequest): Promise<RequestUrlResponse> {
    return await _postOpenAI(request, { plugin: this.plugin });
  }

  /**
   * Returns the sanitized Excalidraw AI configuration currently available to scripts.
   */
  public getAISettings(): ExcalidrawAISettings | null {
    return _getAISettings(this.plugin);
  }

  /**
   * Sends a text or multimodal chat request to the configured AI text model.
   */
  public async generateAIText(request: AIRequest) {
    return await _generateAIText(request, { plugin: this.plugin });
  }

  /**
   * Sends an image-analysis request to the configured multimodal text model.
   */
  public async analyzeAIImage(request: AIRequest) {
    return await _analyzeAIImage(request, { plugin: this.plugin });
  }

  /**
   * Generates a new image using the configured AI image model.
   */
  public async generateAIImage(request: AIRequest) {
    return await _generateAIImage(request, { plugin: this.plugin });
  }

  /**
   * Applies a prompt-driven edit to an input image using the configured AI image model.
   */
  public async transformAIImage(request: AIRequest) {
    return await _transformAIImage(request, { plugin: this.plugin });
  }

  /**
   * Applies a mask-based edit to an input image using the configured AI image model.
   */
  public async maskEditAIImage(request: AIRequest) {
    return await _maskEditAIImage(request, { plugin: this.plugin });
  }

  /**
   * Creates a lightweight chat session wrapper that preserves prior messages between calls.
   */
  public createAIChatSession(initialRequest: Omit<AIRequest, "messages"> = {}) {
    return _createAIChatSession(initialRequest, { plugin: this.plugin });
  }

  /**
   * Returns the accumulated AI token usage for the current Obsidian session.
   * Usage is keyed by model identifier and tracks input/output tokens for text
   * models and generation counts for image models.
   * Data is not persisted and resets when Obsidian is restarted.
   */
  public getAIUsage() {
    return _getAIUsage();
  }

  /**
   * Opens a modal dialog showing per-model AI token usage for the current session.
   * The dialog includes a "Copy as Markdown" button so the table can be pasted elsewhere.
   */
  public showAIUsageModal() {
    if (!this.plugin?.app) {
      return;
    }
    const usage = _getAIUsage();
    new AIUsageModal(this.plugin.app, usage).open();
  }

  /**
   * Returns a compact label string summarising total session token usage.
   * Format: "AI Usage: 355k/23k" (input tokens / output tokens).
   * Appends image generation count when present, e.g. "+ 3 imgs".
   */
  public formatAIUsageLabel() {
    return _formatAIUsageLabel();
  }

  /**
   * Extracts code blocks from markdown text.
   * @param {string} markdown - The markdown string to parse.
   * @returns {Array<{ data: string, type: string }>} Array of objects containing code block contents and types.
   */
  public extractCodeBlocks(markdown: string): { data: string; type: string }[] {
    return _extractCodeBlocks(markdown);
  }

  /**
   * Converts a string to a data URL with specified MIME type.
   * @param {string} data - The string to convert.
   * @param {string} [type="text/html"] - MIME type (default: "text/html").
   * @returns {Promise<string>} Promise resolving to the data URL string.
   */
  public async convertStringToDataURL(
    data: string,
    type: string = "text/html",
  ): Promise<string> {
    // Create a blob from the HTML string
    const blob = new Blob([data], { type });

    // Read the blob as Data URL
    const base64String = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const base64String = reader.result.split(",")[1];
          resolve(base64String);
        } else {
          resolve(null);
        }
      };
      reader.readAsDataURL(blob);
    });
    if (base64String) {
      return `data:${type};base64,${base64String}`;
    }
    return "about:blank";
  }

  /**
   * Creates a folder if it doesn't exist.
   * @param {string} folderpath - Path of folder to create.
   * @returns {Promise<TFolder>} Promise resolving to the created/existing TFolder.
   */
  public async checkAndCreateFolder(folderpath: string): Promise<TFolder> {
    return await checkAndCreateFolder(folderpath);
  }

  /**
   * @param filepath - The file path to split into folder and filename.
   * @returns object containing folderpath, filename, basename, and extension.
   */
  public splitFolderAndFilename(filepath: string): {
    folderpath: string;
    filename: string;
    basename: string;
    extension: string;
  } {
    return splitFolderAndFilename(filepath);
  }

  /**
   * Generates a unique filepath by appending a number if file already exists.
   * @param {string} filename - Base filename.
   * @param {string} folderpath - Target folder path.
   * @returns {string} Unique filepath string.
   */
  public getNewUniqueFilepath(filename: string, folderpath: string): string {
    return getNewUniqueFilepath(this.plugin.app.vault, filename, folderpath);
  }

  /**
   * Gets list of available Excalidraw template files.
   * @returns {TFile[] | null} Array of template TFiles or null if none found.
   */
  public getListOfTemplateFiles(): TFile[] | null {
    return getListOfTemplateFiles(this.plugin);
  }

  /** The live configured Excalidraw template file or folder path (read-only). */
  public get templateFilePath(): string {
    return this.plugin.settings.templateFilePath;
  }

  /**
   * Resolve a new drawing's vault path using the current compatibility and extension settings.
   * Does not create a file, add a collision suffix, or use the configured default drawing folder.
   * @param filename - A filename stem without folder separators or a drawing extension.
   * @param foldername - Explicit vault-relative destination; empty means the vault root.
   * @returns The path suitable for `create({ exactPath })`; creation fails if it is occupied.
   */
  public getDrawingFilePath(filename: string, foldername = ""): string {
    if (!filename.trim() || /[\\/]/.test(filename)) {
      throw new Error("Drawing filename must be a non-empty filename stem");
    }
    const extension = this.plugin.settings.compatibilityMode
      ? ".excalidraw"
      : this.plugin.settings.useExcalidrawExtension ? ".excalidraw.md" : ".md";
    return normalizePath(`${foldername ? `${foldername}/` : ""}${filename}${extension}`);
  }

  /**
   * Gets all embedded images in a drawing recursively.
   * @param {TFile} [excalidrawFile] - Optional file to check, defaults to ea.targetView.file.
   * @returns {TFile[]} Array of embedded image TFiles.
   */
  public getEmbeddedImagesFiletree(excalidrawFile?: TFile): TFile[] {
    if (!excalidrawFile && this.targetView && this.targetView.file) {
      excalidrawFile = this.targetView.file;
    }
    if (!excalidrawFile) {
      return [];
    }
    return getExcalidrawEmbeddedFilesFiletree(excalidrawFile, this.plugin);
  }

  /**
   * Returns a new unique attachment filepath for the filename provided based on Obsidian settings.
   * @param {string} filename - The filename for the attachment.
   * @returns {Promise<string>} Promise resolving to the unique attachment filepath.
   */
  public async getAttachmentFilepath(filename: string): Promise<string> {
    if (!this.targetView || !this.targetView?.file) {
      errorMessage("targetView not set", "getAttachmentFolderAndFilePath()");
      return null;
    }
    const folderAndPath = await getAttachmentsFolderAndFilePath(
      this.plugin.app,
      this.targetView.file.path,
      filename,
    );
    return getNewUniqueFilepath(
      this.plugin.app.vault,
      filename,
      folderAndPath.folder,
    );
  }

  /**
   * Compresses a string to base64 using LZString.
   * @param {string} str - The string to compress.
   * @returns {string} The compressed base64 string.
   */
  public compressToBase64(str: string): string {
    return LZString.compressToBase64(str);
  }

  /**
   * Decompresses a string from base64 using LZString.
   * @param {string} data - The base64 string to decompress.
   * @returns {string} The decompressed string.
   */
  public decompressFromBase64(data: string): string {
    if (!data) {
      throw new Error("No input string provided for decompression.");
    }
    let cleanedData = "";
    const length = data.length;
    for (let i = 0; i < length; i++) {
      const char = data[i];
      if (char !== "\\n" && char !== "\\r") {
        cleanedData += char;
      }
    }
    return LZString.decompressFromBase64(cleanedData);
  }

  /**
   * Prompts the user with a dialog to select new file action.
   * - create markdown file
   * - create excalidraw file
   * - cancel action
   * The new file will be relative to this.targetView.file.path, unless parentFile is provided.
   * If shouldOpenNewFile is true, the new file will be opened in a workspace leaf.
   * targetPane control which leaf will be used for the new file.
   * Returns the TFile for the new file or null if the user cancelled the action.
   * @param {string} newFileNameOrPath - The new file name or path.
   * @param {boolean} shouldOpenNewFile - Whether to open the new file.
   * @param {PaneTarget} [targetPane] - The target pane for the new file.
   * @param {TFile} [parentFile] - The parent file for the new file.
   * @returns {Promise<TFile | null>} Promise resolving to the new TFile or null if cancelled.
   */
  public async newFilePrompt(
    newFileNameOrPath: string,
    shouldOpenNewFile: boolean,
    targetPane?: PaneTarget,
    parentFile?: TFile,
  ): Promise<TFile | null> {
    if (!this.targetView || !this.targetView?.file) {
      errorMessage("targetView not set", "newFileActions()");
      return null;
    }
    const modifierKeys = emulateKeysForLinkClick(targetPane);
    const newFilePrompt = new NewFileActions({
      plugin: this.plugin,
      path: newFileNameOrPath,
      keys: modifierKeys,
      view: this.targetView,
      openNewFile: shouldOpenNewFile,
      parentFile,
    });
    newFilePrompt.open();
    return await newFilePrompt.waitForClose;
  }

  /**
   * Generates a new Obsidian Leaf following Excalidraw plugin settings such as open in Main Workspace or not, open in adjacent pane if available, etc.
   * @param {WorkspaceLeaf} origo - The currently active leaf, the origin of the new leaf.
   * @param {PaneTarget} [targetPane] - The target pane for the new leaf.
   * @returns {WorkspaceLeaf} The new or adjacent workspace leaf.
   */
  public getLeaf(origo: WorkspaceLeaf, targetPane?: PaneTarget): WorkspaceLeaf {
    const modifierKeys = emulateKeysForLinkClick(targetPane ?? "new-tab");
    return getLeaf(this.plugin, origo, modifierKeys);
  }

  /**
   * Returns the editor or leaf.view of the currently active embedded obsidian file.
   * If view is not provided, ea.targetView is used.
   * If the embedded file is a markdown document the function will return
   * {file:TFile, editor:Editor} otherwise it will return {view:any}. You can check view type with view.getViewType();
   * @param {ExcalidrawView} [view] - The view to check.
   * @returns {{view:any}|{file:TFile, editor:Editor}|null} The active embeddable view or editor.
   */
  public getActiveEmbeddableViewOrEditor(
    view?: ExcalidrawView,
  ):
    | { view: View }
    | { file: TFile; editor: Editor }
    | { node: ObsidianCanvasNode }
    | null {
    if (!this.targetView && !view) {
      return null;
    }
    view = view ?? this.targetView;
    const leafOrNode = view.getActiveEmbeddable();
    if (leafOrNode) {
      if (leafOrNode.node && leafOrNode.node.isEditing) {
        return {
          file: leafOrNode.node.file,
          editor: leafOrNode.node.child.editor,
        };
      }
      if (leafOrNode.node) {
        return { node: leafOrNode.node };
      }
      if (leafOrNode.leaf && leafOrNode.leaf.view) {
        return { view: leafOrNode.leaf.view };
      }
    }
    return null;
  }

  /**
   * Checks if the Excalidraw File is a mask file.
   * @param {TFile} [file] - The file to check.
   * @returns {boolean} True if the file is a mask file, false otherwise.
   */
  public isExcalidrawMaskFile(file?: TFile): boolean {
    if (file) {
      return this.isExcalidrawFile(file) && isMaskFile(this.plugin, file);
    }
    if (!this.targetView || !this.targetView?.file) {
      errorMessage("targetView not set", "isMaskFile()");
      return null;
    }
    return isMaskFile(this.plugin, this.targetView.file);
  }

  plugin: ExcalidrawPlugin;
  elementsDict: { [key: string]: MutableElementMapEntry }; //contains the ExcalidrawElements currently edited in Automate indexed by el.id
  imagesDict: { [key: FileId]: ImageInfo }; //the images files including DataURL, indexed by fileId
  mostRecentMarkdownSVG: SVGSVGElement = null; //Markdown renderer will drop a copy of the most recent SVG here for debugging purposes
  style: {
    strokeColor: string; //https://www.w3schools.com/colors/default.asp
    backgroundColor: string;
    angle: number; //radian
    fillStyle: FillStyle; //type FillStyle = "hachure" | "cross-hatch" | "solid"
    strokeWidth: number;
    strokeStyle: StrokeStyle; //type StrokeStyle = "solid" | "dashed" | "dotted"
    roughness: number;
    opacity: number;
    strokeSharpness?: StrokeRoundness; //defaults to undefined, use strokeRoundess and roundess instead. Only kept for legacy script compatibility type StrokeRoundness = "round" | "sharp"
    roundness: null | { type: RoundnessType; value?: number };
    fontFamily: ExcalidrawTextElement["fontFamily"];
    fontSize: number;
    textAlign: string; //"left"|"right"|"center"
    verticalAlign: string; //"top"|"bottom"|"middle" :for future use, has no effect currently
    startArrowHead: string; //"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null
    endArrowHead: string;
  };
  setStyle(style: Partial<ExcalidrawAutomate["style"]>) {
    Object.assign(this.style, style);
  }
  canvas: {
    theme: string; //"dark"|"light"
    viewBackgroundColor: string;
    gridSize: number;
  };
  colorPalette: object;
  sidepanelTab: ExcalidrawSidepanelTab | null = null;
  private cleanupCallbacks: Array<{ callback: () => void }> = [];
  private destroyed = false;

  constructor(plugin: ExcalidrawPlugin, view?: ExcalidrawView) {
    this.plugin = plugin;
    this.reset();
    this.targetView = view;
  }

  /**
   * Returns the current target view when it is safe to perform a live-view
   * operation. Calls that arrive after EA destruction or while the target view
   * is unloading are expected teardown races and are ignored silently. Genuine
   * calls without an active target view still report the usual EA API error.
   */
  private getReadyTargetView(source: string): ExcalidrawView | null {
    const view = this.targetView;
    if (this.destroyed || view?.semaphores?.viewunload) {
      return null;
    }
    if (view?._loaded) {
      return view;
    }
    errorMessage("targetView not set", source);
    return null;
  }

  /**
   * Registers synchronous cleanup owned by this EA instance. Use this for
   * external listeners, observers, timers, and subscriptions that EA cannot
   * release itself. Cleanup runs when this EA is destroyed.
   * @param cleanup - Synchronous cleanup callback.
   * @returns A function that unregisters this callback without running it.
   */
  public registerCleanup(cleanup: () => void): () => void {
    if (typeof cleanup !== "function") {
      errorMessage("cleanup must be a function", "registerCleanup()");
      return () => undefined;
    }
    if (this.destroyed) {
      try {
        cleanup();
      } catch (error: unknown) {
        log("ExcalidrawAutomate cleanup failed", error);
      }
      return () => undefined;
    }

    const registration = { callback: cleanup };
    this.cleanupCallbacks.push(registration);
    return () => {
      const index = this.cleanupCallbacks.indexOf(registration);
      if (index !== -1) {
        this.cleanupCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Return the active sidepanel tab for a script, if one exists.
   * If scriptName is omitted the function checks ea.activeScript.
   * At most one sidepanel tab may be open per script. If a tab exists this
   * returns the corresponding ExcalidrawSidepanelTab; otherwise it returns
   * undefined.
   * The returned tab may be hosted by a different ExcalidrawAutomate instance.
   * To determine whether the tab belongs to the current ea instance compare:
   * sidepanelTab.getHostEA() === ea.
   * In this case the script may wish to reuse the existing tab rather than create a new one.
   * @param scriptName - Optional script name to query. Defaults to ea.activeScript.
   * @returns The ExcalidrawSidepanelTab for the script, or undefined if none exists.
   */
  public checkForActiveSidepanelTabForScript(
    scriptName?: string,
  ): ExcalidrawSidepanelTab | null {
    scriptName = scriptName ?? this.activeScript;
    if (!scriptName) {
      return null;
    }
    const spView = ExcalidrawSidepanelView.getExisting(false);
    if (!spView) {
      return null;
    }
    return spView.getTabByScript(scriptName);
  }

  /**
   * Creates a new sidepanel tab associated with this ExcalidrawAutomate instance.
   * If a sidepanel tab already exists for this instance, it will be closed first.
   * @param title - The title of the sidepanel tab.
   * @param options
   * @returns
   */
  public async createSidepanelTab(
    title: string,
    persist: boolean = false,
    reveal: boolean = true,
  ): Promise<ExcalidrawSidepanelTab | null> {
    const existingSidepanel = ExcalidrawSidepanelView.getExisting(false);
    if (
      persist &&
      this.activeScript &&
      this.plugin?.scriptEngine?.isViewAutostartExecution(this) &&
      existingSidepanel?.hasPersistentScript(this.activeScript) &&
      existingSidepanel.getTabByScript(this.activeScript)
    ) {
      log(
        `Warning: script "${this.activeScript}" attempted to create an already-active persistent sidepanel during view autostart. Consider branching on utils.executionSource === "view-autostart".`,
      );
    }
    if (this.sidepanelTab) {
      this.sidepanelTab.close();
    }
    const scriptName = this.activeScript ?? nanoid(); //random name if no active script
    const spView = await ExcalidrawSidepanelView.getOrCreate(
      this.plugin,
      reveal,
    );
    if (!spView) {
      errorMessage("Unable to open sidepanel", "createSidepanelTab()");
      return null;
    }
    const tab = await spView.createTab({ title, scriptName, hostEA: this });
    this.sidepanelTab = tab;
    if (reveal) {
      tab.reveal();
    }
    if (persist && this.activeScript) {
      this.persistSidepanelTab();
    }
    return tab;
  }

  /**
   * Returns the WorkspaceLeaf hosting the Excalidraw sidepanel view.
   * @returns {WorkspaceLeaf | null} The sidepanel leaf or null if not found.
   */
  public getSidepanelLeaf(): WorkspaceLeaf | null {
    return ExcalidrawSidepanelView.getExisting(false)?.leaf ?? null;
  }

  /**
   * Queues the script to be skipped once during persisted sidepanel restoration.
   * This is useful at startup when a script is launched via Command Palette/hotkey
   * before the sidepanel view has opened and run its restoration sequence.
   *
   * The script is queued only if the sidepanel leaf is not yet available.
   * @param scriptName - Optional script name. Defaults to ea.activeScript.
   * @returns {boolean} True if a skip marker was queued, false otherwise.
   */
  public skipSidepanelScriptRestore(scriptName?: string): boolean {
    scriptName = scriptName ?? this.activeScript;
    if (!scriptName) {
      return false;
    }
    if (this.getSidepanelLeaf()) {
      return false;
    }
    ExcalidrawSidepanelView.skipScriptRestore(scriptName);
    return true;
  }

  /**
   * Toggles the visibility of the Excalidraw sidepanel view.
   * If the sidepanel is not in a leaf attached to the left or right split, no action is taken.
   */
  public toggleSidepanelView(): void {
    const leaf = this.getSidepanelLeaf();
    if (leaf) {
      const root = leaf.getRoot();
      if (root === this.plugin.app.workspace.leftSplit) {
        this.plugin.app.workspace.leftSplit.toggle();
        return;
      }
      if (root === this.plugin.app.workspace.rightSplit) {
        this.plugin.app.workspace.rightSplit.toggle();
      }
    }
  }

  /**
   * Pins the active script's sidepanel tab to be persistent across Obsidian restarts.
   * @param options
   * @returns {Promise<ExcalidrawSidepanelTab | null>} The persisted sidepanel tab or null on error.
   */
  public persistSidepanelTab(): ExcalidrawSidepanelTab | null {
    if (!this.activeScript && !this.sidepanelTab) {
      errorMessage(
        "No active script and sidepanel tab to persist",
        "persistSidepanelTab()",
      );
      return null;
    }
    const spView = ExcalidrawSidepanelView.getExisting();
    if (!spView) {
      return;
    }
    spView.markTabPersistent(this.sidepanelTab);
    return this.sidepanelTab;
  }

  /**
   * Attaches one popup for [[links]], tags and compatible K-Plex public ontology completion.
   * Vault choices include aliases/unresolved links and use relative linktext when the target view is known.
   * Ontology fields preserve exact spelling/wrappers and leave the caret ready for [[note]] completion.
   * @param {HTMLInputElement} inputEl - The input element to enhance.
   * @param {HTMLElement} [widthWrapper] - Optional element to determine suggester width.
   * @returns {KeyBlocker} The suggester instance; call close() to detach; call .isBlockingKeys() to check if suggester dropdown is open.
   */
  public attachInlineLinkSuggester(
    inputEl: HTMLInputElement,
    widthWrapper?: HTMLElement,
  ): KeyBlocker {
    const getSourcePath = () => this.targetView?.file?.path;
    return new InlineLinkSuggester(
      this.plugin.app,
      this.plugin,
      inputEl,
      getSourcePath,
      widthWrapper,
    );
  }

  /**
   * Parses text using the target view's ExcalidrawData parser.
   *
   * This reuses ExcalidrawData parsing logic directly, including transclusion
   * resolution, link bracket rendering, and link/url prefixes based on the
   * target file's frontmatter.
   *
   * @param {string} text - Raw text to parse.
   * @returns {Promise<string | undefined>} Parsed text, or undefined when input/view is unavailable.
   */
  public async parseText(text: string): Promise<string | undefined> {
    if (!text) {
      return;
    }
    if (!this.targetView || !this.targetView?._loaded) {
      return;
    }
    if (!this.targetView.excalidrawData) {
      return;
    }
    if (isImageOrPDFTransclusion(this, text)) {
      return text;
    }
    return await this.targetView.excalidrawData.parseText(text);
  }

  /**
   * Returns the last recorded pointer position on the Excalidraw canvas.
   * @returns {{x:number, y:number}} The last recorded pointer position.
   */
  public getViewLastPointerPosition(): { x: number; y: number } {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getExcalidrawAPI()");
      return null;
    }
    return this.targetView.currentPosition;
  }

  /**
   * Returns the center position of the current view in Excalidraw coordinates.
   * @returns {{x:number, y:number}} The center position of the view.
   */
  public getViewCenterPosition(): { x: number; y: number } {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getExcalidrawAPI()");
      return null;
    }
    const st = this.getExcalidrawAPI().getAppState();
    if (!st) {
      return null;
    }

    const zoom = st.zoom?.value ?? 1;
    const x = -st.scrollX + st.width / 2 / zoom;
    const y = -st.scrollY + st.height / 2 / zoom;

    return { x, y };
  }

  /**
   * Returns the Excalidraw API for the current view or the view provided.
   * @param {ExcalidrawView} [view] - The view to get the API for.
   * @returns {ExcalidrawAutomate} The Excalidraw API.
   */
  public getAPI(view?: ExcalidrawView): ExcalidrawAutomate {
    const ea = new ExcalidrawAutomate(this.plugin, view);
    this.plugin.eaInstances.push(ea);
    return ea;
  }

  /**
   * Executes the native CLI's JSON protocol in-process. Targets must be explicit;
   * this method does not use this EA's staged elements or target view. Inspect
   * `schema` for command fields and check `ok` and `persistence` in the result.
   * Receipts are session-only and expire after 15 minutes or plugin reload.
   */
  public executeCLI(request: ExcalidrawCLIRequest): Promise<ExcalidrawCLIResult> {
    return this.plugin.executeCLI(request);
  }

  /**
   * Sets the fill style for new elements.
   * @param {number} val - The fill style value (0: "hachure", 1: "cross-hatch", 2: "solid").
   * @returns {"hachure"|"cross-hatch"|"solid"} The fill style string.
   */
  setFillStyle(val: number): "hachure" | "cross-hatch" | "solid" {
    switch (val) {
      case 0:
        this.setStyle({ fillStyle: "hachure" });
        return "hachure";
      case 1:
        this.setStyle({ fillStyle: "cross-hatch" });
        return "cross-hatch";
      default:
        this.setStyle({ fillStyle: "solid" });
        return "solid";
    }
  }

  /**
   * Sets the stroke style for new elements.
   * @param {number} val - The stroke style value (0: "solid", 1: "dashed", 2: "dotted").
   * @returns {"solid"|"dashed"|"dotted"} The stroke style string.
   */
  setStrokeStyle(val: number): "solid" | "dashed" | "dotted" {
    switch (val) {
      case 0:
        this.setStyle({ strokeStyle: "solid" });
        return "solid";
      case 1:
        this.setStyle({ strokeStyle: "dashed" });
        return "dashed";
      default:
        this.setStyle({ strokeStyle: "dotted" });
        return "dotted";
    }
  }

  /**
   * Sets the stroke sharpness for new elements.
   * @param {number} val - The stroke sharpness value (0: "round", 1: "sharp").
   * @returns {"round"|"sharp"} The stroke sharpness string.
   */
  setStrokeSharpness(val: number): "round" | "sharp" {
    switch (val) {
      case 0:
        this.setStyle({
          roundness: {
            type: ROUNDNESS.LEGACY,
          },
        });
        return "round";
      default:
        this.setStyle({ roundness: null }); //sharp
        return "sharp";
    }
  }

  /**
   * Sets the font family for new text elements.
   * @param val - A built-in font ID or a provider-qualified font family.
   * @returns {string} The font family string.
   */
  setFontFamily(val: ExcalidrawTextElement["fontFamily"]): string {
    const fontFamily = this.resolveFontFamily(val);
    this.setStyle({ fontFamily });
    return getFontFamilyString({ fontFamily });
  }

  private resolveFontFamily(fontFamily: ExcalidrawTextElement["fontFamily"]) {
    return fontFamily === 4
      ? this.plugin.getCLIRuntime().migrateObsidianLocalFontFamily(fontFamily)
      : fontFamily;
  }

  /**
   * Sets the theme for the canvas.
   * @param {number} val - The theme value (0: "light", 1: "dark").
   * @returns {"light"|"dark"} The theme string.
   */
  setTheme(val: number): "light" | "dark" {
    switch (val) {
      case 0:
        this.canvas.theme = "light";
        return "light";
      default:
        this.canvas.theme = "dark";
        return "dark";
    }
  }

  /**
   * Generates a groupID and adds the groupId to all the elements in the objectIds array. Essentially grouping the elements in the view.
   * @param {string[]} objectIds - Array of element IDs to group.
   * @returns {string} The generated group ID.
   */
  addToGroup(objectIds: string[]): string {
    const id = nanoid();
    objectIds.forEach((objectId) => {
      const groupIds = this.elementsDict[objectId]?.groupIds as
        | string[]
        | undefined;
      groupIds?.push(id);
    });
    return id;
  }

  /**
   * Copies elements from ExcalidrawAutomate to the clipboard as a valid Excalidraw JSON string.
   * @param {string} [templatePath] - Optional template path to include in the clipboard data.
   */
  async toClipboard(templatePath?: string) {
    const template = templatePath
      ? await getTemplate(
          this.plugin,
          templatePath,
          false,
          new EmbeddedFilesLoader(this.plugin),
          0,
        )
      : null;
    let elements = template ? template.elements : [];
    elements = elements.concat(this.getElements());

    const files: Record<
      FileId,
      { mimeType: MimeType; id: FileId; dataURL: DataURL; created: number }
    > = {
      ...(template?.files ?? {}),
    };

    Object.keys(this.imagesDict).forEach((key: FileId) => {
      const item = this.imagesDict[key];
      if (!item?.dataURL || !item?.mimeType) {
        return;
      }
      files[key] = {
        mimeType: item.mimeType,
        id: key,
        dataURL: item.dataURL,
        created: item.created ?? Date.now(),
      };
    });

    void navigator.clipboard.writeText(
      JSON.stringify({
        type: "excalidraw/clipboard",
        elements,
        files,
      }),
    );
  }

  /**
   * Extracts the Excalidraw Scene from an Excalidraw File.
   * @param {TFile} file - The Excalidraw file to extract the scene from.
   * @returns {Promise<{elements: ExcalidrawElement[]; appState: Partial<AppState>;}>} Promise resolving to the Excalidraw scene.
   */
  async getSceneFromFile(
    file: TFile,
  ): Promise<{ elements: ExcalidrawElement[]; appState: Partial<AppState> }> {
    if (!file) {
      errorMessage("file not found", "getScene()");
      return null;
    }
    if (!this.isExcalidrawFile(file)) {
      errorMessage("file is not an Excalidraw file", "getScene()");
      return null;
    }
    const template = await getTemplate(
      this.plugin,
      file.path,
      false,
      new EmbeddedFilesLoader(this.plugin),
      0,
    );
    return {
      elements: template.elements,
      appState: template.appState,
    };
  }

  /**
   * Gets all elements from ExcalidrawAutomate elementsDict.
   * @returns {Mutable<ExcalidrawElement>[]} Array of elements from elementsDict.
   */
  getElements(): MutableElementMapEntry[] {
    const elements = [];
    const elementIds = Object.keys(this.elementsDict);
    for (let i = 0; i < elementIds.length; i++) {
      elements.push(this.elementsDict[elementIds[i]]);
    }
    return elements;
  }

  /**
   * Gets a single element from ExcalidrawAutomate elementsDict.
   * @param {string} id - The element ID to retrieve.
   * @returns {Mutable<ExcalidrawElement>} The element with the specified ID.
   */
  getElement(id: string): MutableElementMapEntry {
    return this.elementsDict[id];
  }

  /**
   * Convert a copied workbench line to a free-draw stroke, sampling rounded curves
   * within tolerance (default 0.5 scene units). Retains its ID/frame/groups/metadata.
   * Custom pen options are ignored by excalidraw.com. Returns warnings and point count;
   * does not publish/save. Throws before mutation for unsupported relationships or budgets.
   */
  public convertLineToFreedraw(id: string, options: StrokeConversionOptions = {}): StrokeConversionResult {
    return convertWorkbenchStroke(this, id, "freedraw", options);
  }

  /**
   * Fit a copied workbench free-draw centerline to an editable polyline, retaining ID.
   * Default error tolerance is 0.5 scene units. Pressure/custom pen behavior is lost;
   * nominal width is approximated unless strokeWidth is supplied. Does not publish/save.
   * Throws without mutation on invalid input or exceeded geometry/work budgets.
   */
  public convertFreedrawToLine(id: string, options: StrokeConversionOptions = {}): StrokeConversionResult {
    return convertWorkbenchStroke(this, id, "line", options);
  }

  /**
   * Join 2–100 compatible open workbench lines through nearby endpoints (default gap 1).
   * Samples rounded segments, handles reversed/rotated paths and keeps sharp junctions.
   * Retains the first ID; stages the other IDs as deleted. Rejects disconnected sets,
   * incompatible styles/metadata and labels/arrowheads without any mutation. Publish/save explicitly.
   */
  public concatenateLines(ids: string[], options: ConcatenateLinesOptions = {}): ConcatenateLinesResult {
    return concatenateWorkbenchLines(this, ids, options);
  }

  /**
   * Returns an object describing the bound text element.
   *
   * IMPORTANT: The returned object contains EITHER `eaElement` OR `sceneElement`, never both.
   *
   * If a text element is provided:
   *  - returns { eaElement } if the element is in ea.elementsDict
   *  - else (if searchInView is true) returns { sceneElement } if found in the targetView scene
   * If a container element is provided, searches for the bound text element:
   *  - returns { eaElement } if found in ea.elementsDict
   *  - else (if searchInView is true) returns { sceneElement } if found in the targetView scene
   * If not found, returns {}.
   * Does not add the text element to elementsDict.
   *
   * Recommended usage pattern for editing:
   * const boundText = ea.getBoundTextElement(container, true);
   * let textEl = boundText.eaElement;
   * if (!textEl && boundText.sceneElement) {
   *   ea.copyViewElementsToEAforEditing([boundText.sceneElement]);
   *   textEl = ea.getElement(boundText.sceneElement.id);
   * }
   * if (textEl) { ... safely modify textEl ... }
   * @param element: ExcalidrawElement | ExcalidrawElement[] - The selected container with text (an array of 2 elements) to check.
   * @param searchInView - If true, searches in the targetView elements if not found in elementsDict.
   * @returns Object containing either eaElement or sceneElement or empty if not found.
   */
  getBoundTextElement(
    element: ExcalidrawElement | ExcalidrawElement[],
    searchInView: boolean = false,
  ): {
    eaElement?: Mutable<ExcalidrawTextElement>;
    sceneElement?: ExcalidrawTextElement;
  } {
    if (!element) {
      return {};
    }
    if (Array.isArray(element) && element.length === 2) {
      element = element[0];
    } else if (Array.isArray(element)) {
      return {};
    }
    if (element.type === "text") {
      if (element.id in this.elementsDict) {
        return { eaElement: element };
      }

      if (searchInView && this.targetView && this.targetView._loaded) {
        const viewElements = this.getViewElements();
        const ve = viewElements.find((e) => e.id === element.id);
        if (ve) {
          return {
            sceneElement: ve as ExcalidrawTextElement,
          };
        }
      }
      return {};
    }
    const boundElement = element.boundElements?.find(
      (be) => be.type === "text",
    );
    if (!boundElement) {
      return {};
    }

    const textElement = this.elementsDict[
      boundElement.id
    ] as Mutable<ExcalidrawTextElement>;
    if (textElement) {
      return { eaElement: textElement };
    }

    if (searchInView && this.targetView && this.targetView._loaded) {
      const viewElements = this.getViewElements();
      const ve = viewElements.find((e) => e.id === boundElement.id);
      if (ve) {
        return {
          sceneElement: ve as ExcalidrawTextElement,
        };
      }
    }

    return {};
  }

  /**
   * Creates a new Excalidraw drawing file from current EA state and optional template.
   * @param params - Optional creation parameters.
   * @param {string} [params.plaintext] - Text to insert above the `# Text Elements` section.
   * @returns {Promise<string>} Promise resolving to the path of the created drawing.
   */
  async create(params?: {
    filename?: string;
    foldername?: string;
    /** Exact new vault path/format, fail on collision, bypass interactive defaults. */
    exactPath?: string;
    /** Internal synchronous lifecycle guard for unattended creation. */
    validateBeforeCreate?: () => void;
    templatePath?: string;
    onNewPane?: boolean;
    silent?: boolean;
    frontmatterKeys?: {
      [key: string]: string | number | boolean | undefined;
      "excalidraw-plugin"?: "raw" | "parsed";
      "excalidraw-link-prefix"?: string;
      "excalidraw-link-brackets"?: boolean;
      "excalidraw-url-prefix"?: string;
      "excalidraw-export-transparent"?: boolean;
      "excalidraw-export-dark"?: boolean;
      "excalidraw-export-padding"?: number;
      "excalidraw-export-pngscale"?: number;
      "excalidraw-export-embed-scene"?: boolean;
      "excalidraw-default-mode"?: "view" | "zen";
      "excalidraw-onload-script"?: string;
      "excalidraw-linkbutton-opacity"?: number;
      "excalidraw-autoexport"?: boolean;
      "excalidraw-mask"?: boolean;
      "excalidraw-open-md"?: boolean;
      "excalidraw-export-internal-links"?: boolean;
      cssclasses?: string;
    };
    plaintext?: string; //text to insert above the `# Text Elements` section
  }): Promise<string> {
    const template = params?.templatePath
      ? await getTemplate(
          this.plugin,
          params.templatePath,
          !params.exactPath,
          new EmbeddedFilesLoader(this.plugin),
          0,
        )
      : null;
    const templateEmbeddedMetadata = params?.exactPath && params.templatePath
      ? (await this.plugin.app.vault.read(this.plugin.app.vault.getFileByPath(params.templatePath)))
        .replaceAll("\r\n", "\n").match(/^##? Embedded Files\s*\n([\s\S]*?)(?=^%%|^##? Drawing\b)/m)?.[1] ?? ""
      : "";
    if (template?.plaintext) {
      if (params.plaintext) {
        params.plaintext = `${params.plaintext}\n\n${template.plaintext}`;
      } else {
        params.plaintext = template.plaintext;
      }
    }
    let elements = template ? template.elements : [];
    elements = elements.concat(this.getElements());
    if (params?.exactPath && new Set(elements.map(element => element.id)).size !== elements.length) throw new Error("Exact drawing creation requires unique element IDs");
    let frontmatter: string;
    if (params?.frontmatterKeys) {
      const keys = Object.keys(params.frontmatterKeys);
      if (!keys.includes("excalidraw-plugin")) {
        params.frontmatterKeys["excalidraw-plugin"] = "parsed";
      }
      frontmatter = "---\n\n";
      for (const key of Object.keys(params.frontmatterKeys)) {
        frontmatter += `${key}: ${
          params.frontmatterKeys[key] === ""
            ? '""'
            : params.frontmatterKeys[key]
        }\n`;
      }
      frontmatter += "\n---\n";
    } else {
      frontmatter = template?.frontmatter ? template.frontmatter : FRONTMATTER;
    }

    frontmatter += params.plaintext
      ? params.plaintext.endsWith("\n\n")
        ? params.plaintext
        : params.plaintext.endsWith("\n")
          ? `${params.plaintext}\n`
          : `${params.plaintext}\n\n`
      : "";
    if (template?.frontmatter && params?.frontmatterKeys) {
      //the frontmatter tags supplyed to create take priority
      frontmatter = mergeMarkdownFiles(template.frontmatter, frontmatter);
    }

    const templateAppstate = Object.fromEntries(
      Object.entries(template?.appState ?? {}).filter(
        ([, value]) => value !== undefined,
      ),
    ) as Partial<AppState> & {
      currentItemLinearStrokeSharpness?: boolean;
      currentItemStrokeSharpness?: boolean;
    };
    const scene = {
      type: "excalidraw",
      version: 2,
      source: `${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/${PLUGIN_VERSION}`,
      elements,
      appState: {
        ...templateAppstate,
        theme: (templateAppstate.theme ?? this.canvas.theme),
        viewBackgroundColor:
          templateAppstate.viewBackgroundColor ??
          this.canvas.viewBackgroundColor,
        currentItemStrokeColor:
          templateAppstate.currentItemStrokeColor ?? this.style.strokeColor,
        currentItemBackgroundColor:
          templateAppstate.currentItemBackgroundColor ??
          this.style.backgroundColor,
        currentItemFillStyle:
          templateAppstate.currentItemFillStyle ?? this.style.fillStyle,
        ...getAppStateStrokeWidthEntry(
          templateAppstate.currentItemStrokeWidthKey,
          templateAppstate.currentItemStrokeWidth ?? this.style.strokeWidth,
        ),
        currentItemStrokeStyle:
          templateAppstate.currentItemStrokeStyle ?? this.style.strokeStyle,
        currentItemRoughness:
          templateAppstate.currentItemRoughness ?? this.style.roughness,
        currentItemOpacity:
          templateAppstate.currentItemOpacity ?? this.style.opacity,
        currentItemFontFamily:
          templateAppstate.currentItemFontFamily ?? this.style.fontFamily,
        currentItemFontSize:
          templateAppstate.currentItemFontSize ?? this.style.fontSize,
        currentItemTextAlign:
          templateAppstate.currentItemTextAlign ?? this.style.textAlign,
        currentItemStartArrowhead:
          templateAppstate.currentItemStartArrowhead ??
          this.style.startArrowHead,
        currentItemEndArrowhead:
          templateAppstate.currentItemEndArrowhead ?? this.style.endArrowHead,
        currentItemRoundness:
          (templateAppstate.currentItemLinearStrokeSharpness ??
          templateAppstate.currentItemStrokeSharpness ??
          templateAppstate.currentItemRoundness ??
          this.style.roundness)
            ? "round"
            : "sharp",
        gridSize: templateAppstate.gridSize ?? this.canvas.gridSize,
        colorPalette: templateAppstate.colorPalette ?? this.colorPalette,
      },
      files: template?.files ?? {},
    };

    const generateMD = (): string => {
      const metadataElements = params?.exactPath ? elements : this.getElements();
      const textElements = metadataElements.filter(
        (el) => el.type === "text",
      );
      let outString = `# Excalidraw Data\n\n## Text Elements\n`;
      textElements.forEach((te) => {
        outString += `${te.rawText ?? te.originalText ?? te.text} ^${te.id}\n\n`;
      });

      const elementsWithLinks = metadataElements.filter(
        (el) => el.type !== "text" && el.link,
      );
      elementsWithLinks.forEach((el) => {
        outString += `${el.link} ^${el.id}\n\n`;
      });

      outString +=
        Object.keys(this.imagesDict).length > 0 || templateEmbeddedMetadata
          ? `\n## Embedded Files\n`
          : "\n";
      outString += templateEmbeddedMetadata;

      const embeddedFile = (
        key: FileId,
        path: string,
        colorMap?: ColorMap,
      ): string => {
        return `${key}: [[${path}]]${colorMap ? ` ${JSON.stringify(colorMap)}` : ""}\n\n`;
      };

      Object.keys(this.imagesDict).forEach((key: FileId) => {
        const item = this.imagesDict[key];
        if (item.latex) {
          outString += `${key}: $$${item.latex.trim()}$$\n\n`;
        } else if (item.file) {
          if (item.file instanceof TFile) {
            outString += embeddedFile(key, item.file.path, item.colorMap);
          } else {
            outString += embeddedFile(key, item.file, item.colorMap);
          }
        } else {
          const hyperlinkSplit = item.hyperlink.split("#");
          const file = this.plugin.app.vault.getAbstractFileByPath(
            hyperlinkSplit[0],
          );
          if (file && file instanceof TFile) {
            const hasFileRef = hyperlinkSplit.length === 2;
            outString += hasFileRef
              ? embeddedFile(
                  key,
                  `${file.path}#${hyperlinkSplit[1]}`,
                  item.colorMap,
                )
              : embeddedFile(key, file.path, item.colorMap);
          } else {
            outString += `${key}: ${item.hyperlink}\n\n`;
          }
        }
      });
      return `${outString}%%\n`;
    };

    const filename = params?.filename
      ? params.filename +
        (params.filename.endsWith(".md") ? "" : ".excalidraw.md")
      : getDrawingFilename(this.plugin.settings);
    const foldername = params?.foldername
      ? params.foldername
      : this.plugin.settings.folder;
    const initData = (params?.exactPath ? params.exactPath.endsWith(".excalidraw") : this.plugin.settings.compatibilityMode)
      ? JSON.stringify(scene, null, "\t")
      : frontmatter +
        generateMD() +
        getMarkdownDrawingSection(
          JSON.stringify(scene, null, "\t"),
          this.plugin.settings.compress,
        );

    if (params?.exactPath) {
      return (await this.plugin.createDrawing(filename, foldername, initData, {
        exactPath: params.exactPath, validateBeforeCreate: params.validateBeforeCreate,
      })).path;
    }

    if (params.silent) {
      return (await this.plugin.createDrawing(filename, foldername, initData))
        .path;
    }
    return this.plugin.createAndOpenDrawing(
      filename,
      (params?.onNewPane ? params.onNewPane : false)
        ? "new-pane"
        : "active-pane",
      foldername,
      initData,
    );
  }

  /**
   * Returns the dimensions of a standard page size in pixels.
   *
   * @param {PageSize} pageSize - The standard page size. Possible values are "A0", "A1", "A2", "A3", "A4", "A5", "Letter", "Legal", "Tabloid".
   * @param {PageOrientation} orientation - The orientation of the page. Possible values are "portrait" and "landscape".
   * @returns {PageDimensions} - An object containing the width and height of the page in pixels.
   *
   * @typedef {Object} PageDimensions
   * @property {number} width - The width of the page in pixels.
   * @property {number} height - The height of the page in pixels.
   *
   * @example
   * const dimensions = getPageDimensions("A4", "portrait");
   * console.log(dimensions); // { width: 794.56, height: 1122.56 }
   */
  getPagePDFDimensions(
    pageSize: PageSize,
    orientation: PageOrientation,
  ): PageDimensions {
    return getPageDimensions(pageSize, orientation);
  }

  /**
   * Creates a PDF from the provided SVG elements with specified scaling and page properties.
   *
   * @param {Object} params - The parameters for creating the PDF.
   * @param {SVGSVGElement[]} params.SVG - An array of SVG elements to be included in the PDF.
   * @param {PDFExportScale} [params.scale={ fitToPage: 1, zoom: 1 }] - The scaling options for the SVG elements.
   * @param {PDFPageProperties} [params.pageProps] - The properties for the PDF pages.
   * @returns {Promise<ArrayBuffer>} - A promise that resolves to an ArrayBuffer containing the PDF data.
   *
   * @example
   * const pdfData = await createToPDF({
   *   SVG: [svgElement1, svgElement2],
   *   scale: { fitToPage: 1 },
   *   pageProps: {
   *     dimensions: { width: 794.56, height: 1122.56 },
   *     backgroundColor: "#ffffff",
   *     margin: { left: 20, right: 20, top: 20, bottom: 20 },
   *     alignment: "center",
   *   }
   *   filename: "example.pdf",
   * });
   */
  async createPDF({
    SVG,
    scale = { fitToPage: 1, zoom: 1 },
    pageProps,
    filename,
  }: {
    SVG: SVGSVGElement[];
    scale?: PDFExportScale;
    pageProps?: PDFPageProperties;
    filename: string;
  }): Promise<void> {
    if (!pageProps) {
      pageProps = {
        alignment: this.plugin.settings.pdfSettings.alignment,
        margin: getMarginValue(this.plugin.settings.pdfSettings.margin),
      };
    }

    if (!pageProps.dimensions) {
      pageProps.dimensions = getPageDimensions(
        this.plugin.settings.pdfSettings.pageSize,
        this.plugin.settings.pdfSettings.pageOrientation,
      );
    }
    if (!pageProps.backgroundColor) {
      pageProps.backgroundColor = "#ffffff";
    }

    await exportToPDF({ SVG, scale, pageProps, filename });
  }

  private prepareViewImageExport(
    options: ViewImageExportOptions,
  ): {
    scene: ExcalidrawViewScene;
    exportSettings: ExportSettings;
    padding: number;
    sourceFile: TFile;
    ownerDocument: Document;
    exportArea?: SceneArea;
    exportBounds?: ReturnType<typeof getCommonBoundingBox>;
  } | null {
    if (!this.targetView || !this.targetView.file || !this.targetView._loaded) {
      log("No view loaded");
      return null;
    }
    const view = this.targetView;
    const scene = this.targetView.getScene(options.selectedOnly ?? false);
    let elements: readonly ExcalidrawElement[] = scene.elements;
    let files = scene.files;
    let exportArea: SceneArea | undefined;
    let exportBounds: ReturnType<typeof getCommonBoundingBox> | undefined;

    if (options.elementsOverride) {
      elements = options.elementsOverride;
    }
    elements = elements.filter(
      (el): el is NonDeletedExcalidrawElement => !el.isDeleted,
    );

    if (options.exportArea) {
      exportArea = normalizeSceneArea(
        options.exportArea,
        options.exportArea.margin,
      );
      elements = selectElementsIntersectionArea(elements, exportArea, {
        includeMarkerFrames: options.exportArea.includeMarkerFrames,
        includeBoundElements:
          options.exportArea.includeBoundElements ?? true,
      });
      const referencedFileIds = new Set(
        elements
          .filter(
            (element): element is ExcalidrawImageElement =>
              element.type === "image" && Boolean(element.fileId),
          )
          .map((element) => element.fileId),
      );
      files = Object.fromEntries(
        Object.entries(scene.files).filter(([fileId]) =>
          referencedFileIds.has(fileId as FileId),
        ),
      );
      elements = [...elements, createExportAreaAnchor(exportArea)];
      exportBounds = getCommonBoundingBox(elements);
    }

    if (!view.getViewExportIncludeInternalLinks()) {
      elements = sceneRemoveInternalLinks({ elements });
    }

    const theme = view.getViewExportTheme(options.theme) as "dark" | "light";
    return {
      scene: {
        ...scene,
        elements,
        files,
        appState: {
          ...scene.appState,
          theme,
          exportEmbedScene: view.getViewExportEmbedScene(options.embedScene),
        },
      },
      exportSettings: {
        withBackground: view.getViewExportWithBackground(
          options.withBackground ?? true,
        ),
        withTheme: true,
        isMask: isMaskFile(this.plugin, view.file),
        frameRendering:
          options.frameRendering ??
          ({ enabled: true, name: true, outline: true, clip: true } as const),
      },
      padding: view.getViewExportPadding(options.padding),
      sourceFile: view.file,
      ownerDocument: view.ownerDocument,
      exportArea,
      exportBounds,
    };
  }

  /**
   * Creates an SVG representation of the current view.
   *
   * @param options - View export options. `elementsOverride`, when supplied, is
   * a complete replacement rather than a patch. `exportArea` filters that
   * candidate set and anchors the result to an exact scene rectangle.
   * @returns A promise resolving to the exported SVG, or `undefined` when no
   * loaded target view is available.
   */
  async createViewSVG(
    options: ViewSVGExportOptions = {},
  ): Promise<SVGSVGElement> {
    const prepared = this.prepareViewImageExport(options);
    if (!prepared) return;
    prepared.exportSettings.skipInliningFonts =
      options.skipInliningFonts ?? false;
    const svg = await getSVG(
      prepared.scene,
      prepared.exportSettings,
      prepared.padding,
      prepared.sourceFile,
    );
    if (svg && prepared.exportArea && prepared.exportBounds) {
      const originalViewBox = svg.viewBox.baseVal;
      const exportScale = originalViewBox.width
        ? Number(svg.getAttribute("width")) / originalViewBox.width
        : 1;
      const width = prepared.exportArea.width + prepared.padding * 2;
      const height = prepared.exportArea.height + prepared.padding * 2;
      svg.setAttribute(
        "viewBox",
        `${prepared.exportArea.x - prepared.exportBounds.minX} ${prepared.exportArea.y - prepared.exportBounds.minY} ${width} ${height}`,
      );
      svg.setAttribute("width", `${width * exportScale}`);
      svg.setAttribute("height", `${height * exportScale}`);
    }
    return svg;
  }

  /**
   * Creates a PNG representation of the current view without using or mutating
   * the EA workbench.
   *
   * @param options - View export options. `elementsOverride`, when supplied, is
   * a complete replacement rather than a patch. `exportArea` filters that
   * candidate set and anchors the result to an exact scene rectangle.
   * @returns A promise resolving to a PNG blob, or `undefined` when no loaded
   * target view is available.
   */
  async createViewPNG(options: ViewPNGExportOptions = {}): Promise<Blob> {
    const prepared = this.prepareViewImageExport(options);
    if (!prepared) return;
    const png = await getPNG(
      prepared.scene,
      prepared.exportSettings,
      prepared.padding,
      options.scale ?? 1,
    );
    if (!png || !prepared.exportArea || !prepared.exportBounds) return png;
    const scale = options.scale ?? 1;
    return await cropPNGBlob(png, {
      x: (prepared.exportArea.x - prepared.exportBounds.minX) * scale,
      y: (prepared.exportArea.y - prepared.exportBounds.minY) * scale,
      width: (prepared.exportArea.width + prepared.padding * 2) * scale,
      height: (prepared.exportArea.height + prepared.padding * 2) * scale,
    });
  }

  /**
   * Render a saved drawing as referenced by Markdown, including its effective display dimensions.
   * Accepts a wiki embed, a Markdown image, or bare link text. Returns a Markdown target
   * when the embed selects the note side, or null when it does not resolve to a drawing
   * or cannot be rendered. PNG density is independent of the returned display dimensions.
   * A supplied asset resolver replaces native scene image loading for this call. Native
   * drawing text and transclusions still use their normal rendering rules.
   */
  async renderMarkdownDrawingEmbed(
    linkText: string,
    options: DrawingEmbedExportOptions,
  ): Promise<DrawingEmbedExportResult | null> {
    return renderMarkdownDrawingEmbed(this.plugin, linkText, options,
      options.document ?? this.targetView?.ownerDocument ?? document);
  }

  /**
   * Creates an SVG image from the ExcalidrawAutomate elements and the template provided.
   * @param {string} [templatePath] - The template path to use for the SVG.
   * @param {boolean} [embedFont=false] - Whether to embed the font in the SVG.
   * @param {ExportSettings} [exportSettings] - Export settings for the SVG.
   * @param {EmbeddedFilesLoader} [loader] - Embedded files loader for the SVG.
   * @param {string} [theme] - The theme to use for the SVG.
   * @param {number} [padding] - The padding to use for the SVG.
   * @returns {Promise<SVGSVGElement>} Promise resolving to the created SVG element.
   */
  async createSVG(
    templatePath?: string,
    embedFont: boolean = false,
    exportSettings?: ExportSettings,
    loader?: EmbeddedFilesLoader,
    theme?: string,
    padding?: number,
    convertMarkdownLinksToObsidianURLs: boolean = false,
    includeInternalLinks: boolean = true,
  ): Promise<SVGSVGElement> {
    if (!theme) {
      theme = this.plugin.settings.previewMatchObsidianTheme
        ? isObsidianThemeDark()
          ? "dark"
          : "light"
        : !this.plugin.settings.exportWithTheme
          ? "light"
          : undefined;
    }
    if (!exportSettings) {
      exportSettings = {
        withBackground: this.plugin.settings.exportWithBackground,
        withTheme: true,
        isMask: false,
        skipInliningFonts: !embedFont,
      };
    }
    if (!loader) {
      loader = new EmbeddedFilesLoader(
        this.plugin,
        theme ? theme === "dark" : undefined,
      );
    }

    return await createSVG(
      templatePath,
      embedFont,
      exportSettings,
      loader,
      theme,
      this.canvas.theme,
      this.canvas.viewBackgroundColor,
      this.getElements(),
      this.plugin,
      0,
      padding,
      this.imagesDict,
      convertMarkdownLinksToObsidianURLs,
      includeInternalLinks,
    );
  }

  /**
   * Creates a PNG image from the ExcalidrawAutomate elements and the template provided.
   * @param {string} [templatePath] - The template path to use for the PNG.
   * @param {number} [scale=1] - The scale factor for the PNG.
   * @param {ExportSettings} [exportSettings] - Export settings for the PNG.
   * @param {EmbeddedFilesLoader} [loader] - Embedded files loader for the PNG.
   * @param {string} [theme] - The theme to use for the PNG.
   * @param {number} [padding] - The padding to use for the PNG.
   * @returns {Promise<any>} Promise resolving to the created PNG image.
   */
  async createPNG(
    templatePath?: string,
    scale: number = 1,
    exportSettings?: ExportSettings,
    loader?: EmbeddedFilesLoader,
    theme?: string,
    padding?: number,
  ): Promise<Blob> {
    if (!theme) {
      theme = this.plugin.settings.previewMatchObsidianTheme
        ? isObsidianThemeDark()
          ? "dark"
          : "light"
        : !this.plugin.settings.exportWithTheme
          ? "light"
          : undefined;
    }
    if (theme && !exportSettings) {
      exportSettings = {
        withBackground: this.plugin.settings.exportWithBackground,
        withTheme: true,
        isMask: false,
      };
    }
    if (!loader) {
      loader = new EmbeddedFilesLoader(
        this.plugin,
        theme ? theme === "dark" : undefined,
      );
    }

    return await createPNG(
      templatePath,
      scale,
      exportSettings,
      loader,
      theme,
      this.canvas.theme,
      this.canvas.viewBackgroundColor,
      this.getElements(),
      this.plugin,
      0,
      padding,
      this.imagesDict,
    );
  }

  /**
   * Wrapper for createPNG() that returns a base64 encoded string designed to support LLM workflows.
   * @param {string} [templatePath] - The template path to use for the PNG.
   * @param {number} [scale=1] - The scale factor for the PNG.
   * @param {ExportSettings} [exportSettings] - Export settings for the PNG.
   * @param {EmbeddedFilesLoader} [loader] - Embedded files loader for the PNG.
   * @param {string} [theme] - The theme to use for the PNG.
   * @param {number} [padding] - The padding to use for the PNG.
   * @returns {Promise<string>} Promise resolving to the base64 encoded PNG string.
   */
  async createPNGBase64(
    templatePath?: string,
    scale: number = 1,
    exportSettings?: ExportSettings,
    loader?: EmbeddedFilesLoader,
    theme?: string,
    padding?: number,
  ): Promise<string> {
    const png = await this.createPNG(
      templatePath,
      scale,
      exportSettings,
      loader,
      theme,
      padding,
    );
    return `data:image/png;base64,${await blobToBase64(png)}`;
  }

  /**
   * Wraps text to a specified line length.
   * @param {string} text - The text to wrap.
   * @param {number} lineLen - The maximum line length.
   * @returns {string} The wrapped text.
   */
  wrapText(text: string, lineLen: number): string {
    return wrapTextAtCharLength(text, lineLen, this.plugin.settings.forceWrap);
  }

  /** ROUNDNESS as defined in the Excalidraw packages/common/src/constants.ts
   * Radius represented as 25% of element's largest side (width/height).
   * Used for LEGACY and PROPORTIONAL_RADIUS algorithms, or when the element is
   * below the cutoff size.
   * export const DEFAULT_PROPORTIONAL_RADIUS = 0.25;
   *
   * Fixed radius for the ADAPTIVE_RADIUS algorithm. In pixels.
   * export const DEFAULT_ADAPTIVE_RADIUS = 32;
   *
   * roundness type (algorithm)
   * export const ROUNDNESS = {
   *   Used for legacy rounding (rectangles), which currently works the same
   *   as PROPORTIONAL_RADIUS, but we need to differentiate for UI purposes and
   *   forwards-compat.
   *   LEGACY: 1,
   *
   *   Used for linear elements & diamonds
   *   PROPORTIONAL_RADIUS: 2,
   *
   *   Current default algorithm for rectangles, using fixed pixel radius.
   *   It's working similarly to a regular border-radius, but attemps to make
   *   radius visually similar across differnt element sizes, especially
   *   very large and very small elements.
   *
   *   NOTE right now we don't allow configuration and use a constant radius
   *   (see DEFAULT_ADAPTIVE_RADIUS constant)
   *   ADAPTIVE_RADIUS: 3,
   * } as const;
   */

  /**
   * Utility function. Returns an element object using style settings and provided parameters.
   * @param {string} id - The element ID.
   * @param {string} eltype - The element type.
   * @param {number} x - The x-coordinate of the element.
   * @param {number} y - The y-coordinate of the element.
   * @param {number} w - The width of the element.
   * @param {number} h - The height of the element.
   * @param {string | null} [link=null] - The link associated with the element.
   * @param {[number, number]} [scale] - The scale of the element.
   * @returns {Object} The element object.
   */
  private boxedElement(
    id: string,
    eltype: string,
    x: number,
    y: number,
    w: number,
    h: number,
    link: string | null = null,
    scale?: [number, number],
  ) {
    return {
      id,
      type: eltype,
      x,
      y,
      width: w,
      height: h,
      angle: this.style.angle,
      strokeColor: this.style.strokeColor,
      backgroundColor: this.style.backgroundColor,
      fillStyle: this.style.fillStyle,
      strokeWidth: this.style.strokeWidth,
      strokeStyle: this.style.strokeStyle,
      roughness: this.style.roughness,
      opacity: this.style.opacity,
      roundness: this.style.strokeSharpness
        ? this.style.strokeSharpness === "round"
          ? { type: ROUNDNESS.ADAPTIVE_RADIUS }
          : null
        : this.style.roundness,
      seed: Math.floor(Math.random() * 100000),
      version: 1,
      versionNonce: Math.floor(Math.random() * 1000000000),
      updated: Date.now(),
      isDeleted: false,
      groupIds: [] as string[],
      boundElements: [] as { id: string; type: "arrow" | "text" }[],
      link,
      locked: false,
      frameId: null as string | null,
      hasTextLink: !!(eltype === "text" && link),
      created: Date.now(),
      ...(scale ? { scale } : {}),
    } as unknown as Mutable<ExcalidrawElement>;
  }

  /**
   * Use addEmbeddable() instead, unless you specifically need to pass HTML content and create a custom iframe.
   * Retained for backward compatibility.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the iframe.
   * @param {number} height - The height of the iframe.
   * @param {string} [url] - The URL of the iframe.
   * @param {TFile} [file] - The file associated with the iframe.
   * @param {string} [html] - The HTML content for the iframe.
   * @returns {string} The ID of the added iframe element.
   */
  addIFrame(
    topX: number,
    topY: number,
    width: number,
    height: number,
    url?: string,
    file?: TFile,
    html?: string,
  ): string {
    if (html) {
      const id = nanoid();
      this.elementsDict[id] = this.boxedElement(
        id,
        "iframe",
        topX,
        topY,
        width,
        height,
        null,
        [1, 1],
      );
      this.elementsDict[id].customData = {
        generationData: { status: "done", html },
      };
      return id;
    }
    return this.addEmbeddable(topX, topY, width, height, url, file);
  }

  /**
   * Adds an embeddable element to the ExcalidrawAutomate instance.
   * In case of urls, if the width and or height is set to 0 ExcalidrawAutomate will attempt to determine the dimensions based on the aspect ratio of the content.
   * If both width and height are set to 0 the default size for youtube and vimeo embeddables (560x315) will be used. YouTube shorts will have a default size of 315x560.
   * If only the width or height is set to 0 the other dimension will be calculated based on the aspect ratio of the content.
   * If the calculated width is less than 560 or the calculated height is less than 315 the element will be scaled down proportionally, setting element.scale accordingly.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the embeddable element.
   * @param {number} height - The height of the embeddable element.
   * @param {string} [url] - The URL of the embeddable element. The URL may be a dataURL as well (however such elements are not supported by Excalidraw.com).
   * @param {TFile} [file] - The file associated with the embeddable element.
   * @param {EmbeddableMDCustomProps} [embeddableCustomData] - Custom properties for the embeddable element.
   * @returns {string} The ID of the added embeddable element.
   */
  public addEmbeddable(
    topX: number,
    topY: number,
    width: number,
    height: number,
    url?: string,
    file?: TFile,
    embeddableCustomData?: EmbeddableMDCustomProps,
  ): string {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "addEmbeddable()");
      return null;
    }

    if (!url && !file) {
      errorMessage(
        "Either the url or the file must be set. If both are provided the URL takes precedence",
        "addEmbeddable()",
      );
      return null;
    }

    let scale: [number, number] = [1, 1];

    if (url) {
      let { w, h } = getAspectRatio(url);
      if (h > w) {
        //swap width and height for portrait oriented content
        [w, h] = [h, w];
      }
      if (width === 0 && height === 0) {
        width = 560;
        height = 560 * (h / w);
      } else if (height === 0) {
        height = width * (h / w);
        if (width < 560) {
          scale = [width / 560, width / 560];
        }
      } else if (width === 0) {
        width = height * (w / h);
        if (height < 315) {
          scale = [height / 315, height / 315];
        }
      }
    }

    const id = nanoid();
    this.elementsDict[id] = this.boxedElement(
      id,
      "embeddable",
      topX,
      topY,
      width,
      height,
      url
        ? url
        : file
          ? `[[${this.plugin.app.metadataCache.fileToLinktext(
              file,
              this.targetView.file.path,
              false, //file.extension === "md", //changed this to false because embedable link navigation in ExcaliBrain
            )}]]`
          : "",
      scale,
    );
    this.elementsDict[id].customData = {
      mdProps:
        embeddableCustomData ?? this.plugin.settings.embeddableMarkdownDefaults,
    };
    return id;
  }

  /**
   * Add elements to frame.
   * @param {string} frameId - The ID of the frame element.
   * @param {string[]} elementIDs - Array of element IDs to add to the frame.
   */
  addElementsToFrame(frameId: string, elementIDs: string[]): void {
    if (!this.getElement(frameId)) {
      return;
    }
    elementIDs.forEach((elID) => {
      const el = this.getElement(elID);
      if (el) {
        el.frameId = frameId;
      }
    });
  }

  /**
   * Adds a frame element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the frame.
   * @param {number} height - The height of the frame.
   * @param {string} [name] - The display name of the frame.
   * @returns {string} The ID of the added frame element.
   */
  addFrame(
    topX: number,
    topY: number,
    width: number,
    height: number,
    name?: string,
  ): string {
    const id = this.addRect(topX, topY, width, height);
    const frame = this.getElement(id) as Mutable<ExcalidrawFrameElement>;
    frame.type = "frame";
    frame.backgroundColor = "transparent";
    frame.strokeColor = "#000";
    frame.strokeStyle = "solid";
    frame.strokeWidth = 2;
    frame.roughness = 0;
    frame.roundness = null;
    if (name) {
      frame.name = name;
    }
    return id;
  }

  /**
   * Adds a rectangle element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the rectangle.
   * @param {number} height - The height of the rectangle.
   * @param {string} [id] - The ID of the rectangle element.
   * @returns {string} The ID of the added rectangle element.
   */
  addRect(
    topX: number,
    topY: number,
    width: number,
    height: number,
    id?: string,
  ): string {
    if (!id) {
      id = nanoid();
    }
    this.elementsDict[id] = this.boxedElement(
      id,
      "rectangle",
      topX,
      topY,
      width,
      height,
    );
    return id;
  }

  /**
   * Adds a sticky note and its optional fitted label to the ExcalidrawAutomate
   * instance. Width and height default to Excalidraw's sticky-note size.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {string} text - The sticky-note text. An empty string creates an unlabeled note.
   * @param {Object} [formatting] - Sticky-note size and label formatting.
   * @param {number} [formatting.width] - The initial width of the note.
   * @param {number} [formatting.height] - The initial height of the note.
   * @param {number} [formatting.fontSize] - The label's maximum font size.
   * @param {number} [formatting.fontFamily] - The label font family.
   * @param {"left" | "center" | "right"} [formatting.textAlign] - The label's horizontal alignment.
   * @param {"top" | "middle" | "bottom"} [formatting.textVerticalAlign] - The label's vertical alignment.
   * @param {string} [id] - The ID of the sticky-note element.
   * @returns {string} The ID of the added sticky note.
   */
  addStickyNote(
    topX: number,
    topY: number,
    text: string,
    formatting?: {
      width?: number;
      height?: number;
      fontSize?: number;
      fontFamily?: number;
      textAlign?: "left" | "center" | "right";
      textVerticalAlign?: "top" | "middle" | "bottom";
    },
    id?: string,
  ): string {
    id = id ?? nanoid();
    const elements = convertToExcalidrawElements(
      [
        {
          ...this.boxedElement(
            id,
            "stickynote",
            topX,
            topY,
            formatting?.width ?? 0,
            formatting?.height ?? 0,
          ),
          type: "stickynote" as const,
          label: text
            ? {
                text,
                fontSize: formatting?.fontSize ?? this.style.fontSize,
                fontFamily: formatting?.fontFamily ?? this.style.fontFamily,
                textAlign:
                  formatting?.textAlign ?? this.style.textAlign,
                verticalAlign:
                  formatting?.textVerticalAlign ?? this.style.verticalAlign,
              }
            : undefined,
        },
      ],
      { regenerateIds: false },
    );
    for (const element of elements) {
      this.elementsDict[element.id] = element;
    }
    return id;
  }

  /**
   * Adds a diamond element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the diamond.
   * @param {number} height - The height of the diamond.
   * @param {string} [id] - The ID of the diamond element.
   * @returns {string} The ID of the added diamond element.
   */
  addDiamond(
    topX: number,
    topY: number,
    width: number,
    height: number,
    id?: string,
  ): string {
    if (!id) {
      id = nanoid();
    }
    this.elementsDict[id] = this.boxedElement(
      id,
      "diamond",
      topX,
      topY,
      width,
      height,
    );
    return id;
  }

  /**
   * Adds an ellipse element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the ellipse.
   * @param {number} height - The height of the ellipse.
   * @param {string} [id] - The ID of the ellipse element.
   * @returns {string} The ID of the added ellipse element.
   */
  addEllipse(
    topX: number,
    topY: number,
    width: number,
    height: number,
    id?: string,
  ): string {
    if (!id) {
      id = nanoid();
    }
    this.elementsDict[id] = this.boxedElement(
      id,
      "ellipse",
      topX,
      topY,
      width,
      height,
    );
    return id;
  }

  /**
   * Adds a blob element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {number} width - The width of the blob.
   * @param {number} height - The height of the blob.
   * @param {string} [id] - The ID of the blob element.
   * @returns {string} The ID of the added blob element.
   */
  addBlob(
    topX: number,
    topY: number,
    width: number,
    height: number,
    id?: string,
  ): string {
    const b = height * 0.5; //minor axis of the ellipsis
    const a = width * 0.5; //major axis of the ellipsis
    const sx = a / 9;
    const sy = b * 0.8;
    const step = 6;
    const p: [number, number][] = [];
    const pushPoint = (i: number, dir: number) => {
      const x = i + Math.random() * sx - sx / 2;
      p.push([
        x + Math.random() * sx - sx / 2 + ((i % 2) * sx) / 6 + topX,
        dir * Math.sqrt(b * b * (1 - (x * x) / (a * a))) +
          Math.random() * sy -
          sy / 2 +
          ((i % 2) * sy) / 6 +
          topY,
      ]);
    };
    let i: number;
    for (i = -a + sx / 2; i <= a - sx / 2; i += a / step) {
      pushPoint(i, 1);
    }
    for (i = a - sx / 2; i >= -a + sx / 2; i -= a / step) {
      pushPoint(i, -1);
    }
    p.push(p[0]);
    const scale = (p: [x: number, y: number][]): [x: number, y: number][] => {
      const box = getLineBox(p);
      const scaleX = width / box.w;
      const scaleY = height / box.h;
      let i;
      for (i = 0; i < p.length; i++) {
        let [x, y] = p[i];
        x = (x - box.x) * scaleX + box.x;
        y = (y - box.y) * scaleY + box.y;
        p[i] = [x, y];
      }
      return p;
    };
    id = this.addLine(scale(p), id);
    this.elementsDict[id] = repositionElementsToCursor(
      [this.getElement(id)],
      { x: topX, y: topY },
      false,
    )[0];
    return id;
  }

  /**
   * Refreshes the size of a text element to fit its contents.
   * @param {string} id - The ID of the text element.
   */
  public refreshTextElementSize(id: string) {
    const element = this.getElement(id);
    if (element.type !== "text") {
      return;
    }
    const { w, h } = _measureText(
      element.text,
      element.fontSize,
      element.fontFamily,
      getLineHeight(element.fontFamily),
    );
    element.width = w;
    element.height = h;
  }

  /**
   * Adds a text element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {string} text - The text content of the element.
   * @param {Object} [formatting] - Formatting options for the text element.
   * @param {boolean} [formatting.autoResize=true] - Whether to auto-resize the text element.
   * @param {number} [formatting.wrapAt] - The character length to wrap the text at.
   * @param {number} [formatting.width] - The width of the text element.
   * @param {number} [formatting.height] - The height of the text element.
   * @param {"left" | "center" | "right"} [formatting.textAlign] - The text alignment.
   * @param {boolean | "box" | "blob" | "ellipse" | "diamond"} [formatting.box] - Whether to add a box around the text.
   * @param {number} [formatting.boxPadding] - The padding inside the box.
   * @param {string} [formatting.boxStrokeColor] - The stroke color of the box.
   * @param {"top" | "middle" | "bottom"} [formatting.textVerticalAlign] - The vertical alignment of the text.
   * @param {string} [id] - The ID of the text element.
   * @returns {string} The ID of the added text element.
   */
  addText(
    topX: number,
    topY: number,
    text: string,
    formatting?: {
      autoResize?: boolean; //Default is true. Setting this to false will wrap the text in the text element without the need for the containser. If set to false, you must set a width value as well.
      wrapAt?: number; //wrapAt is ignored if autoResize is set to false (and width is provided)
      width?: number;
      height?: number;
      textAlign?: "left" | "center" | "right";
      box?: boolean | "box" | "blob" | "ellipse" | "diamond";
      boxPadding?: number;
      boxStrokeColor?: string;
      textVerticalAlign?: "top" | "middle" | "bottom";
    },
    id?: string,
  ): string {
    id = id ?? nanoid();
    const originalText = text;
    const fontFamily = this.resolveFontFamily(this.style.fontFamily);
    const autoresize =
      typeof formatting?.width === "undefined" || formatting?.box
        ? true
        : (formatting?.autoResize ?? true);
    text =
      formatting?.wrapAt && autoresize
        ? this.wrapText(text, formatting.wrapAt)
        : text;

    const { w, h } = _measureText(
      text,
      this.style.fontSize,
      fontFamily,
      getLineHeight(fontFamily),
    );
    const width = formatting?.width ? formatting.width : w;
    const height = formatting?.height ? formatting.height : h;

    let boxId: string = null;
    const strokeColor = this.style.strokeColor;
    this.setStyle({ strokeColor: formatting?.boxStrokeColor ?? strokeColor });
    const boxPadding = formatting?.boxPadding ?? 30;
    if (formatting?.box) {
      switch (formatting.box) {
        case "ellipse":
          boxId = this.addEllipse(
            topX - boxPadding,
            topY - boxPadding,
            width + 2 * boxPadding,
            height + 2 * boxPadding,
          );
          break;
        case "diamond":
          boxId = this.addDiamond(
            topX - boxPadding,
            topY - boxPadding,
            width + 2 * boxPadding,
            height + 2 * boxPadding,
          );
          break;
        case "blob":
          boxId = this.addBlob(
            topX - boxPadding,
            topY - boxPadding,
            width + 2 * boxPadding,
            height + 2 * boxPadding,
          );
          break;
        default:
          boxId = this.addRect(
            topX - boxPadding,
            topY - boxPadding,
            width + 2 * boxPadding,
            height + 2 * boxPadding,
          );
      }
    }
    this.setStyle({ strokeColor });
    const isContainerBound = boxId && formatting.box !== "blob";
    const newTextElement = {
      text,
      fontSize: this.style.fontSize,
      fontFamily,
      textAlign: formatting?.textAlign
        ? formatting.textAlign
        : (this.style.textAlign ?? "left"),
      verticalAlign: formatting?.textVerticalAlign ?? this.style.verticalAlign,
      ...this.boxedElement(id, "text", topX, topY, width, height),
      containerId: isContainerBound ? boxId : null,
      originalText: isContainerBound ? originalText : text,
      rawText: isContainerBound ? originalText : text,
      lineHeight: getLineHeight(
        this.style.fontFamily,
      ) as Mutable<ExcalidrawTextElement>["lineHeight"],
      autoResize: formatting?.box ? true : (formatting?.autoResize ?? true),
    } as unknown as Mutable<ExcalidrawTextElement>;
    this.elementsDict[id] = newTextElement;
    if (boxId && formatting?.box === "blob") {
      this.addToGroup([id, boxId]);
    }
    if (isContainerBound) {
      const box = this.elementsDict[boxId];
      if (!box.boundElements) {
        box.boundElements = [];
      }
      (box.boundElements as { type: "text" | "arrow"; id: string }[]).push({
        type: "text",
        id,
      });
    }
    const textElement = this.getElement(id) as Mutable<ExcalidrawTextElement>;
    const container =
      boxId && formatting.box !== "blob"
        ? (this.getElement(boxId) as Mutable<ExcalidrawTextContainer>)
        : undefined;
    const dimensions = refreshTextDimensions(
      textElement,
      container,
      arrayToMap(this.getElements()) as ElementsMap,
      originalText,
    );

    if (dimensions && !formatting?.width) {
      textElement.width = dimensions.width;
      textElement.height = dimensions.height;
      textElement.x = dimensions.x;
      textElement.y = dimensions.y;
      textElement.text = dimensions.text;
      if (container) {
        container.width = dimensions.width + 2 * boxPadding;
        container.height = dimensions.height + 2 * boxPadding;
      }
    }
    return boxId ?? id;
  }

  /**
   * Adds a line element to the ExcalidrawAutomate instance.
   * @param {[[x: number, y: number]]} points - Array of points defining the line.
   * @param {string} [id] - The ID of the line element.
   * @returns {string} The ID of the added line element.
   */
  addLine(points: [x: number, y: number][], id?: string): string {
    const box = getLineBox(points);
    id = id ?? nanoid();
    const lineElement = {
      points: normalizeLinePoints(points),
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: null,
      endArrowhead: null,
      ...this.boxedElement(
        id,
        "line",
        points[0][0],
        points[0][1],
        box.w,
        box.h,
      ),
    } as unknown as Mutable<ExcalidrawLinearElement>;
    this.elementsDict[id] = lineElement;
    return id;
  }

  /**
   * Adds an arrow element to the ExcalidrawAutomate instance.
   * @param {[x: number, y: number][]} points - Array of points defining the arrow.
   * @param {Object} [formatting] - Formatting options for the arrow element.
   * @param {"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null} [formatting.startArrowHead] - The start arrowhead type.
   * @param {"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null} [formatting.endArrowHead] - The end arrowhead type.
   * @param {string} [formatting.startObjectId] - The ID of the start object. When omitted, the arrow start is unbound.
   * @param {string} [formatting.endObjectId] - The ID of the end object. When omitted, the arrow end is unbound.
   * BindMode Determines whether the arrow remains outside the shape or is allowed to
   * go all the way inside the shape up to the exact fixed point.
   * @param {"inside" | "orbit"} [formatting.startBindMode] - The binding mode for the start object.
   * @param {"inside" | "orbit"} [formatting.endBindMode] - The binding mode for the end object.
   * FixedPoint represents the fixed point binding information in form of a vertical and
   * horizontal ratio (i.e. a percentage value in the 0.0-1.0 range). This ratio
   * gives the user selected fixed point by multiplying the bound element width
   * with fixedPoint[0] and the bound element height with fixedPoint[1] to get the
   * bound element-local point coordinate.
   * @param {[number, number]} [formatting.startFixedPoint] - The fixed point for the start object.
   * @param {[number, number]} [formatting.endFixedPoint] - The fixed point for the end object.
   * @param {string} [id] - The ID of the arrow element.
   * @returns {string} The ID of the added arrow element.
   */
  addArrow(
    points: [x: number, y: number][],
    formatting?: {
      startArrowHead?:
        | "arrow"
        | "bar"
        | "circle"
        | "circle_outline"
        | "triangle"
        | "triangle_outline"
        | "diamond"
        | "diamond_outline"
        | null;
      endArrowHead?:
        | "arrow"
        | "bar"
        | "circle"
        | "circle_outline"
        | "triangle"
        | "triangle_outline"
        | "diamond"
        | "diamond_outline"
        | null;
      startObjectId?: string;
      endObjectId?: string;
      startBindMode?: "inside" | "orbit";
      endBindMode?: "inside" | "orbit";
      startFixedPoint?: [number, number];
      endFixedPoint?: [number, number];
      elbowed?: boolean;
    },
    id?: string,
  ): string {
    const box = getLineBox(points);
    const elbowed = formatting?.elbowed ?? false;
    const startObjectId = formatting?.startObjectId;
    const endObjectId = formatting?.endObjectId;
    const startBinding: FixedPointBinding | null = startObjectId
      ? {
          elementId: startObjectId,
          mode: normalizeBindMode(formatting?.startBindMode),
          fixedPoint: normalizeFixedPoint(formatting?.startFixedPoint),
        }
      : null;
    const endBinding: FixedPointBinding | null = endObjectId
      ? {
          elementId: endObjectId,
          mode: normalizeBindMode(formatting?.endBindMode),
          fixedPoint: normalizeFixedPoint(formatting?.endFixedPoint),
        }
      : null;
    const startElement = startBinding
      ? (this.getElement(
          startBinding.elementId,
        ) as Mutable<ExcalidrawBindableElement>)
      : null;
    const endElement = endBinding
      ? (this.getElement(
          endBinding.elementId,
        ) as Mutable<ExcalidrawBindableElement>)
      : null;
    id = id ?? nanoid();
    const arrowElement = {
      points: normalizeLinePoints(points),
      elbowed,
      lastCommittedPoint: null,
      startBinding,
      endBinding,
      //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/388
      startArrowhead:
        typeof formatting?.startArrowHead !== "undefined"
          ? formatting.startArrowHead
          : (this.style
              .startArrowHead as Mutable<ExcalidrawArrowElement>["startArrowhead"]),
      endArrowhead:
        typeof formatting?.endArrowHead !== "undefined"
          ? formatting.endArrowHead
          : (this.style
              .endArrowHead as Mutable<ExcalidrawArrowElement>["endArrowhead"]),
      ...this.boxedElement(
        id,
        "arrow",
        points[0][0],
        points[0][1],
        box.w,
        box.h,
      ),
    } as unknown as Mutable<ExcalidrawArrowElement>;
    this.elementsDict[id] = arrowElement;
    if (startElement) {
      if (!startElement.boundElements) {
        startElement.boundElements = [];
      }
      (
        startElement.boundElements as Mutable<
          ExcalidrawElement["boundElements"]
        >
      ).push({
        type: "arrow",
        id,
      });
    }
    if (endElement) {
      if (!endElement.boundElements) {
        endElement.boundElements = [];
      }
      (
        endElement.boundElements as Mutable<ExcalidrawElement["boundElements"]>
      ).push({
        type: "arrow",
        id,
      });
    }
    return id;
  }

  /**
   * Adds a mermaid diagram to ExcalidrawAutomate elements.
   * @param {string} diagram - The mermaid diagram string.
   * @param {boolean} [groupElements=true] - Whether to group the elements.
   * @returns {Promise<string[]|string>} Promise resolving to the IDs of the created elements or an error message.
   * @throws CLI dependency error when Extras Mermaid is unavailable, disabled or incompatible in a one-shot CLI invocation.
   */
  async addMermaid(
    diagram: string,
    groupElements: boolean = true,
  ): Promise<string[] | string> {
    if (isCLIScript(this)) {
      const gateway = this.plugin.extrasGateway;
      const api = gateway.getAPI();
      if (!api || !gateway.checkVersion("mermaid", api).valid || !api.features.isActive("mermaid")) {
        throw new CLIError("DEPENDENCY_UNAVAILABLE", "CLI Mermaid conversion requires compatible, enabled Excalidraw Extras Mermaid.", undefined,
          "Inspect status.extras, update Excalidraw Extras and enable Mermaid before retrying. Read back any earlier script writes first.");
      }
    }
    const result = await mermaidToExcalidraw(diagram, {
      themeVariables: { fontSize: `${this.style.fontSize}` },
      flowchart: { curve: this.style.roundness === null ? "linear" : "basis" },
    });
    const ids: string[] = [];
    if (!result) {
      return null;
    }
    if (result?.error) {
      return result.error;
    }

    if (result?.elements) {
      result.elements.forEach((el) => {
        ids.push(el.id);
        this.elementsDict[el.id] = el;
      });
    }

    if (result?.files) {
      for (const key in result.files) {
        this.imagesDict[key as FileId] = {
          ...result.files[key],
          created: Date.now(),
          isHyperLink: false,
          hyperlink: null,
          file: null,
          hasSVGwithBitmap: false,
          latex: null,
        };
      }
    }

    if (groupElements && result?.elements && ids.length > 1) {
      this.addToGroup(ids);
    }
    return ids;
  }

  /**
   * Adds an image element to the ExcalidrawAutomate instance.
   * @param {number | AddImageOptions} topXOrOpts - The x-coordinate of the top-left corner or an options object.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {TFile | string} imageFile - The image file, hyperlink, vault path, PDF++ reference, or data URL.
   * @param {boolean} [scale=true] - Whether to scale the image to MAX_IMAGE_SIZE.
   * @param {boolean} [anchor=true] - Whether to anchor the image at 100% size.
   * @returns {Promise<string>} Promise resolving to the ID of the added image element.
   */
  async addImage(
    topXOrOpts: number | AddImageOptions,
    topY: number,
    imageFile: TFile | string, //string may also be an Obsidian filepath with a reference such as folder/path/my.pdf#page=2
    scale: boolean = true, //default is true which will scale the image to MAX_IMAGE_SIZE, false will insert image at 100% of its size
    anchor: boolean = true, //only has effect if scale is false. If anchor is true the image path will include |100%, if false the image will be inserted at 100%, but if resized by the user it won't pop back to 100% the next time Excalidraw is opened.
  ): Promise<string> {
    let colorMap: ColorMap;
    let topX: number;
    if (typeof topXOrOpts === "number") {
      topX = topXOrOpts;
    } else {
      topY = topXOrOpts.topY;
      topX = topXOrOpts.topX;
      imageFile = topXOrOpts.imageFile;
      scale = topXOrOpts.scale ?? true;
      anchor = topXOrOpts.anchor ?? true;
      colorMap = topXOrOpts.colorMap;
    }

    const pdfLinkRegex = /^[^#]*#page=\d*(&\w*=[^&]+){0,}&rect=\d*,\d*,\d*,\d*/;
    const isDataURL =
      typeof imageFile === "string" && imageFile.startsWith("data:image/");
    const originalLink = typeof imageFile === "string" ? imageFile : null;
    const imageFileForLoader =
      originalLink && pdfLinkRegex.test(originalLink)
        ? originalLink.split("&rect=")[0]
        : imageFile;

    const id = nanoid();
    const dataURL = isDataURL ? originalLink : null;
    const image = isDataURL
      ? {
          mimeType: dataURL.substring(5, dataURL.indexOf(";")) as MimeType,
          fileId: fileid() as FileId,
          dataURL: dataURL as DataURL,
          created: Date.now(),
          size: await getImageSize(dataURL),
          hasSVGwithBitmap: false,
          pdfPageViewProps: null,
        }
      : await (() => {
          const loader = new EmbeddedFilesLoader(
            this.plugin,
            this.canvas.theme === "dark",
          );
          return typeof imageFileForLoader === "string"
            ? loader.getObsidianImage(
                new EmbeddedFile(this.plugin, "", imageFileForLoader),
                0,
              )
            : loader.getObsidianImage(imageFileForLoader, 0);
        })();

    if (!image) {
      return null;
    }
    const fileId =
      typeof imageFileForLoader === "string"
        ? image.fileId
        : imageFileForLoader.extension === "md" ||
            imageFileForLoader.extension.toLowerCase() === "pdf"
          ? (fileid() as FileId)
          : image.fileId;
    this.imagesDict[fileId] = {
      mimeType: image.mimeType,
      id: fileId,
      dataURL: image.dataURL,
      created: image.created,
      isHyperLink: typeof imageFileForLoader === "string" && !isDataURL,
      hyperlink:
        typeof imageFileForLoader === "string" && !isDataURL
          ? imageFileForLoader
          : null,
      file:
        typeof imageFileForLoader === "string" || isDataURL
          ? null
          : imageFileForLoader.path + (scale || !anchor ? "" : "|100%"),
      hasSVGwithBitmap: image.hasSVGwithBitmap,
      latex: null,
      size: {
        //must have the natural size here (e.g. for PDF cropping)
        height: image.size.height,
        width: image.size.width,
      },
      colorMap,
      pdfPageViewProps: image.pdfPageViewProps,
    };
    if (
      scale &&
      Math.max(image.size.width, image.size.height) > MAX_IMAGE_SIZE
    ) {
      const scale =
        MAX_IMAGE_SIZE / Math.max(image.size.width, image.size.height);
      image.size.width = scale * image.size.width;
      image.size.height = scale * image.size.height;
    }
    this.elementsDict[id] = this.boxedElement(
      id,
      "image",
      topX,
      topY,
      image.size.width,
      image.size.height,
    );
    const newEl = this.elementsDict[id] as Mutable<ExcalidrawImageElement>;
    newEl.fileId = fileId;
    newEl.scale = [1, 1];
    newEl.crop = null;
    if (originalLink && pdfLinkRegex.test(originalLink)) {
      const fd = this.imagesDict[fileId];
      newEl.crop = getPDFCropRect({
        scale: this.plugin.settings.pdfScale,
        link: originalLink,
        naturalHeight: fd.size.height,
        naturalWidth: fd.size.width,
        pdfPageViewProps: fd.pdfPageViewProps,
      });
      addAppendUpdateCustomData(newEl, {
        pdfPageViewProps: fd.pdfPageViewProps,
      });
      if (newEl.crop) {
        newEl.width = newEl.crop.width / this.plugin.settings.pdfScale;
        newEl.height = newEl.crop.height / this.plugin.settings.pdfScale;
      }
      newEl.link = `[[${originalLink}]]`;
    }
    if (!scale && anchor) {
      newEl.customData = { isAnchored: true };
    }
    return id;
  }

  /**
   * Adds a LaTeX equation as an image element to the ExcalidrawAutomate instance.
   * @param {number} topX - The x-coordinate of the top-left corner.
   * @param {number} topY - The y-coordinate of the top-left corner.
   * @param {string} tex - The LaTeX equation string.
   * @param {number} [scaleX=1] - The x-scaling factor (post mathjax creation)
   * @param {number} [scaleY=1] - The y-scaling factor (post mathjax creation)
   * @param {MathJaxRenderOptions} [options] - MathJax rendering options. Set `throwOnError` to propagate invalid LaTeX errors.
   * @returns {Promise<string>} Promise resolving to the ID of the added LaTeX image element.
   */
  async addLaTex(
    topX: number,
    topY: number,
    tex: string,
    scaleX: number = 1,
    scaleY: number = 1,
    options?: MathJaxRenderOptions,
  ): Promise<string> {
    if (!tex || !scaleX || !scaleY) {
      return null;
    }
    const id = nanoid();
    const stroke = this.style.strokeColor;
    const image = await tex2dataURL(tex, 4, this.plugin, options);
    if (!image) {
      return null;
    }
    this.imagesDict[image.fileId] = {
      mimeType: image.mimeType,
      id: image.fileId,
      dataURL: colorEquationSVG(image.dataURL, stroke, this.targetView?.ownerDocument ?? document),
      created: image.created,
      file: null,
      hasSVGwithBitmap: false,
      latex: tex,
    };
    this.elementsDict[id] = this.boxedElement(
      id,
      "image",
      topX,
      topY,
      image.size.width * Math.abs(scaleX),
      image.size.height * Math.abs(scaleY),
    );
    const imageElement = this.elementsDict[
      id
    ] as Mutable<ExcalidrawImageElement>;
    imageElement.fileId = image.fileId;
    imageElement.strokeColor = stroke;
    this.addAppendUpdateCustomData(id, { latex: tex });
    imageElement.scale = [Math.sign(scaleX), Math.sign(scaleY)];
    return id;
  }

  /**
   * Returns the base64 dataURL of the LaTeX equation rendered as an SVG.
   * @param {string} tex - The LaTeX equation string.
   * @param {number} [scale=4] - The scale factor for the image.
   * @param {MathJaxRenderOptions} [options] - MathJax rendering options. Set `throwOnError` to propagate invalid LaTeX errors.
   * @returns {Promise<{mimeType: MimeType; fileId: FileId; dataURL: DataURL; created: number; size: { height: number; width: number };}>} Promise resolving to the LaTeX image data.
   */
  async tex2dataURL(
    tex: string,
    scale: number = 4, // Default scale value, adjust as needed
    options?: MathJaxRenderOptions,
  ): Promise<{
    mimeType: MimeType;
    fileId: FileId;
    dataURL: DataURL;
    created: number;
    size: { height: number; width: number };
  }> {
    return await tex2dataURL(tex, scale, this.plugin, options);
  }

  /**
   * Connects two objects with an arrow.
   * @param {string} objectA - The ID of the first object.
   * @param {ConnectionPoint | null} connectionA - The connection point on the first object.
   * @param {string} objectB - The ID of the second object.
   * @param {ConnectionPoint | null} connectionB - The connection point on the second object.
   * @param {Object} [formatting] - Formatting options for the arrow.
   * @param {number} [formatting.numberOfPoints=0] - The number of points on the arrow.
   * @param {"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null} [formatting.startArrowHead] - The start arrowhead type.
   * @param {"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null} [formatting.endArrowHead] - The end arrowhead type.
   * @param {number} [formatting.padding=10] - The padding around the arrow.
   * @returns {string} The ID of the added arrow element.
   */
  connectObjects(
    objectA: string,
    connectionA: ConnectionPoint | null,
    objectB: string,
    connectionB: ConnectionPoint | null,
    formatting?: {
      numberOfPoints?: number;
      startArrowHead?:
        | "arrow"
        | "bar"
        | "circle"
        | "circle_outline"
        | "triangle"
        | "triangle_outline"
        | "diamond"
        | "diamond_outline"
        | null;
      endArrowHead?:
        | "arrow"
        | "bar"
        | "circle"
        | "circle_outline"
        | "triangle"
        | "triangle_outline"
        | "diamond"
        | "diamond_outline"
        | null;
      padding?: number;
    },
  ): string {
    if (!(this.elementsDict[objectA] && this.elementsDict[objectB])) {
      return;
    }

    if (
      ["line", "arrow", "freedraw"].includes(this.elementsDict[objectA].type) ||
      ["line", "arrow", "freedraw"].includes(this.elementsDict[objectB].type)
    ) {
      return;
    }

    const padding = formatting?.padding ? formatting.padding : 10;
    const numberOfPoints = formatting?.numberOfPoints
      ? formatting.numberOfPoints
      : 0;
    const getSidePoints = (
      side: string,
      el: ExcalidrawElement,
    ): [number, number] => {
      switch (side) {
        case "bottom":
          return [(el.x + (el.x + el.width)) / 2, el.y + el.height + padding];
        case "left":
          return [el.x - padding, (el.y + (el.y + el.height)) / 2];
        case "right":
          return [el.x + el.width + padding, (el.y + (el.y + el.height)) / 2];
        default:
          //"top"
          return [(el.x + (el.x + el.width)) / 2, el.y - padding];
      }
    };
    let aX;
    let aY;
    let bX;
    let bY;
    const elA = this.elementsDict[
      objectA
    ] as Mutable<ExcalidrawBindableElement>;
    const elB = this.elementsDict[
      objectB
    ] as Mutable<ExcalidrawBindableElement>;
    if (!connectionA || !connectionB) {
      const aCenterX = elA.x + elA.width / 2;
      const bCenterX = elB.x + elB.width / 2;
      const aCenterY = elA.y + elA.height / 2;
      const bCenterY = elB.y + elB.height / 2;
      if (!connectionA) {
        const intersect = intersectElementWithLine(
          elA,
          [bCenterX, bCenterY] as GlobalPoint,
          [aCenterX, aCenterY] as GlobalPoint,
          GAP,
        );
        if (intersect.length === 0) {
          [aX, aY] = [aCenterX, aCenterY];
        } else {
          [aX, aY] = intersect[0];
        }
      }

      if (!connectionB) {
        const intersect = intersectElementWithLine(
          elB,
          [aCenterX, aCenterY] as GlobalPoint,
          [bCenterX, bCenterY] as GlobalPoint,
          GAP,
        );
        if (intersect.length === 0) {
          [bX, bY] = [bCenterX, bCenterY];
        } else {
          [bX, bY] = intersect[0];
        }
      }
    }
    if (connectionA) {
      [aX, aY] = getSidePoints(connectionA, this.elementsDict[objectA]);
    }
    if (connectionB) {
      [bX, bY] = getSidePoints(connectionB, this.elementsDict[objectB]);
    }
    const numAP = numberOfPoints + 2; //number of break points plus the beginning and the end
    const points: [x: number, y: number][] = [];
    for (let i = 0; i < numAP; i++) {
      points.push([
        aX + (i * (bX - aX)) / (numAP - 1),
        aY + (i * (bY - aY)) / (numAP - 1),
      ]);
    }
    return this.addArrow(points, {
      startArrowHead: formatting?.startArrowHead,
      endArrowHead: formatting?.endArrowHead,
      startObjectId: objectA,
      endObjectId: objectB,
    });
  }

  /**
   * Adds a text label to a line or arrow. Currently only works with a straight (2 point - start & end - line).
   * @param {string} lineId - The ID of the line or arrow object.
   * @param {string} label - The label text.
   * @returns {string} The ID of the added text element.
   */
  addLabelToLine(lineId: string, label: string): string {
    const line = this.elementsDict[lineId];
    if (!line || (line.type !== "arrow" && line.type !== "line")) {
      return;
    }
    if (line.points.length !== 2) {
      return;
    }

    let angle = Math.atan2(line.points[1][1], line.points[1][0]);

    const size = this.measureText(label);
    //let delta = size.height/6;

    if (angle < 0) {
      if (angle < -Math.PI / 2) {
        angle += Math.PI;
      } /*else {
        delta = -delta;
      } */
    } else if (angle > Math.PI / 2) {
      angle -= Math.PI;
      //delta = -delta;
    }
    this.setStyle({ angle });
    const id = this.addText(
      line.x + line.points[1][0] / 2 - size.width / 2, //+delta,
      line.y + line.points[1][1] / 2 - size.height, //-5*size.height/6,
      label,
    );
    this.setStyle({ angle: 0 });
    return id;
  }

  /**
   * Clears the EA workbench (`elementsDict` and `imagesDict`) without changing
   * the scene, target view, or current style. Call this before each independent
   * workbench transaction and before repurposing an EA instance.
   */
  clear(): void {
    this.elementsDict = {};
    this.imagesDict = {};
  }

  /**
   * Clears elementsDict and imagesDict, and resets all style values to default.
   */
  reset(): void {
    this.sidepanelTab?.close();
    this.clear();
    this.activeScript = null;
    this.style = {
      strokeColor: "#000000",
      backgroundColor: "transparent",
      angle: 0,
      fillStyle: "hachure",
      strokeWidth: 1,
      strokeStyle: "solid",
      roughness: 1,
      opacity: 100,
      roundness: null,
      fontFamily: 1,
      fontSize: 20,
      textAlign: "left",
      verticalAlign: "top",
      startArrowHead: null,
      endArrowHead: "arrow",
    };
    this.canvas = {
      theme: "light",
      viewBackgroundColor: "#FFFFFF",
      gridSize: 0,
    };
  }

  /**
   * Returns true if the provided file is an Excalidraw file.
   * @param {TFile} f - The file to check.
   * @returns {boolean} True if the file is an Excalidraw file, false otherwise.
   */
  isExcalidrawFile(f: TFile): boolean {
    return this.plugin.isExcalidrawFile(f);
  }

  targetView: ExcalidrawView | null = null; //the view currently edited
  /**
   * Sets the target view for EA. All view operations and all access to the Excalidraw API
   * will be performed on this view.
   *
   * Typical usage:
   * - `setView()` to pick a sensible default automatically
   * - `setView(excalidrawView)` to explicitly target a specific view
   * - `setView(null)` to explicitly clear `targetView`
   *
   * Selectors:
   * - If `view` is `undefined` (or `"auto"`), EA will pick a sensible default:
   *   1) the currently active Excalidraw view (if any),
   *   2) otherwise the last active Excalidraw view (if it is still available),
   *   3) otherwise the `"first"` Excalidraw view in the workspace.
   * - If `view` is explicitly `null`, EA clears `targetView`. This is useful for
   *   sidepanels when focus moves to a Markdown view or no drawing is eligible.
   * - If `show` is `true`, the view will be revealed (brought to front) and focused.
   *
   * Deprecated selectors (kept for backward compatibility):
   * - If `"active"` is provided, the currently active Excalidraw view will be used. If no
   *   active Excalidraw view is available, the last active Excalidraw view will be used.
   * - If `"first"` is provided, the target will be the first Excalidraw view returned by
   *   Obsidian's workspace leaf collection (i.e., the first item in the current
   *   `getExcalidrawViews()` result). **This ordering is managed by Obsidian and does not
   *   necessarily match what a user would consider the “first”/“leftmost”/“topmost” view;
   *   from a user's perspective it may appear effectively random.**
   *
   * @param {ExcalidrawView | "auto" | "first" | "active" | null | undefined} [view] - The view or selector to set as target. Pass `null` to clear the target.
   * @param {boolean} [show=false] - Whether to reveal/focus the target view.
   * @returns {ExcalidrawView | null} The ExcalidrawView that was set as `targetView`, or `null` when cleared or none was found.
   */
  setView(
    view?: ExcalidrawView | "auto" | "first" | "active" | null,
    show: boolean = false,
  ): ExcalidrawView | null {
    const app = this.plugin.app;
    const workspace = app.workspace;
    const setView = () => {
      if (view === null) {
        this.targetView = null;
        return;
      }
      if (view === undefined || view === "auto") {
        view = workspace.getActiveViewOfType(ExcalidrawView);
        if (view instanceof ExcalidrawView) {
          this.targetView = view;
          return;
        }
        view = getLastActiveExcalidrawView(this.plugin);
        this.targetView = view ?? getExcalidrawViews(this.plugin.app, true)[0];
        return;
      }
      if (view == "active") {
        view = workspace.getActiveViewOfType(ExcalidrawView);
        if (view instanceof ExcalidrawView) {
          this.targetView = view;
          return;
        }
        this.targetView = getLastActiveExcalidrawView(this.plugin);
        return;
      }
      if (view == "first") {
        this.targetView = getExcalidrawViews(this.plugin.app, true)[0];
        return;
      }
      if (view instanceof ExcalidrawView) {
        this.targetView = view;
      }
    };
    setView();
    if (show && this.targetView) {
      void this.plugin.app.workspace.revealLeaf(this.targetView.leaf);
    }
    return this.targetView;
  }

  /**
   * Returns the Excalidraw API for the current view.
   * @returns {ExcalidrawImperativeAPI} The Excalidraw API.
   */
  getExcalidrawAPI(): ExcalidrawImperativeAPI {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getExcalidrawAPI()");
      return null;
    }
    return this.targetView.excalidrawAPI;
  }

  /**
   * Gets elements in the current view.
   * @returns {readonly ExcalidrawElement[]} Array of elements in the view.
   */
  getViewElements(): readonly ExcalidrawElement[] {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getViewElements()");
      return [];
    }
    return this.targetView.getViewElements();
  }

  /**
   * Deletes elements in the view by removing them from the scene (not by setting isDeleted to true).
   * @param {ExcalidrawElement[]} elToDelete - Array of elements to delete.
   * @returns {boolean} True if elements were deleted, false otherwise.
   */
  deleteViewElements(elToDelete: ExcalidrawElement[]): boolean {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "deleteViewElements()");
      return false;
    }
    const api = this.targetView?.excalidrawAPI;
    if (!api) {
      return false;
    }
    const ids = elToDelete.map((e: ExcalidrawElement) => e.id);
    const el: ExcalidrawElement[] =
      api.getSceneElements() as ExcalidrawElement[];
    const st: AppState = api.getAppState();
    this.targetView.updateScene({
      elements: el.filter((e: ExcalidrawElement) => !ids.includes(e.id)),
      appState: st,
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
    //this.targetView.save();
    return true;
  }

  /**
   * Adds a back of the note card to the current active view.
   * @param {string} sectionTitle - The title of the section.
   * @param {boolean} [activate=true] - Whether to activate the new Embedded Element after creation.
   * @param {string} [sectionBody] - The body of the section.
   * @param {EmbeddableMDCustomProps} [embeddableCustomData] - Custom properties for the embeddable element.
   * @returns {Promise<string>} Promise resolving to the ID of the embeddable element.
   */
  async addBackOfTheCardNoteToView(
    sectionTitle: string,
    activate: boolean = false,
    sectionBody?: string,
    embeddableCustomData?: EmbeddableMDCustomProps,
  ): Promise<string> {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "addBackOfTheCardNoteToView()");
      return null;
    }
    await this.targetView.forceSave(true);
    return addBackOfTheNoteCard(
      this.targetView,
      sectionTitle,
      activate,
      sectionBody,
      embeddableCustomData,
    );
  }

  /**
   * Gets the selected element in the view. If more are selected, gets the first.
   * @returns {ExcalidrawElement | null} The selected element or null if none selected.
   */
  getViewSelectedElement(): ExcalidrawElement | null {
    const elements = this.getViewSelectedElements();
    return elements ? elements[0] : null;
  }

  /**
   * Gets the selected elements in the view.
   * @param {boolean} [includeFrameChildren=true] - Whether to include frame children in the selection.
   * @returns {ExcalidrawElement[]} Array of selected elements.
   */
  getViewSelectedElements(
    includeFrameChildren: boolean = true,
  ): ExcalidrawElement[] {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getViewSelectedElements()");
      return [];
    }
    return this.targetView.getViewSelectedElements(includeFrameChildren);
  }

  /**
   * Gets the file associated with an image element in the view.
   * @param {ExcalidrawElement} el - The image element.
   * @returns {TFile | null} The file associated with the image element or null if not found.
   */
  getViewFileForImageElement(el: ExcalidrawElement): TFile | null {
    return getEmbeddedFileForImageElment(this, el)?.file;
  }

  /**
   * Returns the vault or external URI path for an image file identified by its Excalidraw fileId.
   *
   * Note: Excalidraw does not maintain a persistent index of fileIds to paths.
   * The `filesMaster` cache is populated at runtime as images appear in open drawings,
   * and is used to support copy/paste of image references between drawings without
   * duplicating files. This function will only return a path for images that have
   * been seen in a drawing during the current Obsidian session.
   *
   * @param {FileId} fileId - The Excalidraw fileId of the image.
   * @returns {string | null} The vault path of the image file, or null if not cached.
   */
  getPathForImageFileId(fileId: FileId): string | null {
    return this.plugin.filesMaster?.get(fileId)?.path ?? null;
  }

  /**
   * Gets the color map associated with an image element in the view.
   * @param {ExcalidrawElement} el - The image element.
   * @returns {ColorMap} The color map associated with the image element.
   */
  getColorMapForImageElement(el: ExcalidrawElement): ColorMap {
    const cm = getEmbeddedFileForImageElment(this, el)?.colorMap;
    if (!cm) {
      return {};
    }
    return cm;
  }

  /**
   * Updates the color map of SVG images in the view.
   * @param {ExcalidrawImageElement | ExcalidrawImageElement[]} elements - The image elements to update.
   * @param {ColorMap | SVGColorInfo | ColorMap[] | SVGColorInfo[]} colors - The new color map(s) for the images.
   * @returns {Promise<void>} Promise resolving when the update is complete.
   */
  async updateViewSVGImageColorMap(
    elements: ExcalidrawImageElement | ExcalidrawImageElement[],
    colors: ColorMap | SVGColorInfo | ColorMap[] | SVGColorInfo[],
  ): Promise<void> {
    const elementArray = Array.isArray(elements) ? elements : [elements];
    const colorArray = Array.isArray(colors) ? colors : [colors];
    let colorMaps: ColorMap[];

    if (colorArray.length !== elementArray.length) {
      errorMessage(
        "Elements and colors arrays must have same length",
        "updateViewSVGImageColorMap()",
      );
      return;
    }

    if (isSVGColorInfo(colorArray[0])) {
      colorMaps = (colors as SVGColorInfo[]).map(svgColorInfoToColorMap);
    } else {
      colorMaps = colors as ColorMap[];
    }

    const fileIDWhiteList = new Set<FileId>();
    for (let i = 0; i < elementArray.length; i++) {
      const el = elementArray[i];
      const colorMap = filterColorMap(colorMaps[i]);

      const ef = getEmbeddedFileForImageElment(this, el);
      if (!ef || !ef.file || !colorMap) {
        errorMessage(
          "Must provide an image element and a colorMap as input",
          "updateViewSVGImageColorMap()",
        );
        continue;
      }
      if (
        !colorMap ||
        typeof colorMap !== "object" ||
        Object.keys(colorMap).length === 0
      ) {
        ef.colorMap = null;
      } else {
        ef.colorMap = colorMap;
        //delete special mappings for default/SVG root color values
        if (ef.colorMap.fill === "black") {
          delete ef.colorMap.fill;
        }
        if (ef.colorMap.stroke === "none") {
          delete ef.colorMap.stroke;
        }
      }
      ef.resetImage(this.targetView.file.path, ef.linkParts.original);
      fileIDWhiteList.add(el.fileId);
    }

    if (fileIDWhiteList.size > 0) {
      this.targetView.setDirty();
      await new Promise<void>((resolve) => {
        void this.targetView.loadSceneFiles(
          false,
          fileIDWhiteList,
          resolve,
          undefined,
        );
      });
    }
  }

  /**
   * Gets the SVG color information for an image element in the view.
   * @param {ExcalidrawElement} el - The image element.
   * @returns {Promise<SVGColorInfo>} Promise resolving to the SVG color information.
   */
  async getSVGColorInfoForImgElement(
    el: ExcalidrawElement,
  ): Promise<SVGColorInfo> {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getViewFileForImageElement()");
      return;
    }

    if (!el || el.type !== "image") {
      errorMessage(
        "Must provide an image element as input",
        "getViewFileForImageElement()",
      );
      return;
    }
    const ef = getEmbeddedFileForImageElment(this, el);

    const file = ef?.file;
    if (!file || !(file.extension === "svg" || this.isExcalidrawFile(file))) {
      errorMessage(
        "Must provide an SVG or nested Excalidraw image element as input",
        "getColorMapForImgElement()",
      );
      return;
    }

    if (file.extension === "svg") {
      const svgString = await this.plugin.app.vault.cachedRead(file);
      const svgColors = this.getColorsFromSVGString(svgString);
      return mergeColorMapIntoSVGColorInfo(ef.colorMap, svgColors);
    }
    const svgColors = await this.getColosFromExcalidrawFile(file, el);
    return mergeColorMapIntoSVGColorInfo(ef.colorMap, svgColors);
  }

  /**
   * Gets the color information from an Excalidraw file.
   * @param {TFile} file - The Excalidraw file.
   * @param {ExcalidrawImageElement} img? - Optional, if not provided, the function returns colors from all elements.
   * @returns {Promise<SVGColorInfo>} Promise resolving to the SVG color information.
   */
  async getColosFromExcalidrawFile(
    file: TFile,
    img?: ExcalidrawImageElement,
  ): Promise<SVGColorInfo> {
    if (!file || !this.isExcalidrawFile(file)) {
      errorMessage(
        "Must provide an Excalidraw file as input",
        "getColosFromExcalidrawFile()",
      );
      return;
    }

    const ed = new ExcalidrawData(this.plugin);
    if (file.extension === "excalidraw") {
      await ed.loadLegacyData(
        await this.plugin.app.vault.cachedRead(file),
        file,
      );
    } else {
      await ed.loadData(
        await this.plugin.app.vault.cachedRead(file),
        file,
        TextMode.raw,
      );
    }
    const svgColors: SVGColorInfo = new Map();
    if (!ed.loaded) {
      return svgColors;
    }
    ed.scene.elements.forEach((el: ExcalidrawElement) => {
      if ("strokeColor" in el) {
        updateOrAddSVGColorInfo(svgColors, el.strokeColor, { stroke: true });
      }
      if ("backgroundColor" in el) {
        updateOrAddSVGColorInfo(svgColors, el.backgroundColor, { fill: true });
      }
    });
    return svgColors;
  }

  /**
   * Extracts color information from an SVG string.
   * @param {string} svgString - The SVG string.
   * @returns {SVGColorInfo} The extracted color information.
   */
  getColorsFromSVGString(svgString: string): SVGColorInfo {
    const colorMap = new Map<
      string,
      { mappedTo: string; fill: boolean; stroke: boolean }
    >();

    if (!svgString) {
      return colorMap;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");

    // Function to process an element and extract its colors
    function processElement(element: Element, isRoot = false) {
      // Check for fill attribute
      const fillColor = element.getAttribute("fill");
      if (fillColor !== "none") {
        if (fillColor) {
          updateOrAddSVGColorInfo(colorMap, fillColor, { fill: true });
        } else if (isRoot) {
          // If the root element has no fill, assume it is white
          updateOrAddSVGColorInfo(colorMap, "fill", {
            fill: true,
            mappedTo: "black",
          });
        }
      }

      // Check for stroke attribute
      const strokeColor = element.getAttribute("stroke");
      if (strokeColor && strokeColor !== "none") {
        updateOrAddSVGColorInfo(colorMap, strokeColor, { stroke: true });
      }

      // Check for style attribute that might contain fill or stroke
      const style = element.getAttribute("style");
      if (style) {
        // Extract fill from style
        const fillMatch = style.match(/fill:\s*([^;}\s]+)/);
        if (fillMatch && fillMatch[1] !== "none") {
          updateOrAddSVGColorInfo(colorMap, fillMatch[1], { fill: true });
        }

        // Extract stroke from style
        const strokeMatch = style.match(/stroke:\s*([^;}\s]+)/);
        if (strokeMatch && strokeMatch[1] !== "none") {
          updateOrAddSVGColorInfo(colorMap, strokeMatch[1], { stroke: true });
        }
      }

      // Recursively process child elements
      for (const child of Array.from(element.children)) {
        processElement(child);
      }
    }

    // Process the root SVG element
    const svgElement = doc.documentElement;
    processElement(svgElement, true);

    return colorMap;
  }

  /**
   * Copies existing scene elements to the workbench as mutable, identity-preserving copies.
   * The copies can be committed with `addElementsToView()` to update the original
   * scene elements, or used temporarily by another EA operation and discarded with
   * `clear()` without modifying the scene.
   * @param {ExcalidrawElement[]} elements - Array of elements to copy.
   * @param {boolean} [copyImages=false] - Whether to copy images as well.
   */
  copyViewElementsToEAforEditing(
    elements: readonly ExcalidrawElement[],
    copyImages: boolean = false,
  ): void {
    if (copyImages && elements.some((el) => el.type === "image")) {
      if (!this.targetView || !this.targetView?._loaded) {
        errorMessage("targetView not set", "copyViewElementsToEAforEditing()");
        return;
      }
      const sceneFiles = this.targetView.getScene().files;
      elements.forEach((el) => {
        this.elementsDict[el.id] = cloneElement(el);
        if (el.type === "image") {
          const ef = this.targetView.excalidrawData.getFile(el.fileId);
          const imageWithRef =
            ef && ef.file && ef.linkParts && ef.linkParts.ref;
          const equation = this.targetView.excalidrawData.getEquation(
            el.fileId,
          );
          const sceneFile = sceneFiles?.[el.fileId];
          this.imagesDict[el.fileId] = {
            mimeType: sceneFile.mimeType,
            id: el.fileId,
            dataURL: sceneFile.dataURL,
            created: sceneFile.created,
            hasSVGwithBitmap: ef ? ef.isSVGwithBitmap : false,
            ...(ef
              ? {
                  isHyperLink: ef.isHyperLink || Boolean(imageWithRef),
                  hyperlink: imageWithRef
                    ? `${ef.file.path}#${ef.linkParts.ref}`
                    : ef.hyperlink,
                  file: imageWithRef ? null : ef.file,
                  latex: null,
                }
              : {}),
            ...(equation
              ? {
                  file: null,
                  isHyperLink: false,
                  hyperlink: null,
                  latex: equation.latex,
                }
              : {}),
          };
        }
      });
    } else {
      elements.forEach((el) => {
        this.elementsDict[el.id] = cloneElement(el);
      });
    }
  }

  /**
   * Toggles full screen mode for the target view.
   * @param {boolean} [forceViewMode=false] - Whether to force view mode.
   */
  viewToggleFullScreen(forceViewMode: boolean = false): void {
    const view = this.getReadyTargetView("viewToggleFullScreen()");
    if (!view) {
      return;
    }
    const isFullscreen = view.isFullscreen();
    if (forceViewMode) {
      view.updateScene({
        //elements: ref.getSceneElements(),
        appState: {
          viewModeEnabled: !isFullscreen,
        },
        captureUpdate: CaptureUpdateAction.NEVER,
      });
      view.toolsPanelRef?.current?.setExcalidrawViewMode(!isFullscreen);
    }

    if (isFullscreen) {
      view.exitFullscreen();
    } else {
      view.gotoFullscreen();
    }
  }

  /**
   * Sets view mode enabled or disabled for the target view.
   * @param {boolean} enabled - Whether to enable view mode.
   */
  setViewModeEnabled(enabled: boolean): void {
    const view = this.getReadyTargetView("setViewModeEnabled()");
    if (!view) {
      return;
    }
    view.updateScene({
      appState: { viewModeEnabled: enabled },
      captureUpdate: CaptureUpdateAction.NEVER,
    });
    view.toolsPanelRef?.current?.setExcalidrawViewMode(enabled);
  }

  /**
   * Registers a link-click hook on the target view only.
   *
   * The callback receives Excalidraw's resolved pane action, so integrations do not need to read
   * plugin settings or reproduce platform-specific modifier-key rules. The returned disposer must
   * be called when the integration unmounts. Returning `false` from the callback prevents native
   * link navigation.
   *
   * @param hook - Callback invoked for links activated in the current target view.
   * @returns A disposer that unregisters this callback, or a no-op disposer if no view is ready.
   */
  registerViewLinkClickHook(hook: ViewLinkClickHook): () => void {
    const view = this.getReadyTargetView("registerViewLinkClickHook()");
    if (!view) {
      return () => undefined;
    }
    return view.registerViewLinkClickHook(hook, this);
  }

  /**
   * Updates the scene in the target view.
   * @param {Object} scene - The scene to load to Excalidraw.
   * @param {ExcalidrawElement[]} [scene.elements] - Array of elements in the scene.
   * @param {AppState} [scene.appState] - The app state of the scene.
   * @param {BinaryFiles} [scene.files] - The files in the scene.
   * @param {boolean} [scene.commitToHistory] - Deprecated: Use scene.storageOption instead.
   * @param {"capture" | "none" | "update"} [scene.storeAction] - Deprecated: Use scene.storageOption instead
   * @param {"IMMEDIATELY" | "NEVER" | "EVENTUALLY"} [scene.captureUpdate] - The capture update action for the scene.
   * @param {boolean} [restore=false] - Whether to restore legacy elements in the scene.
   */
  viewUpdateScene(
    scene: {
      elements?: ExcalidrawElement[];
      appState?: AppState | object;
      files?: BinaryFiles;
      commitToHistory?: boolean;
      storeAction?: "capture" | "none" | "update";
      captureUpdate?: SceneData["captureUpdate"];
    },
    restore: boolean = false,
  ): void {
    const view = this.getReadyTargetView("viewUpdateScene()");
    if (!view) {
      return;
    }
    if (!scene.storeAction) {
      scene.storeAction = scene.commitToHistory ? "capture" : "update";
    }

    view.updateScene(
      {
        elements: scene.elements,
        appState: scene.appState,
        files: scene.files,
        storeAction: scene.storeAction,
        captureUpdate: scene.captureUpdate,
      },
      restore,
    );
  }

  /**
   * Connects an object to the selected element in the view.
   * @param {string} objectA - The ID of the first object.
   * @param {ConnectionPoint | null} connectionA - The connection point on the first object.
   * @param {ConnectionPoint | null} connectionB - The connection point on the selected element.
   * @param {Object} [formatting] - Formatting options for the arrow.
   * @param {number} [formatting.numberOfPoints=0] - The number of points on the arrow.
   * @param {"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null} [formatting.startArrowHead] - The start arrowhead type.
   * @param {"arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null} [formatting.endArrowHead] - The end arrowhead type.
   * @param {number} [formatting.padding=10] - The padding around the arrow.
   * @returns {boolean} True if the connection was successful, false otherwise.
   */
  connectObjectWithViewSelectedElement(
    objectA: string,
    connectionA: ConnectionPoint | null,
    connectionB: ConnectionPoint | null,
    formatting?: {
      numberOfPoints?: number;
      startArrowHead?:
        | "arrow"
        | "bar"
        | "circle"
        | "circle_outline"
        | "triangle"
        | "triangle_outline"
        | "diamond"
        | "diamond_outline"
        | null;
      endArrowHead?:
        | "arrow"
        | "bar"
        | "circle"
        | "circle_outline"
        | "triangle"
        | "triangle_outline"
        | "diamond"
        | "diamond_outline"
        | null;
      padding?: number;
    },
  ): boolean {
    const el = this.getViewSelectedElement();
    if (!el) {
      return false;
    }
    const id = el.id;
    this.elementsDict[id] = el;
    this.connectObjects(objectA, connectionA, id, connectionB, formatting);
    delete this.elementsDict[id];
    return true;
  }

  /**
   * Zooms the target view to fit the specified elements.
   * @param {boolean} selectElements - Whether to select the elements after zooming.
   * @param {ExcalidrawElement[]} elements - Array of elements to zoom to.
   * @param {number} [margin=0.05] - The margin around the elements when zooming.
   */
  viewZoomToElements(
    selectElements: boolean,
    elements: ExcalidrawElement[],
    margin: number = 0.05,
  ): void {
    const view = this.getReadyTargetView("viewZoomToElements()");
    if (!view) {
      return;
    }
    view.zoomToElements(selectElements, elements, margin);
  }

  /**
   * Zooms the target view to fit its complete scene using Excalidraw's normal safety limits.
   *
   * This honors the plugin's maximum zoom setting and skips unsafe automatic zoom work while the
   * view is closing, editing text, or displaying a modal.
   */
  viewZoomToFit(): void {
    const view = this.getReadyTargetView("viewZoomToFit()");
    if (!view) {
      return;
    }
    view.zoomToFit(false);
  }

  /**
   * Clears the target view's current dirty marker without saving.
   *
   * This is intended for integrations that deliberately render generated or
   * transient scene state with `save=false`. It does not disable future dirty
   * tracking or persistence. Calls racing view teardown are ignored.
   */
  clearViewDirty(): void {
    const view = this.getReadyTargetView("clearViewDirty()");
    if (!view) {
      return;
    }
    view.clearDirty();
  }

  /**
   * Adds elements from elementsDict to the current view.
   * @param {boolean} [repositionToCursor=false] - Whether to reposition the elements to the cursor.
   * @param {boolean} [save=true] - Whether to save the changes.
   * @param {boolean} [newElementsOnTop=false] - Whether to add new elements on top of existing elements.
   * @param {boolean} [shouldRestoreElements=false] - Whether to restore legacy elements in the scene.
   * @returns {Promise<boolean>} Promise resolving to true if elements were added, false otherwise.
   */
  async addElementsToView(
    repositionToCursor: boolean = false,
    save: boolean = true,
    newElementsOnTop: boolean = false,
    shouldRestoreElements: boolean = false,
    captureUpdate: CaptureUpdateActionType = CaptureUpdateAction.IMMEDIATELY,
  ): Promise<boolean> {
    const view = this.getReadyTargetView("addElementsToView()");
    if (!view) {
      return false;
    }
    const elements = this.getElements();
    if (elements.some((el) => el.type === "embeddable")) {
      patchMobileView(view);
    }
    const result = await view.addElements({
      newElements: elements,
      repositionToCursor,
      save,
      images: this.imagesDict,
      newElementsOnTop,
      shouldRestoreElements,
      captureUpdate,
    });
    return result;
  }

  /**
   * Registers this instance of EA to use for hooks with the target view.
   * By default, ExcalidrawViews will check window.ExcalidrawAutomate for event hooks.
   * Using this method, you can set a different instance of Excalidraw Automate for hooks.
   * @returns {boolean} True if successful, false otherwise.
   */
  registerThisAsViewEA(): boolean {
    const view = this.getReadyTargetView("registerThisAsViewEA()");
    if (!view) {
      return false;
    }
    view.setHookServer(this);
    return true;
  }

  /**
   * Restores the target view's default plugin-global EA hook server. This is a
   * teardown operation, so it remains valid while the view itself is unloading.
   * @returns {boolean} True if a target view was available, false otherwise.
   */
  deregisterThisAsViewEA(): boolean {
    const view = this.targetView;
    if (!view) {
      if (!this.destroyed) {
        errorMessage("targetView not set", "deregisterThisAsViewEA()");
      }
      return false;
    }
    view.setHookServer();
    return true;
  }

  /**
   * Registers a provider of custom action buttons for the selected-element
   * context menu (the small toolbar shown above a single selected element).
   * `getActions` is called with the currently selected element whenever the
   * selection, element type, fileId, or customData changes, and should
   * return the buttons to show for that element (an empty array shows
   * nothing). The menu is temporarily hidden while the selected frame's
   * title is being edited, so custom actions do not obstruct the title editor.
   * Registration is tied to the current view: it is automatically
   * cleared when the view closes, and cleared for this script specifically
   * if the script's file is deleted while the view is still open. Calling
   * this a second time for the same script in the same view (e.g. running
   * the script again while it is already registered) does not create a
   * duplicate registration - it logs a message and returns null instead.
   * @param getActions - Given the selected element, returns the action
   * buttons to display, or an empty array to show none.
   * @returns A cleanup function that unregisters the provider, or null if
   * there is no active target view to register against, or if this script
   * has already registered a provider in this view.
   */
  public registerElementActionProvider(
    getActions: (
      element: ExcalidrawElement,
    ) => readonly SelectedElementMenuAction[],
  ): (() => void) | null {
    if (!this.targetView?.selectedElementActionsMenu) {
      errorMessage(
        "targetView not set or not ready",
        "registerElementActionProvider()",
      );
      return null;
    }
    const id = this.activeScript ?? nanoid();
    if (this.targetView.selectedElementActionsMenu.hasProvider(id)) {
      errorMessage(
        "This script has already registered an element action provider in this view",
        "registerElementActionProvider()",
      );
      return null;
    }
    const unregister =
      this.targetView.selectedElementActionsMenu.registerProvider({
        id,
        getActions,
      });
    if (this.activeScript) {
      this.plugin.scriptEngine.trackElementActionProvider(
        this.activeScript,
        unregister,
      );
    }
    // registerProvider() primes the menu to recompute actions on its next
    // update(), but nothing else calls update() until the next genuine
    // selection/scene change. If an eligible element is already selected
    // at registration time (e.g. a script run via command palette while
    // something is selected), force that recompute immediately instead of
    // waiting for the user to reselect.
    const appState = this.targetView.excalidrawAPI?.getAppState();
    if (appState) {
      this.targetView.selectedElementActionsMenu.update(
        this.targetView.getViewElements(),
        appState,
      );
    }
    return unregister;
  }

  /**
   * Requests permission for the active script to be automatically re-run
   * every time a new Excalidraw view is opened (see
   * `ScriptEngine.runAutostartScripts()`). The first time a given script
   * calls this, the user is prompted to Allow, Deny, or decide later; the
   * decision persists in plugin settings (viewable/editable via the
   * "Autostart scripts" command and settings section) and is not asked
   * again unless the user changes it or previously picked "Ask me later".
   * A fresh "allow" also immediately re-runs the script in every other
   * currently-open Excalidraw view, so it attaches everywhere right away
   * instead of only the next time each view is opened.
   * @param {string} [message] - Optional script-provided explanation displayed as the second paragraph of the permission prompt.
   * @returns "allow" if the script is permitted to autostart, "deny" if
   * the user has denied it, or "pending" if there is no active script or
   * the user has not yet made a decision.
   */
  public async registerAutostart(
    message?: string,
  ): Promise<"allow" | "deny" | "pending"> {
    const scriptName = this.activeScript;
    if (!scriptName) {
      errorMessage("no active script", "registerAutostart()");
      return "pending";
    }
    const autostartScripts = this.plugin.settings.autostartScripts;
    let state = autostartScripts[scriptName];
    if (!state) {
      state = "unknown";
      autostartScripts[scriptName] = state;
      await this.plugin.saveSettings();
    }
    if (state === "allow" || state === "deny") {
      return state;
    }
    const explanation = message?.trim();
    const prompt = new MultiOptionConfirmationPrompt<
      "allow" | "deny" | "pending" | null
    >(
      this.plugin,
      `<p><b>${scriptName}</b> ${t("AUTOSTART_SCRIPT_PROMPT")}</p>` +
        (explanation ? `<p>${explanation}</p>` : "") +
        `<p><span style="color: var(--text-muted); font-size: var(--font-smaller);">` +
        `${t("AUTOSTART_SCRIPT_PROMPT_MANAGE_HINT")}</span></p>`,
      new Map([
        [t("AUTOSTART_SCRIPT_ALLOW"), "allow"],
        [t("AUTOSTART_SCRIPT_DENY"), "deny"],
        [t("AUTOSTART_SCRIPT_ASK_LATER"), "pending"],
      ]),
      t("AUTOSTART_SCRIPT_ASK_LATER"),
    );
    const decision = await prompt.waitForClose;
    if (decision === "allow" || decision === "deny") {
      autostartScripts[scriptName] = decision;
      await this.plugin.saveSettings();
      if (decision === "allow") {
        // A freshly granted "allow" should attach the script to every other
        // currently-open view immediately, not only the next time each view
        // is opened (that ongoing case is handled separately by
        // ScriptEngine.runAutostartScripts() at view-mount time).
        this.plugin.scriptEngine.attachAutostartScriptToOpenViews(
          scriptName,
          this.targetView,
        );
      }
      return decision;
    }
    return "pending";
  }

  /**
   * If set, this callback is triggered when the user closes an Excalidraw view.
   */
  onViewUnloadHook: (view: ExcalidrawView) => void = null;

  /**
   * If set, this callback is triggered, when the user changes the view mode.
   * You can use this callback in case you want to do something additional when the user switches to view mode and back.
   */
  onViewModeChangeHook: (
    isViewModeEnabled: boolean,
    view: ExcalidrawView,
    ea: ExcalidrawAutomate,
  ) => void = null;

  /**
   * If set, this callback is triggered, when the user hovers a link in the scene.
   * You can use this callback in case you want to do something additional when the onLinkHover event occurs.
   * This callback must return a boolean value.
   * In case you want to prevent the excalidraw onLinkHover action you must return false, it will stop the native excalidraw onLinkHover management flow.
   */
  onLinkHoverHook: (
    element: ExcalidrawElement,
    linkText: string,
    view: ExcalidrawView,
    ea: ExcalidrawAutomate,
  ) => boolean = null;

  /**
   * If set, this callback is triggered, when the user clicks a link in the scene.
   * You can use this callback in case you want to do something additional when the onLinkClick event occurs.
   * This callback must return a boolean value.
   * In case you want to prevent the excalidraw onLinkClick action you must return false, it will stop the native excalidraw onLinkClick management flow.
   */
  onLinkClickHook: (
    element: ExcalidrawElement,
    linkText: string,
    event: MouseEvent,
    view: ExcalidrawView,
    ea: ExcalidrawAutomate,
  ) => boolean = null;

  /**
   * If set, this callback is triggered, when Excalidraw receives an onDrop event.
   * You can use this callback in case you want to do something additional when the onDrop event occurs.
   * This callback must return a boolean value.
   * In case you want to prevent the excalidraw onDrop action you must return false, it will stop the native excalidraw onDrop management flow.
   */
  onDropHook: (data: {
    ea: ExcalidrawAutomate;
    event: React.DragEvent<HTMLDivElement>;
    draggable: ObsidianDraggable; //Obsidian draggable object
    type: "file" | "text" | "unknown";
    payload: {
      files: TFile[]; //TFile[] array of dropped files
      text: string; //string
    };
    excalidrawFile: TFile; //the file receiving the drop event
    view: ExcalidrawView; //the excalidraw view receiving the drop
    pointerPosition: { x: number; y: number }; //the pointer position on canvas at the time of drop
  }) => boolean = null;

  /**
   * If set, this callback is triggered, when Excalidraw receives an onPaste event.
   * You can use this callback in case you want to do something additional when the
   * onPaste event occurs.
   * This callback must return a boolean value.
   * In case you want to prevent the excalidraw onPaste action you must return false,
   * it will stop the native excalidraw onPaste management flow.
   */
  onPasteHook: (data: {
    ea: ExcalidrawAutomate;
    payload: ClipboardData;
    event: ClipboardEvent;
    excalidrawFile: TFile; //the file receiving the paste event
    view: ExcalidrawView; //the excalidraw view receiving the paste
    pointerPosition: { x: number; y: number }; //the pointer position on canvas
  }) => boolean = null;

  /**
   * If set, this callback is triggered when a image is being saved in Excalidraw.
   * You can use this callback to customize the naming and path of pasted images to avoid
   * default names like "Pasted image 123147170.png" being saved in the attachments folder,
   * and instead use more meaningful names based on the Excalidraw file or other criteria,
   * plus save the image in a different folder.
   *
   * If the function returns null or undefined, the normal Excalidraw operation will continue
   * with the excalidraw generated name and default path.
   * If a filepath is returned, that will be used. Include the full Vault filepath and filename
   * with the file extension.
   * The currentImageName is the name of the image generated by excalidraw or provided during paste.
   *
   * @param data - An object containing the following properties:
   *   @property {string} [currentImageName] - Default name for the image.
   *   @property {string} drawingFilePath - The file path of the Excalidraw file where the image is being used.
   *
   * @returns {string} - The new filepath for the image including full vault path and extension.
   *
   * Example usage:
   * ```
   * onImageFilePathHook: (data) => {
   *   const { currentImageName, drawingFilePath } = data;
   *   // Generate a new filepath based on the drawing file name and other criteria
   *   const ext = currentImageName.split('.').pop();
   *   return `${drawingFileName} - ${currentImageName || 'image'}.${ext}`;
   * }
   * ```
   */
  onImageFilePathHook: (data: {
    currentImageName: string; // Excalidraw generated name of the image, or the name received from the file system.
    drawingFilePath: string; // The full filepath of the Excalidraw file where the image is being used.
  }) => string | null = null;

  /**
   * If set, this callback is triggered when the Excalidraw image is being exported to
   * .svg, .png, or .excalidraw.
   * You can use this callback to customize the naming and path of the images. This allows
   * you to place images into an assets folder.
   *
   * If the function returns null or undefined, the normal Excalidraw operation will continue
   * with the currentImageName and in the same folder as the Excalidraw file
   * If a filepath is returned, that will be used. Include the full Vault filepath and filename
   * with the file extension.
   * If the new folder path does not exist, excalidraw will create it - you don't need to worry about that.
   * ⚠️⚠️If an image already exists on the path, that will be overwritten. When returning
   * your own image path, you must take care of unique filenames (if that is a requirement) ⚠️⚠️
   * The current image name is the name generated by Excalidraw:
   * - my-drawing.png
   * - my-drawing.svg
   * - my-drawing.excalidraw
   * - my-drawing.dark.svg
   * - my-drawing.light.svg
   * - my-drawing.dark.png
   * - my-drawing.light.png
   *
   * @param data - An object containing the following properties:
   *   @property {string} exportFilepath - Default export filepath for the image.
   *   @property {string} exportExtension - The file extension of the export (e.g., .dark.svg, .png, .excalidraw).
   *   @property {string} excalidrawFile - TFile: The Excalidraw file being exported.
   *   @property {string} oldExcalidrawPath - If action === "move" The old path of the Excalidraw file, else undefined
   *   @property {string} action - The action being performed: "export", "move", or "delete". move and delete reference the change to the Excalidraw file.
   *
   * @returns {string} - The new filepath for the image including full vault path and extension.
   *
   * Example usage:
   * ```
   * onImageFilePathHook: (data) => {
   *   const { currentImageName, drawingFilePath, frontmatter } = data;
   *   // Generate a new filepath based on the drawing file name and other criteria
   *   const ext = currentImageName.split('.').pop();
   *   if(frontmatter && frontmatter["my-custom-field"]) {
   *   }
   *   return `${drawingFileName} - ${currentImageName || 'image'}.${ext}`;
   * }
   * ```
   */
  onImageExportPathHook: (data: {
    exportFilepath: string; // Default export filepath for the image.
    exportExtension: string; // The file extension of the export (e.g., .dark.svg, .png, .excalidraw).
    excalidrawFile: TFile; // The Excalidraw file being exported.
    oldExcalidrawPath?: string; // The old path of the Excalidraw file, if it was moved/renamed.
    action: "export" | "move" | "delete";
  }) => string | null = null;

  /**
   * Excalidraw supports auto-export of Excalidraw files to .png, .svg, and .excalidraw formats.
   *
   * Auto-export of Excalidraw files can be controlled at multiple levels.
   * 1) In plugin settings where you can set up default auto-export applicable to all your Excalidraw files.
   * 2) However, if you do not want to auto-export every file, you can also control auto-export
   *    at the file level using the 'excalidraw-autoexport' frontmatter property.
   * 3) This hook gives you an additional layer of control over the auto-export process.
   *
   * This hook is triggered when an Excalidraw file is being saved.
   *
   * interface AutoexportConfig {
   *   png: boolean; // Whether to auto-export to PNG
   *   svg: boolean; // Whether to auto-export to SVG
   *   excalidraw: boolean; // Whether to auto-export to Excalidraw format
   *   theme: "light" | "dark" | "both"; // The theme to use for the export
   * }
   *
   * @param {Object} data - The data for the hook.
   * @param {AutoexportConfig} data.autoexportConfig - The current autoexport configuration.
   * @param {TFile} data.excalidrawFile - The Excalidraw file being auto-exported.
   * @returns {AutoexportConfig | null} - Return a modified AutoexportConfig to override the export behavior, or null to use the default.
   */
  onTriggerAutoexportHook: (data: {
    autoexportConfig: AutoexportConfig;
    excalidrawFile: TFile; // The Excalidraw file being auto-exported
  }) => AutoexportConfig | null = null;

  /**
   * If set, this callback is triggered when the scene changes in the target view.
   * You can use this to react to appState or element changes.
   * Any script can sign up for updates via this hook.
   * Because this hook fires extremely frequently (on every mouse move during drawing),
   * you MUST specify which appState keys you are interested in OR set trackElements to true.
   * If trackElements is falsy and appStateKeys is empty or undefined, the callback will NOT be triggered to prevent performance issues.
   * For sidepanel tabs, there is an additional filter feature: if triggerWhenInvisible is false,
   * the callback will only trigger when the sidepanel is visible and the tab is active.
   */
  onSceneChangeHook: {
    appStateKeys?: (keyof AppState)[];
    trackElements?: boolean;
    triggerWhenInvisible?: boolean;
    callback: (
      elements: readonly ExcalidrawElement[],
      appState: AppState,
      files: BinaryFiles,
      view: ExcalidrawView,
      ea: ExcalidrawAutomate,
    ) => void;
  } | null = null;

  /**
   * if set, this callback is triggered, when an Excalidraw file is opened
   * You can use this callback in case you want to do something additional when the file is opened.
   * This will run before the file level script defined in the `excalidraw-onload-script` frontmatter.
   */
  onFileOpenHook: (data: {
    ea: ExcalidrawAutomate;
    excalidrawFile: TFile; //the file being loaded
    view: ExcalidrawView;
  }) => Promise<void>;

  /**
   * if set, this callback is triggered, when an Excalidraw file is created
   * see also: https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/1124
   */
  onFileCreateHook: (data: {
    ea: ExcalidrawAutomate;
    excalidrawFile: TFile; //the file being created
    view: ExcalidrawView;
  }) => Promise<void>;

  /**
   * If set, this callback is triggered whenever the active canvas color changes.
   * @param {ExcalidrawAutomate} ea - The ExcalidrawAutomate instance.
   * @param {ExcalidrawView} view - The Excalidraw view.
   * @param {string} color - The new canvas color.
   */
  onCanvasColorChangeHook: (
    ea: ExcalidrawAutomate,
    view: ExcalidrawView, //the excalidraw view
    color: string,
  ) => void = null;

  /**
   * If set, this callback is triggered whenever a drawing is exported to SVG.
   * The string returned will replace the link in the exported SVG.
   * The hook is only executed if the link is to a file internal to Obsidian.
   * @param {Object} data - The data for the hook.
   * @param {string} data.originalLink - The original link in the SVG.
   * @param {string} data.obsidianLink - The Obsidian link in the SVG.
   * @param {TFile | null} data.linkedFile - The linked file in Obsidian.
   * @param {TFile} data.hostFile - The host file in Obsidian.
   * @returns {string} The updated link for the SVG.
   */
  onUpdateElementLinkForExportHook: (data: {
    originalLink: string;
    obsidianLink: string;
    linkedFile: TFile | null;
    hostFile: TFile;
  }) => string = null;

  /**
   * Utility function to generate EmbeddedFilesLoader object.
   * @param {boolean} [isDark] - Whether to use dark mode.
   * @returns {EmbeddedFilesLoader} The EmbeddedFilesLoader object.
   */
  getEmbeddedFilesLoader(isDark?: boolean): EmbeddedFilesLoader {
    return new EmbeddedFilesLoader(this.plugin, isDark);
  }

  /**
   * Utility function to generate ExportSettings object.
   * @param {boolean} withBackground - Whether to include the background in the export.
   * @param {boolean} withTheme - Whether to include the theme in the export.
   * @param {boolean} [isMask=false] - Whether the export is a mask.
   * @returns {ExportSettings} The ExportSettings object.
   */
  getExportSettings(
    withBackground: boolean,
    withTheme: boolean,
    isMask: boolean = false,
  ): ExportSettings {
    return { withBackground, withTheme, isMask };
  }

  /**
   * Gets elements whose rendered bounds intersect a scene area.
   *
   * @param elements - Elements to test, in scene stacking order.
   * @param area - Rectangle or element defining the scene area.
   * @param options - Optional margin, marker-frame, and binding expansion rules.
   * @returns Intersecting elements in their original stacking order.
   */
  getElementsInArea(
    elements: readonly ExcalidrawElement[],
    area: SceneArea,
    options: ElementsInAreaOptions = {},
  ): ExcalidrawElement[] {
    return this.getElementsIntersectionArea(elements, area, options);
  }

  /**
   * Gets elements whose rendered bounds intersect a scene area.
   *
   * @remarks
   * This explicit name is preferred for new code. `getElementsInArea()` remains
   * available as a backward-compatible alias and uses the same implementation.
   *
   * @param elements - Elements to test, in scene stacking order.
   * @param area - Rectangle or element defining the scene area.
   * @param options - Optional margin, marker-frame, and binding expansion rules.
   * @returns Intersecting elements in their original stacking order.
   */
  getElementsIntersectionArea(
    elements: readonly ExcalidrawElement[],
    area: SceneArea,
    options: ElementsInAreaOptions = {},
  ): ExcalidrawElement[] {
    return selectElementsIntersectionArea(elements, area, options);
  }

  /**
   * Gets the bounding box of the specified elements.
   * The bounding box is the box encapsulating all of the elements completely.
   * @param {ExcalidrawElement[]} elements - Array of elements to get the bounding box for.
   * @returns {{topX: number; topY: number; width: number; height: number}} The bounding box of the elements.
   */
  getBoundingBox(elements: readonly ExcalidrawElement[]): {
    topX: number;
    topY: number;
    width: number;
    height: number;
  } {
    const bb = getCommonBoundingBox(elements);
    return {
      topX: bb.minX,
      topY: bb.minY,
      width: bb.maxX - bb.minX,
      height: bb.maxY - bb.minY,
    };
  }

  /**
   * Gets elements grouped by the highest level groups.
   * @param {ExcalidrawElement[]} elements - Array of elements to group.
   * @returns {ExcalidrawElement[][]} Array of arrays of grouped elements.
   */
  getMaximumGroups(elements: ExcalidrawElement[]): ExcalidrawElement[][] {
    return getMaximumGroups(elements, arrayToMap(elements) as ElementsMap);
  }

  /**
   * Gets the largest element from a group.
   * Useful when a text element is grouped with a box, and you want to connect an arrow to the box.
   * @param {ExcalidrawElement[]} elements - Array of elements in the group.
   * @returns {ExcalidrawElement} The largest element in the group.
   */
  getLargestElement(elements: ExcalidrawElement[]): ExcalidrawElement {
    if (!elements || elements.length === 0) {
      return null;
    }
    let largestElement = elements[0];
    const getSize = (el: ExcalidrawElement): number => {
      return el.height * el.width;
    };
    let largetstSize = getSize(elements[0]);
    for (let i = 1; i < elements.length; i++) {
      const size = getSize(elements[i]);
      if (size > largetstSize) {
        largetstSize = size;
        largestElement = elements[i];
      }
    }
    return largestElement;
  }

  /**
   * Intersects an element with a line.
   * @param {ExcalidrawBindableElement} element - The element to intersect.
   * @param {readonly [number, number]} a - The start point of the line.
   * @param {readonly [number, number]} b - The end point of the line.
   * @param {number} [gap] - The gap between the element and the line.
   * @returns {Point[]} Array of intersection points (2 or 0).
   */
  intersectElementWithLine(
    element: ExcalidrawBindableElement,
    a: readonly [number, number],
    b: readonly [number, number],
    gap?: number,
  ): Point[] {
    return intersectElementWithLine(
      element,
      a as GlobalPoint,
      b as GlobalPoint,
      gap,
    );
  }

  /**
   * Gets the groupId for the group that contains all the elements, or null if such a group does not exist.
   * @param {ExcalidrawElement[]} elements - Array of elements to check.
   * @returns {string | null} The groupId or null if not found.
   */
  getCommonGroupForElements(elements: ExcalidrawElement[]): string {
    const groupId = elements
      .map((el) => el.groupIds)
      .reduce((prev, cur) => cur.filter((v) => prev.includes(v)));
    return groupId.length > 0 ? groupId[0] : null;
  }

  /**
   * This is a convenience method to get the release notes for the plugin.
   * @returns {Object} The release notes object.
   */
  getReleaseNotes(): { [k: string]: string } {
    return RELEASE_NOTES;
  }
  /**
   * Gets all the elements from elements[] that share one or more groupIds with the specified element.
   * @param {ExcalidrawElement} element - The element to check.
   * @param {ExcalidrawElement[]} elements - Array of elements to search.
   * @param {boolean} [includeFrameElements=false] - Whether to include frame elements in the search.
   * @returns {ExcalidrawElement[]} Array of elements in the same group as the specified element.
   */
  getElementsInTheSameGroupWithElement(
    element: ExcalidrawElement,
    elements: readonly ExcalidrawElement[],
    includeFrameElements: boolean = false,
  ): ExcalidrawElement[] {
    if (!element || !elements) {
      return [];
    }
    const container =
      element.type === "text" && element.containerId
        ? elements.filter((el) => el.id === element.containerId)
        : [];
    if (element.groupIds.length === 0) {
      if (includeFrameElements && element.type === "frame") {
        return this.getElementsInFrame(element, elements, true);
      }
      if (container.length === 1) {
        return [element, container[0]];
      }
      return [element];
    }

    const conditionFN =
      container.length === 1
        ? (el: ExcalidrawElement) =>
            el.groupIds.some((id) => element.groupIds.includes(id)) ||
            el === container[0]
        : (el: ExcalidrawElement) =>
            el.groupIds.some((id) => element.groupIds.includes(id));

    if (!includeFrameElements) {
      return elements.filter((el) => conditionFN(el));
    }
    //I use the set and the filter at the end to preserve scene layer seqeuence
    //adding frames could potentially mess up the sequence otherwise
    const elementIDs = new Set<string>();
    elements
      .filter((el) => conditionFN(el))
      .forEach((el) => {
        if (el.type === "frame") {
          this.getElementsInFrame(el, elements, true).forEach((el) =>
            elementIDs.add(el.id),
          );
        } else {
          elementIDs.add(el.id);
        }
      });
    return elements.filter((el) => elementIDs.has(el.id));
  }

  /**
   * Gets all the elements from elements[] that are contained in the specified frame.
   * @param {ExcalidrawElement} frameElement - The frame element.
   * @param {ExcalidrawElement[]} elements - Array of elements to search.
   * @param {boolean} [shouldIncludeFrame=false] - Whether to include the frame element in the result.
   * @returns {ExcalidrawElement[]} Array of elements contained in the frame.
   */
  getElementsInFrame(
    frameElement: ExcalidrawElement,
    elements: readonly ExcalidrawElement[],
    shouldIncludeFrame: boolean = false,
  ): ExcalidrawElement[] {
    if (!frameElement || !elements || frameElement.type !== "frame") {
      return [];
    }
    return elements.filter(
      (el) =>
        el.frameId === frameElement.id ||
        (shouldIncludeFrame && el.id === frameElement.id),
    );
  }

  /**
   * Sets the active script for the ScriptEngine.
   * @param {string} scriptName - The name of the active script.
   */
  activeScript: string = null;

  /**
   * Gets the script settings for the active script.
   * Saves settings in plugin settings, under the activeScript key.
   * @returns {Object} The script settings.
   */
  getScriptSettings(): object {
    if (!this.activeScript) {
      return null;
    }
    return this.plugin.settings.scriptEngineSettings[this.activeScript] ?? {};
  }

  /**
   * Sets the script settings for the active script.
   * @param {Object} settings - The script settings to set.
   * @returns {Promise<void>} Promise resolving when the settings are saved.
   */
  async setScriptSettings(settings: Record<string, unknown>): Promise<void> {
    if (!this.activeScript) {
      return null;
    }
    this.plugin.settings.scriptEngineSettings[this.activeScript] = settings;
    await this.plugin.saveSettings();
    this.plugin.refreshSettingsTab();
  }

  public setScriptSettingValue(key: string, value: ScriptSettingValue): void {
    const settings = ensureActiveScriptSettingsObject(this);
    if (!settings) {
      return;
    }
    settings[key] = value;
  }

  public getScriptSettingValue(
    key: string,
    defaultValue: ScriptSettingValue,
  ): ScriptSettingValue {
    const settings = ensureActiveScriptSettingsObject(this);
    if (!settings) {
      return defaultValue;
    }
    return settings[key] ?? defaultValue;
  }

  public async saveScriptSettings(): Promise<void> {
    ensureActiveScriptSettingsObject(this);
    await this.plugin.saveSettings();
    this.plugin.refreshSettingsTab();
  }

  /**
   * Opens a file in a new workspace leaf or reuses an existing adjacent leaf depending on Excalidraw Plugin Settings.
   * @param {TFile} file - The file to open.
   * @param {OpenViewState} [openState] - The open state for the file.
   * @returns {WorkspaceLeaf} The new or adjacent workspace leaf.
   */
  openFileInNewOrAdjacentLeaf(
    file: TFile,
    openState?: OpenViewState,
  ): WorkspaceLeaf {
    if (!file || !(file instanceof TFile)) {
      return null;
    }
    if (!this.targetView) {
      return null;
    }

    const { leaf } = openLeaf({
      plugin: this.plugin,
      fnGetLeaf: () => getNewOrAdjacentLeaf(this.plugin, this.targetView.leaf),
      file,
      openState: openState ?? { active: true },
    });
    return leaf;
  }

  /**
   * Measures the size of the specified text based on current style settings.
   * @param {string} text - The text to measure.
   * @returns {{width: number; height: number}} The width and height of the text.
   */
  measureText(text: string): { width: number; height: number } {
    const size = _measureText(
      text,
      this.style.fontSize,
      this.style.fontFamily,
      getLineHeight(this.style.fontFamily),
    );
    return { width: size.w ?? 0, height: size.h ?? 0 };
  }

  /**
   * Returns the size of the image element at 100% (i.e. the original size), or undefined if the data URL is not available.
   * @param {ExcalidrawImageElement} imageElement - The image element from the active scene on targetView.
   * @param {boolean} [shouldWaitForImage=false] - Whether to wait for the image to load before returning the size.
   * @returns {Promise<{width: number; height: number}>} Promise resolving to the original size of the image.
   */
  async getOriginalImageSize(
    imageElement: ExcalidrawImageElement,
    shouldWaitForImage: boolean = false,
  ): Promise<{ width: number; height: number }> {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "getOriginalImageSize()");
      return null;
    }
    if (!imageElement || imageElement.type !== "image") {
      errorMessage(
        "Please provide a single image element as input",
        "getOriginalImageSize()",
      );
      return null;
    }
    const ef = this.targetView.excalidrawData.getFile(imageElement.fileId);
    if (!ef) {
      errorMessage(
        "Please provide a single image element as input",
        "getOriginalImageSize()",
      );
      return null;
    }
    const isDark = this.getExcalidrawAPI().getAppState().theme === "dark";
    let dataURL = ef.getImage(isDark);
    if (!dataURL && !shouldWaitForImage) {
      return;
    }
    if (!dataURL) {
      let watchdog = 0;
      while (!dataURL && watchdog < 50) {
        await sleep(100);
        dataURL = ef.getImage(isDark);
        watchdog++;
      }
      if (!dataURL) {
        return;
      }
    }
    return await getImageSize(dataURL);
  }

  /**
   * Resets the image to its original aspect ratio.
   * If the image is resized then the function returns true.
   * If the image element is not in EA (only in the view), then if image is resized, the element is copied to EA for Editing using copyViewElementsToEAforEditing([imgEl]).
   * Note you need to run await ea.addElementsToView(false); to add the modified image to the view.
   * @param {ExcalidrawImageElement} imgEl - The EA image element to be resized.
   * @returns {Promise<boolean>} Promise resolving to true if the image was changed, false otherwise.
   */
  async resetImageAspectRatio(imgEl: ExcalidrawImageElement): Promise<boolean> {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "resetImageAspectRatio()");
      return null;
    }

    let originalArea;
    let originalAspectRatio;
    if (imgEl.crop) {
      originalArea = imgEl.width * imgEl.height;
      originalAspectRatio = imgEl.crop.width / imgEl.crop.height;
    } else {
      const size = await this.getOriginalImageSize(imgEl, true);
      if (!size) {
        return false;
      }
      originalArea = imgEl.width * imgEl.height;
      originalAspectRatio = size.width / size.height;
    }
    const newWidth = Math.sqrt(originalArea * originalAspectRatio);
    const newHeight = Math.sqrt(originalArea / originalAspectRatio);
    const centerX = imgEl.x + imgEl.width / 2;
    const centerY = imgEl.y + imgEl.height / 2;

    if (newWidth !== imgEl.width || newHeight !== imgEl.height) {
      if (!this.getElement(imgEl.id)) {
        this.copyViewElementsToEAforEditing([imgEl]);
      }
      const eaEl = this.getElement(imgEl.id);
      eaEl.width = newWidth;
      eaEl.height = newHeight;
      eaEl.x = centerX - newWidth / 2;
      eaEl.y = centerY - newHeight / 2;
      return true;
    }
    return false;
  }

  /**
   * Verifies if the plugin version is greater than or equal to the required version.
   * Excample usage in a script: if (!ea.verifyMinimumPluginVersion("1.5.20")) { console.error("Please update the Excalidraw Plugin to the latest version."); return; }
   * @param {string} requiredVersion - The required plugin version.
   * @returns {boolean} True if the plugin version is greater than or equal to the required version, false otherwise.
   */
  verifyMinimumPluginVersion(requiredVersion: string): boolean {
    return verifyMinimumPluginVersion(requiredVersion);
  }

  /**
   * Checks if the provided view is an instance of ExcalidrawView.
   * @param {ExcalidrawView | null | undefined} view - The view to check.
   * @returns {boolean} True if the view is an instance of ExcalidrawView, false otherwise.
   */
  isExcalidrawView(view: ExcalidrawView | null | undefined): boolean {
    return view instanceof ExcalidrawView;
  }

  /**
   * Toggles an Excalidraw-backed view between the native Excalidraw and Markdown representations.
   *
   * The supplied view is the authority for the transition; this method does not depend on the
   * workspace's currently active leaf or the command palette. Markdown views are accepted only
   * when their file is an Excalidraw file. Excalidraw compatibility-mode views are left unchanged.
   *
   * @param {View} view - The ExcalidrawView or MarkdownView to toggle.
   * @returns {Promise<View | null>} The replacement view after a successful toggle, or null when
   * the supplied view is not a live Excalidraw-backed view that can be toggled.
   */
  public async toggleViewMode(view: View): Promise<View | null> {
    if (view instanceof ExcalidrawView) {
      const file = view.file;
      const leaf = view.leaf;
      if (
        !file ||
        !leaf ||
        leaf.view !== view ||
        view.compatibilityMode ||
        !this.isExcalidrawFile(file)
      ) {
        return null;
      }

      const preserveInactive = this.plugin.app.workspace.getMostRecentLeaf() !== leaf;
      await view.openAsMarkdown(
        preserveInactive ? { focus: false } : undefined,
        preserveInactive ? false : undefined,
      );
      return leaf.view instanceof MarkdownView ? leaf.view : null;
    }

    if (!(view instanceof MarkdownView)) {
      return null;
    }

    const file = view.file;
    const leaf = view.leaf;
    if (
      !file ||
      !leaf ||
      leaf.view !== view ||
      !this.isExcalidrawFile(file)
    ) {
      return null;
    }

    await view.save();
    this.plugin.excalidrawFileModes[leaf.id || file.path] =
      VIEW_TYPE_EXCALIDRAW;
    const preserveInactive = this.plugin.app.workspace.getMostRecentLeaf() !== leaf;
    await setExcalidrawView(
      leaf,
      preserveInactive ? { active: false, focus: false } : undefined,
    );
    return leaf.view instanceof ExcalidrawView ? leaf.view : null;
  }

  /**
   * Sets the selection in the view.
   * @param {ExcalidrawElement[] | string[]} elements - Array of elements or element IDs to select.
   */
  selectElementsInView(elements: ExcalidrawElement[] | string[]): void {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "selectElementsInView()");
      return;
    }
    if (!elements || elements.length === 0) {
      return;
    }
    const API: ExcalidrawImperativeAPI = this.getExcalidrawAPI();
    if (typeof elements[0] === "string") {
      const els = this.getViewElements().filter((el) =>
        (elements as string[]).includes(el.id),
      );
      API.selectElements(els);
    } else {
      API.selectElements(elements as ExcalidrawElement[]);
    }
  }

  /**
   * Generates a random 8-character long element ID.
   * @returns {string} The generated element ID.
   */
  generateElementId(): string {
    return nanoid();
  }

  /**
   * Clones the specified element with a new ID for insertion as a genuine duplicate.
   * Do not use this to edit an existing scene element; use
   * `copyViewElementsToEAforEditing()` and retrieve the workbench copy by its
   * original ID instead.
   * @param {ExcalidrawElement} element - The element to clone.
   * @returns {ExcalidrawElement} The cloned element with a new ID.
   */
  cloneElement(element: ExcalidrawElement): ExcalidrawElement {
    const newEl = JSON.parse(JSON.stringify(element)) as Mutable<ExcalidrawElement>;
    newEl.id = nanoid();
    return newEl;
  }

  /**
   * Clones an array of Excalidraw elements or a clipboard string.
   * Ensures that relationships (containers, bound elements, groups, bindings)
   * are correctly remapped to the newly generated IDs.
   *
   * @param {ExcalidrawElement[] | string} elementsOrClipboard - The elements array or Excalidraw clipboard string.
   * @returns {ExcalidrawElement[]} An array of cloned elements with new IDs and updated relationships.
   */
  cloneElements(
    elementsOrClipboard: ExcalidrawElement[] | string,
  ): ExcalidrawElement[] {
    let elements: ExcalidrawElement[] = [];

    // 1. Parse the input
    if (typeof elementsOrClipboard === "string") {
      try {
        // Matches the envelope serializeAsClipboardJSON()/actionCopy produce
        // upstream (packages/excalidraw/clipboard.ts): {type: "excalidraw/clipboard",
        // elements, files}. The bare-array branch below is this method's own
        // convenience for a plain JSON-stringified element array, not an
        // Excalidraw-produced format.
        const parsed = JSON.parse(elementsOrClipboard) as
          | { type: string; elements: ExcalidrawElement[] }
          | ExcalidrawElement[];
        if (
          !Array.isArray(parsed) &&
          parsed.type === "excalidraw/clipboard" &&
          Array.isArray(parsed.elements)
        ) {
          elements = parsed.elements;
        } else if (Array.isArray(parsed)) {
          elements = parsed;
        } else {
          throw new Error("Invalid clipboard string format.");
        }
      } catch (e) {
        console.error("Failed to parse Excalidraw clipboard string:", e);
        return [];
      }
    } else if (Array.isArray(elementsOrClipboard)) {
      elements = elementsOrClipboard;
    } else {
      console.error(
        "Invalid input. Expected array of elements or clipboard string.",
      );
      return [];
    }

    if (!elements || elements.length === 0) {
      return [];
    }

    // 2. Create ID mappings
    const idMap = new Map<string, string>();
    const groupMap = new Map<string, string>();

    // Pre-generate new IDs for elements and groups
    elements.forEach((el) => {
      idMap.set(el.id, nanoid());

      if (el.groupIds && Array.isArray(el.groupIds)) {
        el.groupIds.forEach((groupId: string) => {
          if (!groupMap.has(groupId)) {
            groupMap.set(groupId, nanoid());
          }
        });
      }
    });

    // 3. Clone and remap relationships
    // Deep-cloned elements are probed for relationship fields (containerId,
    // startBinding, endBinding) that only exist on some ExcalidrawElement
    // union members -- widened here so the generic remap logic below can
    // read/write them regardless of which variant a given element actually is.
    type ClonedElementDraft = Mutable<ExcalidrawElement> & {
      containerId?: string | null;
      startBinding?: FixedPointBinding | null;
      endBinding?: FixedPointBinding | null;
    };
    const clonedElements: ExcalidrawElement[] = elements.map((el) => {
      // Deep clone the element
      const newEl = JSON.parse(JSON.stringify(el)) as ClonedElementDraft;

      // Update element ID
      newEl.id = idMap.get(el.id)!;

      // Remap Group IDs
      if (newEl.groupIds && Array.isArray(newEl.groupIds)) {
        newEl.groupIds = newEl.groupIds.map(
          (groupId: string) => groupMap.get(groupId) || groupId,
        );
      }

      // Remap Container ID (e.g., text inside a rectangle)
      if (newEl.containerId && idMap.has(newEl.containerId)) {
        newEl.containerId = idMap.get(newEl.containerId);
      }

      // Remap Bound Elements (e.g., the rectangle holding the text, or arrows attached to a shape)
      if (newEl.boundElements && Array.isArray(newEl.boundElements)) {
        newEl.boundElements = newEl.boundElements.map(
          (bound: BoundElement) => ({
            ...bound,
            id: idMap.get(bound.id) || bound.id, // Fallback to original ID if bound element wasn't cloned
          }),
        );
      }

      // Remap Arrow Start Binding
      if (newEl.startBinding && idMap.has(newEl.startBinding.elementId)) {
        newEl.startBinding = {
          ...newEl.startBinding,
          elementId: idMap.get(newEl.startBinding.elementId),
        };
      }

      // Remap Arrow End Binding
      if (newEl.endBinding && idMap.has(newEl.endBinding.elementId)) {
        newEl.endBinding = {
          ...newEl.endBinding,
          elementId: idMap.get(newEl.endBinding.elementId),
        };
      }

      // Remap Frame ID
      if (newEl.frameId && idMap.has(newEl.frameId)) {
        newEl.frameId = idMap.get(newEl.frameId);
      }

      return newEl;
    });

    return clonedElements;
  }

  /**
   * Moves the specified element to a specific position in the z-index.
   * * Operates directly on the Excalidraw Scene in targetView, not through ExcalidrawAutomate elements.
   * @param {string} elementId - The ID of the element to move.
   * @param {number} newZIndex - The new z-index position for the element.
   */
  moveViewElementToZIndex(elementId: string, newZIndex: number): void {
    if (!this.targetView || !this.targetView?._loaded) {
      errorMessage("targetView not set", "moveViewElementToZIndex()");
      return;
    }
    const API = this.getExcalidrawAPI();
    const elements = this.getViewElements() as Mutable<ExcalidrawElement>[];
    const elementToMove = elements.filter(
      (el: ExcalidrawElement) => el.id === elementId,
    );
    if (elementToMove.length === 0) {
      errorMessage(
        `Element (id: ${elementId}) not found`,
        "moveViewElementToZIndex",
      );
      return;
    }
    if (newZIndex >= elements.length) {
      API.bringToFront(elementToMove);
      return;
    }
    if (newZIndex < 0) {
      API.sendToBack(elementToMove);
      return;
    }

    const oldZIndex = elements.indexOf(elementToMove[0]);
    elements.splice(newZIndex, 0, elements.splice(oldZIndex, 1)[0]);
    this.targetView.updateScene({
      elements,
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
  }

  /**
   * Converts a hex color string to an RGB array.
   * @deprecated Use getCM / ColorMaster instead.
   * @param {string} color - The hex color string.
   * @returns {number[]} The RGB array.
   */
  hexStringToRgb(color: string): number[] {
    const res = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
    return [parseInt(res[1], 16), parseInt(res[2], 16), parseInt(res[3], 16)];
  }

  /**
   * Converts an RGB array to a hex color string.
   * @deprecated Use getCM / ColorMaster instead.
   * @param {number[]} color - The RGB array.
   * @returns {string} The hex color string.
   */
  rgbToHexString(color: number[]): string {
    const cm = CM({ r: color[0], g: color[1], b: color[2] });
    return cm.stringHEX({ alpha: false });
  }

  /**
   * Converts an HSL array to an RGB array.
   * @deprecated Use getCM / ColorMaster instead.
   * @param {number[]} color - The HSL array.
   * @returns {number[]} The RGB array.
   */
  hslToRgb(color: number[]): number[] {
    const cm = CM({ h: color[0], s: color[1], l: color[2] });
    return [cm.red, cm.green, cm.blue];
  }

  /**
   * Converts an RGB array to an HSL array.
   * @deprecated Use getCM / ColorMaster instead.
   * @param {number[]} color - The RGB array.
   * @returns {number[]} The HSL array.
   */
  rgbToHsl(color: number[]): number[] {
    const cm = CM({ r: color[0], g: color[1], b: color[2] });
    return [cm.hue, cm.saturation, cm.lightness];
  }

  /**
   * Converts a color name to a hex color string.
   * @param {string} color - The color name.
   * @returns {string} The hex color string.
   */
  colorNameToHex(color: string): string {
    if (COLOR_NAMES.has(color.toLowerCase().trim())) {
      return COLOR_NAMES.get(color.toLowerCase().trim());
    }
    return color.trim();
  }

  /**
   * Creates a ColorMaster object for manipulating colors.
   * @param {TInput} color - The color input.
   * @returns {ColorMaster} The ColorMaster object.
   */
  getCM(color: TInput): ColorMaster {
    if (!color) {
      log(
        "Creates a CM object. Visit http" +
          "s://github." +
          "com/lbragile/ColorMaster for documentation.",
      );
      return;
    }
    if (typeof color === "string") {
      color = this.colorNameToHex(color);
    }

    const cm = CM(color);
    //ColorMaster converts #FFFFFF00 to #FFFFFF, which is not what we want
    //same is true for rgba and hsla transparent colors
    if (isColorStringTransparent(color as string)) {
      return cm.alphaTo(0);
    }
    return cm;
  }

  /**
   * Get color palette for scene. If no palette is found, returns default Excalidraw color palette.
   * @param {("canvasBackground"|"elementBackground"|"elementStroke")} palette - The palette type.
   * @returns {([string, string, string, string, string][] | string[])} The color palette.
   */
  getViewColorPalette(
    palette: "canvasBackground" | "elementBackground" | "elementStroke",
  ): (string[] | string)[] {
    return getViewColorPalette(palette, this.targetView);
  }

  /**
   * Opens a palette popover anchored to the provided element and resolves with the selected color.
   * @param {HTMLElement} anchorElement - The element to anchor the popover to.
   * @param {"canvasBackground"|"elementBackground"|"elementStroke"} palette - Which palette to show.
   * @param {boolean} [includeSceneColors=true] - Whether to include scene stroke/background colors in the palette.
   * @returns {Promise<string|null>} Selected color or null if cancelled.
   * example usage:
   * const selected = await ea.showColorPicker(button.buttonEl, "elementStroke");
   * if(selected) {
   *   console.log("User selected color: " + selected);
   * } else {
   *   console.log("User cancelled color selection");
   * }
   */
  public async showColorPicker(
    anchorElement: HTMLElement,
    palette: "canvasBackground" | "elementBackground" | "elementStroke",
    includeSceneColors: boolean = true,
  ): Promise<string | null> {
    return showColorPicker(
      palette,
      anchorElement,
      this.targetView,
      includeSceneColors,
    );
  }

  /**
   * Gets the PolyBool class from https://github.com/velipso/polybooljs.
   * @returns {PolyBool} The PolyBool class.
   */
  getPolyBool(): typeof PolyBool {
    const defaultEpsilon = 0.0000000001;
    PolyBool.epsilon(defaultEpsilon);

    if ("buildLog" in PolyBool) {
      PolyBool.buildLog(false);
    }
    return PolyBool;
  }

  /**
   * Appends editable SVG geometry and text (including plain HTML labels) synchronously. Does not insert
   * into a view or save. Fatal errors leave existing workbench elements untouched;
   * supported portions of limited SVG features import with a diagnostic notice.
   * Unsupported colors use the SVG's current color or black with a notice.
   * @param {string} svgString - The SVG string to import.
   * @returns True for a completed conversion (including a transparent/empty SVG),
   * false for malformed, unsafe or excessive input. See the SVG converter support
   * matrix for approximations and deliberately omitted unsupported features.
   */
  importSVG(svgString: string): boolean {
    const res: ConversionResult = svgToExcalidraw(svgString, {
      measureText: (text, fontSize, fontFamily, lineHeight) => {
        const { w, h } = _measureText(text, fontSize, fontFamily, lineHeight);
        return { width: w, height: h };
      },
    });
    if (res.hasErrors) {
      new Notice(`${t("SVG_IMPORT_ERROR")}\n${res.errors}`);
      return false;
    }
    this.copyViewElementsToEAforEditing(res.content);
    if (res.warnings.length) {
      const messages = {
        compositing: "SVG_IMPORT_COMPOSITING",
        stroke: "SVG_IMPORT_STROKE",
        paint: "SVG_IMPORT_PAINT",
        text: "SVG_IMPORT_TEXT",
        unsupported: "SVG_IMPORT_UNSUPPORTED",
        css: "SVG_IMPORT_CSS",
        viewport: "SVG_IMPORT_VIEWPORT",
      } as const;
      new Notice(`${t("SVG_IMPORT_WARNING")}\n${res.warnings.map(warning => t(messages[warning])).join("\n")}`, 10000);
    }
    return true;
  }

  /**
   * Synchronously appends one installed Lucide icon as grouped editable elements.
   * Works without a view; never clears, inserts, saves, or changes EA style/images.
   * Coordinates are the nominal viewport origin; size is its longest side (96 by
   * default), preserving source aspect ratio/padding. Stroke width scales with size
   * unless explicitly supplied in final scene units. Color/roughness/opacity default
   * to this EA's style. Throws before appending on invalid input, empty conversion,
   * or omitted geometry. Nonfatal native approximations are returned as warning codes.
   * @returns The canonical name, fresh outer group, every member ID and nominal viewport.
   */
  addLucideIcon(options: LucideIconOptions): LucideIconResult {
    const prepared = prepareLucideIcon(options, {
      strokeColor: this.style.strokeColor, roughness: this.style.roughness,
      opacity: this.style.opacity,
    });
    this.copyViewElementsToEAforEditing(prepared.elements);
    return prepared.result;
  }

  /**
   * Returns CodeMirror 6 constructor classes and utilities for creating advanced embedded editors.
   * Includes EditorView, EditorState, keymap, history, LRLanguage, Tree, and NodeType.
   * Useful when building custom sidepanels or modals that require rich text editing features.
   * @returns {Object} An object containing CodeMirror 6 and Lezer classes/functions.
   */
  public getCM6(): {
    EditorView: typeof EditorView;
    EditorState: typeof EditorState;
    keymap: typeof keymap;
    defaultKeymap: typeof defaultKeymap;
    history: typeof history;
    historyKeymap: typeof historyKeymap;
    LRLanguage: typeof LRLanguage;
  } {
    return {
      EditorView,
      EditorState,
      keymap,
      defaultKeymap,
      history,
      historyKeymap,
      LRLanguage,
    };
  }

  /**
   * Returns the pre-configured CodeMirror 6 extensions used by Excalidraw's native LaTeX editor.
   * Includes the internal math parser required to trick 'obsidian-latex-suite' into thinking
   * it is operating inside a math block, along with standard history and default keymaps.
   * @returns { (LRLanguage | Extension)[]} An array of CodeMirror 6 extensions ready to be passed to EditorState.create().
   */
  public getMathEditorExtensions(): (LRLanguage | Extension)[] {
    const minimalSetup = [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
    ];

    const language = LRLanguage.define({ parser: mathParser });
    const extensions = [
      obsidian_module.editorLivePreviewField.init(() => false),
      EditorView.editorAttributes.of({ class: "multi-select-container" }),
      minimalSetup,
      language,
    ];

    const latexSuite = this.plugin.app.plugins.plugins[
      "obsidian-latex-suite"
    ] as LatexSuitePlugin;
    if (latexSuite?.editorExtensions) {
      extensions.push(latexSuite.editorExtensions);
    }

    return extensions;
  }

  /**
   * Destroys this EA once, first releasing registered external resources and
   * then clearing the ordinary EA state and references.
   */
  destroy(): void {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    const cleanups = this.cleanupCallbacks.reverse();
    this.cleanupCallbacks = [];
    cleanups.forEach(({ callback }) => {
      try {
        callback();
      } catch (error: unknown) {
        log("ExcalidrawAutomate cleanup failed", error);
      }
    });
    this.sidepanelTab?.close();
    const targetView = this.targetView;
    try {
      if (targetView?.getHookServer() === this) {
        targetView.setHookServer();
      }
    } catch {
      // The target view may already be past its unload lifecycle.
    }
    this.targetView = null;
    this.plugin = null;
    this.elementsDict = {};
    this.imagesDict = {};
    this.mostRecentMarkdownSVG = null;
    this.activeScript = null;
    this.style = {} as typeof this.style;
    this.canvas = {} as typeof this.canvas;
    this.colorPalette = {};
  }
}
