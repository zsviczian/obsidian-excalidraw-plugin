import { ExcalidrawAutomate } from "src/shared/ExcalidrawAutomate";
import { readFrameProperty, resolveThumbnailFrame } from "./frameMetadata";
import {
  BinaryFileData,
  DataURL,
  AppState,
  BinaryFiles,
} from "@zsviczian/excalidraw/types/excalidraw/types";
import type ExcalidrawPlugin from "src/core/main";
import { getTextMode } from "src/shared/TextMode";
import {
  ExcalidrawElement,
  ExcalidrawFrameElement,
  ExcalidrawTextElement,
  FileId,
  FixedPoint,
  FontString,
  Theme,
} from "@zsviczian/excalidraw/types/element/src/types";
import { normalizePath, TFile } from "obsidian";

import type ExcalidrawView from "src/view/ExcalidrawView";
import {
  IMAGE_TYPES,
  REG_LINKINDEX_INVALIDCHARS,
  THEME_FILTER,
  EXCALIDRAW_PLUGIN,
  getFontFamilyString,
  getLineHeight,
  measureText,
} from "src/constants/constants";
import {
  //debug,
  errorlog,
  getEmbeddedFilenameParts,
  getExportPadding,
  getLinkParts,
  getPNG,
  getSVG,
  isVersionNewerThanOther,
  scaleLoadedImage,
} from "src/utils/utils";
import { Mutable } from "@zsviczian/excalidraw/types/common/src/utility-types";
import { EmbeddedFilesLoader } from "src/shared/EmbeddedFileLoader";
import {
  ScriptSettingValue,
  SVGColorInfo,
} from "src/types/excalidrawAutomateTypes";
import {
  ExcalidrawData,
  getExcalidrawMarkdownHeaderSection,
  REG_LINKINDEX_HYPERLINK,
  REGEX_LINK,
} from "src/shared/ExcalidrawData";
import {
  getFrameBasedOnFrameNameOrId,
  sceneRemoveInternalLinks,
} from "./excalidrawViewUtils";
import { ScriptEngine } from "src/shared/Scripts";
import { ColorMap, FileData } from "src/types/embeddedFileLoaderTypes";
import { ExportSettings } from "src/types/exportUtilTypes";
import type { StrokeWidthKey } from "@zsviczian/excalidraw/types/common/src/constants";
import { URLs } from "src/constants/safeUrls";
import { getClippedArea } from "./clippedAreaGeometry";
import { getClippedAreaElements } from "./clippedAreaElements";
import type { DrawingExportArea } from "src/types/clippedAreaTypes";
import {
  cloneElement,
  estimateBounds,
  getElementsInArea,
} from "./excalidrawElementUtils";

export {
  cloneElement,
  estimateBounds,
  getBoundTextElementId,
  repositionElementsToCursor,
} from "./excalidrawElementUtils";

declare const PLUGIN_VERSION: string;

export function isSVGColorInfo(obj: ColorMap | SVGColorInfo): boolean {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "stroke" in obj &&
    "fill" in obj &&
    "mappedTo" in obj
  );
}

export function mergeColorMapIntoSVGColorInfo(
  colorMap: ColorMap,
  svgColorInfo: SVGColorInfo,
): SVGColorInfo {
  if (colorMap) {
    for (const key of Object.keys(colorMap)) {
      if (svgColorInfo.has(key)) {
        svgColorInfo.get(key).mappedTo = colorMap[key];
      }
    }
  }
  return svgColorInfo;
}
export function svgColorInfoToColorMap(svgColorInfo: SVGColorInfo): ColorMap {
  const colorMap: ColorMap = {};
  svgColorInfo.forEach((info, color) => {
    if (info.fill || info.stroke) {
      colorMap[color] = info.mappedTo;
    }
  });
  return colorMap;
}

//Remove identical key-value pairs from a ColorMap
export function filterColorMap(colorMap: ColorMap): ColorMap {
  return Object.fromEntries(
    Object.entries(colorMap).filter(
      ([key, value]) => key.toLocaleLowerCase() !== value?.toLocaleLowerCase(),
    ),
  );
}

export function updateOrAddSVGColorInfo(
  svgColorInfo: SVGColorInfo,
  color: string,
  info: { fill?: boolean; stroke?: boolean; mappedTo?: string },
): SVGColorInfo {
  const { fill, stroke, mappedTo } = info;
  color = color.toLocaleLowerCase();
  const colorData = svgColorInfo.get(color) || {
    mappedTo: color,
    fill: false,
    stroke: false,
  };
  if (fill !== undefined) {
    colorData.fill = fill;
  }
  if (stroke !== undefined) {
    colorData.stroke = stroke;
  }
  if (mappedTo !== undefined) {
    colorData.mappedTo = mappedTo;
  }
  return svgColorInfo.set(color, colorData);
}

export function getEmbeddedFileForImageElment(
  ea: ExcalidrawAutomate,
  el: ExcalidrawElement,
) {
  if (!ea.targetView || !ea.targetView?._loaded) {
    errorMessage("targetView not set", "getViewFileForImageElement()");
    return null;
  }

  if (!el || el.type !== "image") {
    errorMessage(
      "Must provide an image element as input",
      "getViewFileForImageElement()",
    );
    return null;
  }
  return ea.targetView?.excalidrawData?.getFile(el.fileId);
}

export function errorMessage(message: string, source: string): void {
  switch (message) {
    case "targetView not set":
      errorlog({
        where: "ExcalidrawAutomate",
        source,
        message:
          "targetView not set, or no longer active. Use setView before calling this function",
      });
      break;
    case "mobile not supported":
      errorlog({
        where: "ExcalidrawAutomate",
        source,
        message: "this function is not available on Obsidian Mobile",
      });
      break;
    default:
      errorlog({
        where: "ExcalidrawAutomate",
        source,
        message: message ?? "unknown error",
      });
  }
}

export function isImageOrPDFTransclusion(
  ea: ExcalidrawAutomate,
  text: string,
): boolean {
  const trimmed = text?.trim();
  if (!trimmed?.startsWith("![[") || !trimmed.endsWith("]]")) {
    return false;
  }

  const content = trimmed.slice(3, -2).trim();
  if (!content) {
    return false;
  }

  const path = content.split("|")[0]?.trim();
  if (!path) {
    return false;
  }

  if (/^[^#]*#page=\d*(&\w*=[^&]+){0,}&rect=\d*,\d*,\d*,\d*/.test(path)) {
    return true;
  }

  const [linkPath, subpath] = path.split("#");
  const extension = linkPath
    .substring(linkPath.lastIndexOf(".") + 1)
    .toLowerCase();
  if (IMAGE_TYPES.includes(extension) || extension === "pdf") {
    return true;
  }

  const sourcePath = ea.targetView?.file?.path;
  const file = sourcePath
    ? ea.plugin.app.metadataCache.getFirstLinkpathDest(linkPath, sourcePath)
    : null;

  if (!file) {
    return false;
  }

  return (
    IMAGE_TYPES.includes(file.extension.toLowerCase()) ||
    file.extension.toLowerCase() === "pdf" ||
    (ea.isExcalidrawFile(file) && !!subpath)
  );
}

export function isColorStringTransparent(color: string): boolean {
  const rgbaHslaTransparentRegex = /^(rgba|hsla)\(.*?,.*?,.*?,\s*0(\.0+)?\)$/i;
  const hexTransparentRegex = /^#[a-fA-F0-9]{6}00$/i;

  return (
    rgbaHslaTransparentRegex.test(color) || hexTransparentRegex.test(color)
  );
}

export function initExcalidrawAutomate(
  plugin: ExcalidrawPlugin,
): ExcalidrawAutomate {
  const ea = new ExcalidrawAutomate(plugin);
  window.ExcalidrawAutomate = ea;
  return ea;
}

export function normalizeLinePoints(
  points: [x: number, y: number][],
  //box: { x: number; y: number; w: number; h: number },
): number[][] {
  const p = [];
  const [x, y] = points[0];
  for (let i = 0; i < points.length; i++) {
    p.push([points[i][0] - x, points[i][1] - y]);
  }
  return p;
}

export function getLineBox(points: [x: number, y: number][]): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const [x1, y1, x2, y2] = estimateLineBound(points);
  return {
    x: x1,
    y: y1,
    w: x2 - x1, //Math.abs(points[points.length-1][0]-points[0][0]),
    h: y2 - y1, //Math.abs(points[points.length-1][1]-points[0][1])
  };
}

export function _measureText(
  newText: string,
  fontSize: number,
  fontFamily: ExcalidrawTextElement["fontFamily"],
  lineHeight: number,
): { w: number; h: number } {
  //following odd error with mindmap on iPad while synchornizing with desktop.
  if (!fontSize) {
    fontSize = 20;
  }
  if (!fontFamily) {
    fontFamily = 1;
    lineHeight = getLineHeight(fontFamily);
  }
  const metrics = measureText(
    newText,
    `${fontSize.toString()}px ${getFontFamilyString({ fontFamily })}` as FontString,
    lineHeight,
  );
  return { w: metrics.width, h: metrics.height };
}

type DrawingTemplateOverride = {
  file: TFile;
  current: () => boolean;
  scene?: ReturnType<ExcalidrawView["getScene"]>;
  loadAssets?: (data: ExcalidrawData, ids?: ReadonlySet<FileId>) => Promise<FileData[]>;
  mapLink?: (link: string, drawing: TFile) => string | null;
};

function getAreaFileIds(elements: readonly ExcalidrawElement[]): Set<FileId> {
  const ids = new Set<FileId>();
  for (const element of elements) {
    if (element.type === "image" && element.fileId) ids.add(element.fileId);
  }
  return ids;
}

function selectImageFiles(files: BinaryFiles, ids: ReadonlySet<FileId>): BinaryFiles {
  const selected: BinaryFiles = {};
  for (const id of ids) {
    if (files?.[id]) selected[id] = files[id];
  }
  return selected;
}

export async function getTemplate(
  plugin: ExcalidrawPlugin,
  fileWithPath: string,
  loadFiles: boolean = false,
  loader: EmbeddedFilesLoader,
  depth: number,
  convertMarkdownLinksToObsidianURLs: boolean = false,
  cliFileIdAllowList?: Set<FileId>, // #3004 -- CLI export may load only images needed by its preview policy
  drawingThumbnail = false,
  override?: DrawingTemplateOverride,
  exportPadding?: number,
): Promise<{
  elements: ExcalidrawElement[];
  appState: Partial<AppState>;
  frontmatter: string;
  files: BinaryFiles;
  hasSVGwithBitmap: boolean;
  plaintext: string; //markdown data above Excalidraw data and below YAML frontmatter
  thumbnailFrame?: ExportSettings["exportingFrame"];
  area?: DrawingExportArea;
  clippedAreaPadding?: number;
}> {
  const app = plugin.app;
  const vault = app.vault;
  const filenameParts = getEmbeddedFilenameParts(fileWithPath);
  const templatePath = normalizePath(filenameParts.filepath);
  const file = override?.file ?? app.metadataCache.getFirstLinkpathDest(templatePath, "");
  let hasSVGwithBitmap = false;
  if (!(file instanceof TFile)) {
    return { elements: [], appState: {}, frontmatter: "", files: {}, hasSVGwithBitmap, plaintext: "" };
  }

  const exportLinks = (elements: ExcalidrawElement[]): ExcalidrawElement[] => {
    if (override?.mapLink) {
      return elements.map(element => element.link ? { ...element, link: override.mapLink(element.link, file) } : element);
    }
    return convertMarkdownLinksToObsidianURLs ? updateElementLinksToObsidianLinks({ elements, hostFile: file }) : elements;
  };
  const checkCurrent = () => {
    if (override && !override.current()) throw new Error("Drawing changed during embed rendering");
  };
  const clippedAreaPadding = filenameParts.hasClippedArearef
    ? Math.max(0, filenameParts.padding ?? exportPadding ?? getExportPadding(plugin, file)) : undefined;
  const unavailable = (): Awaited<ReturnType<typeof getTemplate>> =>
    ({ elements: [], appState: {}, frontmatter: "", files: {}, hasSVGwithBitmap, plaintext: "" });
  if (override?.scene) {
    checkCurrent();
    const { elements, appState, files } = override.scene;
    const { area, content } = getDrawingReferenceContent(plugin, filenameParts, [...elements], clippedAreaPadding);
    if (filenameParts.hasClippedArearef && !area?.clip) return unavailable();
    return {
      ...unavailable(), elements: exportLinks(content), appState, area, clippedAreaPadding,
      files: area?.clip ? selectImageFiles(files, getAreaFileIds(content)) : files,
    };
  }
  const data = (await vault.read(file)).replaceAll("\r\n", "\n").replaceAll("\r", "\n");
  const excalidrawData = new ExcalidrawData(plugin);
  try {
    checkCurrent();
    if (file.extension === "excalidraw") {
      await excalidrawData.loadLegacyData(data, file);
      checkCurrent();
      const { elements, appState } = excalidrawData.scene;
      const marker = getMarkerFrameArea(getReferenceFrame(filenameParts, elements));
      const area = marker ?? getAreaReference(filenameParts, elements);
      if (filenameParts.hasClippedArearef && !area?.clip) return unavailable();
      const selected = marker ? getElementsInArea(elements, marker) :
        area ? getAreaElements(elements, area, filenameParts, clippedAreaPadding) : elements;
      const ids = area?.clip ? getAreaFileIds(selected) : undefined;
      if (area?.clip) excalidrawData.scene.elements = selected;
      if (override?.loadAssets && ids?.size !== 0) {
        excalidrawData.scene.files = {};
        for (const asset of await override.loadAssets(excalidrawData, ids)) {
          excalidrawData.scene.files[asset.id] = asset;
        }
        checkCurrent();
      }
      return {
        elements: exportLinks(selected),
        appState,
        area,
        clippedAreaPadding,
        frontmatter: "",
        files: ids ? selectImageFiles(excalidrawData.scene.files, ids) : excalidrawData.scene.files,
        hasSVGwithBitmap,
        plaintext: "",
      };
    }

    const textMode = getTextMode(data);
    await excalidrawData.loadData(data, file, textMode, override?.current);
    checkCurrent();

    let trimLocation = data.search(/^##? Text Elements$/m);
    if (trimLocation == -1) {
      trimLocation = data.search(/##? Drawing\n/);
    }

    let scene = excalidrawData.scene;
    const implicit = !(filenameParts.hasBlockref || filenameParts.hasSectionref) || filenameParts.blockref === "as-image";
    const thumbnail = drawingThumbnail && implicit ? resolveThumbnailFrame(scene.elements, readFrameProperty(data)) : null;

    const { area, content } = getDrawingReferenceContent(plugin, filenameParts, scene.elements, clippedAreaPadding);
    if (filenameParts.hasClippedArearef && !area?.clip) return unavailable();
    let groupElements = content;

    if (filenameParts.hasTaskbone) {
      groupElements = groupElements.filter(
        (el) =>
          el.type === "freedraw" ||
          (el.type === "image" &&
            !plugin.isExcalidrawFile(excalidrawData.getFile(el.fileId)?.file)),
      );
    }

    let fileIDWhiteList: Set<FileId>;

    const assetElements = thumbnail && override?.loadAssets ? getElementsInArea(groupElements, thumbnail) : groupElements;
    if (area?.clip || assetElements.length < scene.elements.length) {
      fileIDWhiteList = getAreaFileIds(assetElements);
    }

    if (cliFileIdAllowList) {
      // #3004: intersect with existing group/frame filters; never broaden the loader scope.
      fileIDWhiteList = new Set(fileIDWhiteList ? [...fileIDWhiteList].filter(id => cliFileIdAllowList.has(id)) : cliFileIdAllowList);
    }

    // This is a private export snapshot. Limit the loader's equation, Mermaid,
    // Markdown image and sizing passes to the same elements as the renderer.
    if (area?.clip) scene.elements = groupElements;
    if (loadFiles && !(area?.clip && fileIDWhiteList.size === 0)) {
      const addFiles = (fileArray: FileData[]) => {
        if (!fileArray?.length) return;
        for (const f of fileArray) {
          if (f.hasSVGwithBitmap) hasSVGwithBitmap = true;
          excalidrawData.scene.files[f.id] = {
            mimeType: f.mimeType,
            id: f.id,
            dataURL: f.dataURL,
            created: f.created,
          };
        }
        scene = scaleLoadedImage(excalidrawData.scene, fileArray).scene;
      };
      if (override?.loadAssets) {
        excalidrawData.scene.files = {};
        addFiles(await override.loadAssets(excalidrawData, fileIDWhiteList));
        checkCurrent();
      } else {
        await loader.loadSceneFiles({
          excalidrawData, addFiles, depth, fileIDWhiteList,
          validationConcurrency: loader.beforeFileRead ? 1 : undefined,
        });
      }
    }

    const filehead = getExcalidrawMarkdownHeaderSection(data); // data.substring(0, trimLocation);
    const files = fileIDWhiteList && (area?.clip || Object.keys(scene.files).length > fileIDWhiteList.size)
      ? selectImageFiles(scene.files, fileIDWhiteList) : scene.files;

    const frontmatter = filehead.match(/^---\n.*\n---\n/ms)?.[0] ?? filehead;
    return {
      elements: exportLinks(groupElements),
      appState: scene.appState,
      frontmatter,
      plaintext:
        frontmatter !== filehead
          ? (filehead.split(/^---\n.*\n---\n/ms)?.[1] ?? "")
          : "",
      files,
      hasSVGwithBitmap,
      thumbnailFrame: thumbnail ? { ...thumbnail, isDeleted: false } : undefined,
      area,
      clippedAreaPadding,
    };
  } finally {
    excalidrawData.destroy();
  }
}

function getDrawingReferenceContent(
  plugin: ExcalidrawPlugin,
  reference: ReturnType<typeof getEmbeddedFilenameParts>,
  elements: ExcalidrawElement[],
  clippedPadding?: number,
) {
  const area = getAreaReference(reference, elements);
  if (area) return { area, content: getAreaElements(elements, area, reference, clippedPadding) };
  const id = reference.blockref ?? reference.sectionref;
  if (reference.hasGroupref) {
    const anchor = reference.hasSectionref
      ? getTextElementsMatchingQuery(elements, [`# ${id}`], true)[0]
      : elements.find(element => element.id === id);
    if (anchor) return { area, content: plugin.ea.getElementsInTheSameGroupWithElement(anchor, elements, true) };
  }
  if (reference.hasClippedFrameref || (reference.hasFrameref && id !== "")) {
    const frame = getReferenceFrame(reference, elements);
    const marker = getMarkerFrameArea(frame);
    if (marker) return { area: marker, content: getElementsInArea(elements, marker) };
    return { area, content: plugin.ea.getElementsInFrame(frame, elements, reference.hasClippedFrameref) };
  }
  return { area, content: elements };
}

function getReferenceFrame(
  reference: ReturnType<typeof getEmbeddedFilenameParts>, elements: ExcalidrawElement[],
) {
  const ref = reference.blockref ?? reference.sectionref;
  return ref && (reference.hasFrameref || reference.hasClippedFrameref) ? getFrameBasedOnFrameNameOrId(ref, elements) : undefined;
}

/** Marker frames define a viewport without drawing a frame or applying a frame mask. */
function getMarkerFrameArea(frame: ExcalidrawFrameElement | null | undefined): DrawingExportArea | undefined {
  if (frame?.frameRole !== "marker") return;
  const [left, top, right, bottom] = estimateBounds([frame]);
  return { id: frame.id, x: left, y: top, width: right - left, height: bottom - top };
}

const clippedFrameRendering = { enabled: true, name: false, outline: false, clip: true };

function getAreaElements(
  elements: ExcalidrawElement[], area: DrawingExportArea,
  reference: ReturnType<typeof getEmbeddedFilenameParts>, clippedPadding?: number,
): ExcalidrawElement[] {
  if (!area.clip) return getElementsInArea(elements, area, { margin: reference.padding });
  return getClippedAreaElements(elements, area, clippedPadding, reference.hideShape);
}

function getAreaReference(
  reference: ReturnType<typeof getEmbeddedFilenameParts>,
  elements: ExcalidrawElement[],
): DrawingExportArea | undefined {
  if (reference.hasClippedArearef) {
    const shape = elements.find(element => element.id === (reference.blockref ?? reference.sectionref));
    return shape && getClippedArea(shape);
  }
  if (!reference.hasArearef) return;
  const anchor = reference.hasSectionref
    ? getTextElementsMatchingQuery(elements, [`# ${reference.sectionref}`], true)[0]
    : elements.find(element => !element.isDeleted && element.id === reference.blockref);
  if (!anchor || anchor.isDeleted) return;
  const container = anchor.type === "text"
    ? elements.find(element => !element.isDeleted && element.id === anchor.containerId)
    : undefined;
  const [left, top, right, bottom] = estimateBounds(container ? [anchor, container] : [anchor]);
  return { id: anchor.id, x: left, y: top, width: right - left, height: bottom - top };
}

export const generatePlaceholderDataURL = (
  width: number,
  height: number,
): DataURL => {
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#E7E7E7" /><text x="${width / 2}" y="${height / 2}" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="${Math.min(width, height) / 5}" fill="#888">Placeholder</text></svg>`;
  return `data:image/svg+xml;base64,${btoa(svgString)}` as DataURL;
};

/** Filter optional automation overlays and file overrides using the same crop as the template. */
function getExportContent(
  template: Awaited<ReturnType<typeof getTemplate>> | null,
  overlays: ExcalidrawElement[], images: BinaryFiles | undefined, overrides: BinaryFiles | undefined, format: "svg" | "png",
) {
  let elements = (template?.elements ?? []).concat(overlays);
  let files = images ?? {};
  if (template?.area?.clip) {
    if (overlays.length) {
      elements = getClippedAreaElements(elements, template.area, template.clippedAreaPadding, false);
    }
    if (images || overrides) {
      const ids = getAreaFileIds(elements);
      if (images) files = selectImageFiles(images, ids);
      if (overrides) overrides = selectImageFiles(overrides, ids);
    }
  }
  for (const file of Object.values(template?.files ?? {})) {
    if (format === "svg" || !file.dataURL.startsWith("http")) files[file.id] = file;
  }
  return { elements, files, overrides };
}

export async function createPNG(
  templatePath: string = undefined,
  scale: number = 1,
  exportSettings: ExportSettings,
  loader: EmbeddedFilesLoader,
  forceTheme: string = undefined,
  canvasTheme: string = undefined,
  canvasBackgroundColor: string = undefined,
  automateElements: ExcalidrawElement[] = [],
  plugin: ExcalidrawPlugin,
  depth: number,
  padding?: number,
  imagesDict?: Record<ExcalidrawElement["id"], BinaryFileData>,
  overrideFiles?: Record<ExcalidrawElement["id"], BinaryFileData>,
  drawing?: DrawingTemplateOverride,
): Promise<Blob> {
  if (!loader) {
    loader = new EmbeddedFilesLoader(plugin);
  }
  if (loader.terminate) return null;
  const filenameParts = getEmbeddedFilenameParts(templatePath);
  const template = templatePath
    ? await getTemplate(plugin, templatePath, true, loader, depth, false, undefined, exportSettings?.drawingThumbnail, drawing, padding)
    : null;
  if (loader.terminate || (filenameParts.hasClippedArearef && !template?.area?.clip)) return null;
  padding = template?.clippedAreaPadding ?? filenameParts.padding ?? padding ?? plugin.settings.exportPaddingSVG;
  const { elements, files, overrides } = getExportContent(template, automateElements, imagesDict, overrideFiles, "png");

  const png = await getPNG(
    {
      type: "excalidraw",
      version: 2,
      source: `${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/${PLUGIN_VERSION}`,
      elements,
      appState: {
        theme: (forceTheme ?? template?.appState?.theme ?? canvasTheme ?? "light") as Theme,
        viewBackgroundColor:
          template?.appState?.viewBackgroundColor ?? canvasBackgroundColor,
        ...(template?.appState?.frameRendering
          ? { frameRendering: template.appState.frameRendering }
          : {}),
      },
      files,
    },
    {
      withBackground:
        exportSettings?.withBackground ?? plugin.settings.exportWithBackground,
      withTheme: exportSettings?.withTheme ?? plugin.settings.exportWithTheme,
      isMask: exportSettings?.isMask ?? false,
      frameRendering: filenameParts.hasClippedFrameref && !template?.area
        ? clippedFrameRendering : exportSettings?.frameRendering,
      exportingFrame: template?.thumbnailFrame,
    },
    padding,
    scale,
    overrides,
    filenameParts.padding !== undefined,
    template?.area,
  );
  return loader.terminate ? null : png;
}

export const updateElementLinksToObsidianLinks = ({
  elements,
  hostFile,
}: {
  elements: ExcalidrawElement[];
  hostFile: TFile;
}): ExcalidrawElement[] => {
  return elements.map((el) => {
    if (el.link && el.link.startsWith("[")) {
      const partsArray = REGEX_LINK.getResList(el.link)[0];
      if (!partsArray?.value) {
        return el;
      }
      let linkText = REGEX_LINK.getLink(partsArray);
      if (linkText.match(REG_LINKINDEX_HYPERLINK)) {
        if (
          linkText.startsWith("obsidian://") ||
          linkText.startsWith("cmd://")
        ) {
          return el;
        }
        const newElement: Mutable<ExcalidrawElement> = cloneElement(el);
        newElement.link = linkText;
        return newElement;
      }
      if (linkText.search("#") > -1) {
        const linkParts = getLinkParts(linkText, hostFile);
        linkText = linkParts.path;
      }
      if (linkText.match(REG_LINKINDEX_INVALIDCHARS)) {
        return el;
      }
      const file = EXCALIDRAW_PLUGIN.app.metadataCache.getFirstLinkpathDest(
        linkText,
        hostFile.path,
      );
      if (!file) {
        return el;
      }
      let link = EXCALIDRAW_PLUGIN.app.getObsidianUrl(file);
      if (window.ExcalidrawAutomate?.onUpdateElementLinkForExportHook) {
        try {
          link =
            window.ExcalidrawAutomate.onUpdateElementLinkForExportHook({
              originalLink: el.link,
              obsidianLink: link,
              linkedFile: file,
              hostFile,
            }) ?? link;
        } catch (e: unknown) {
          errorlog({
            where: "excalidrawAutomateUtils.updateElementLinksToObsidianLinks",
            fn: window.ExcalidrawAutomate.onUpdateElementLinkForExportHook,
            error: e,
          });
        }
      }
      const newElement: Mutable<ExcalidrawElement> = cloneElement(el);
      newElement.link = link;
      return newElement;
    }
    return el;
  });
};

function addFilterToForeignObjects(svg: SVGSVGElement): void {
  const foreignObjects = svg.querySelectorAll("foreignObject");
  foreignObjects.forEach((foreignObject) => {
    foreignObject.setAttribute("filter", THEME_FILTER);
  });
}

export async function createSVG(
  templatePath: string = undefined,
  embedFont: boolean = false,
  exportSettings: ExportSettings,
  loader: EmbeddedFilesLoader,
  forceTheme: string = undefined,
  canvasTheme: string = undefined,
  canvasBackgroundColor: string = undefined,
  automateElements: ExcalidrawElement[] = [],
  plugin: ExcalidrawPlugin,
  depth: number,
  padding?: number,
  imagesDict?: Record<ExcalidrawElement["id"], BinaryFileData>,
  convertMarkdownLinksToObsidianURLs: boolean = false,
  includeInternalLinks: boolean = true,
  overrideFiles?: Record<ExcalidrawElement["id"], BinaryFileData>,
  drawing?: DrawingTemplateOverride,
): Promise<SVGSVGElement> {
  if (!loader) {
    loader = new EmbeddedFilesLoader(plugin);
  }
  const filenameParts = getEmbeddedFilenameParts(templatePath);
  if (typeof exportSettings.skipInliningFonts === "undefined") {
    exportSettings.skipInliningFonts = !embedFont;
  }
  const template = templatePath
    ? await getTemplate(
        plugin,
        templatePath,
        true,
        loader,
        depth,
        convertMarkdownLinksToObsidianURLs,
        undefined,
        exportSettings?.drawingThumbnail,
        drawing,
        padding,
      )
    : null;
  if (loader.terminate || (filenameParts.hasClippedArearef && !template?.area?.clip)) return null;
  padding = template?.clippedAreaPadding ?? filenameParts.padding ?? padding ?? plugin.settings.exportPaddingSVG;
  const { elements, files, overrides } = getExportContent(template, automateElements, imagesDict, overrideFiles, "svg");

  const theme = (forceTheme ?? template?.appState?.theme ?? canvasTheme ?? "light") as Theme;
  const withTheme =
    exportSettings?.withTheme ?? plugin.settings.exportWithTheme;

  const svg = await getSVG(
    {
      //createAndOpenDrawing
      type: "excalidraw",
      version: 2,
      source: `${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/${PLUGIN_VERSION}`,
      elements: includeInternalLinks
        ? elements
        : sceneRemoveInternalLinks({ elements }),
      appState: {
        theme,
        viewBackgroundColor:
          template?.appState?.viewBackgroundColor ?? canvasBackgroundColor,
        ...(template?.appState?.frameRendering
          ? { frameRendering: template.appState.frameRendering }
          : {}),
      },
      files,
    },
    {
      withBackground:
        exportSettings?.withBackground ?? plugin.settings.exportWithBackground,
      withTheme,
      isMask: exportSettings?.isMask ?? false,
      exportingFrame: template?.thumbnailFrame,
      inlineRestrictedFonts: exportSettings?.inlineRestrictedFonts,
      ...(drawing ? { skipInliningFonts: exportSettings?.skipInliningFonts } : {}),
      ...(filenameParts.hasClippedFrameref && !template?.area ? { frameRendering: clippedFrameRendering } : {}),
    },
    padding,
    null,
    overrides,
    filenameParts.padding !== undefined,
    template?.area,
  );

  if (!svg) return null;
  if (withTheme && theme === "dark") {
    addFilterToForeignObjects(svg);
  }

  if (
    !(template?.area || filenameParts.hasGroupref || filenameParts.hasClippedFrameref) && filenameParts.blockref !== "as-image" &&
    (filenameParts.hasBlockref || filenameParts.hasSectionref)
  ) {
    let el = filenameParts.hasSectionref
      ? getTextElementsMatchingQuery(
          elements,
          [`# ${filenameParts.sectionref}`],
          true,
        )
      : elements.filter(
          (el: ExcalidrawElement) => el.id === filenameParts.blockref,
        );
    if (el.length === 0 && filenameParts.hasFrameref) {
      const frame = getFrameBasedOnFrameNameOrId(
        filenameParts.blockref,
        elements,
      );
      if (frame) {
        el = [frame];
      }
    }
    const isNonMarkerFrameRef =
      filenameParts.hasFrameref &&
      el.length === 1 &&
      el[0].type === "frame" &&
      el[0].frameRole !== "marker";

    if (el.length > 0 && !isNonMarkerFrameRef) {
      const containerId = (
        el[0] as Mutable<ExcalidrawElement> & { containerId?: string | null }
      ).containerId;
      if (containerId) {
        el = el.concat(
          elements.filter((el: ExcalidrawElement) => el.id === containerId),
        );
      }
      const elBB = plugin.ea.getBoundingBox(el);
      const drawingBB = plugin.ea.getBoundingBox(elements);
      svg.viewBox.baseVal.x = elBB.topX - drawingBB.topX;
      svg.viewBox.baseVal.y = elBB.topY - drawingBB.topY;
      const width = elBB.width + 2 * padding;
      svg.viewBox.baseVal.width = width;
      const height = elBB.height + 2 * padding;
      svg.viewBox.baseVal.height = height;
      svg.setAttribute("width", `${width}`);
      svg.setAttribute("height", `${height}`);
    }
  }
  if (template?.hasSVGwithBitmap) {
    svg.setAttribute("hasbitmap", "true");
  }
  return svg;
}

function estimateLineBound(
  points: [x: number, y: number][],
): [number, number, number, number] {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const [x, y] of points) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  return [minX, minY, maxX, maxY];
}

export const search = async (view: ExcalidrawView) => {
  const ea = view.plugin.ea;
  ea.reset();
  ea.setView(view);
  const elements = ea
    .getViewElements()
    .filter(
      (el) =>
        el.type === "text" ||
        el.type === "frame" ||
        el.link ||
        el.type === "image",
    );
  if (elements.length === 0) {
    return;
  }
  let text = await ScriptEngine.inputPrompt(
    view,
    view.plugin,
    view.plugin.app,
    "Search for",
    "use quotation marks for exact match",
    "",
  );
  if (!text) {
    return;
  }
  const res = text.matchAll(/"(.*?)"/g);
  let query: string[] = [];
  let parts: IteratorResult<RegExpMatchArray, undefined>;
  while (!(parts = res.next()).done) {
    query.push(parts.value[1]);
  }
  text = text.replaceAll(/"(.*?)"/g, "");
  query = query.concat(text.split(" ").filter((s: string) => s.length !== 0));

  ea.targetView.selectElementsMatchingQuery(elements, query);
};

/**
 *
 * @param elements
 * @param query
 * @param exactMatch - when searching for section header exactMatch should be set to true
 * @returns the elements matching the query
 */
export const getTextElementsMatchingQuery = (
  elements: ExcalidrawElement[],
  query: string[],
  exactMatch: boolean = false, //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/530
): ExcalidrawElement[] => {
  if (!elements || elements.length === 0 || !query || query.length === 0) {
    return [];
  }

  return elements.filter((el: ExcalidrawElement) => {
    if (el.type !== "text") return false;

    const text2PathText = el.customData?.text2Path?.text;
    const customText =
      typeof text2PathText === "string" ? text2PathText : undefined;

    return query.some((q) => {
      if (exactMatch) {
        const text =
          customText ?? el.rawText.toLowerCase().split("\n")[0].trim();
        const m = text.match(/^#*(# .*)/);
        if (!m || m.length !== 2) {
          return false;
        }
        return m[1] === q.toLowerCase();
      }
      const text =
        customText ?? el.rawText.toLowerCase().replaceAll("\n", " ").trim();
      return text.includes(q.toLowerCase());
    });
  });
};

/**
 *
 * @param elements
 * @param query
 * @param exactMatch - when searching for section header exactMatch should be set to true
 * @returns the elements matching the query
 */
export const getFrameElementsMatchingQuery = (
  elements: ExcalidrawElement[],
  query: string[],
  exactMatch: boolean = false, //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/530
): ExcalidrawElement[] => {
  if (!elements || elements.length === 0 || !query || query.length === 0) {
    return [];
  }

  return elements.filter(
    (el: ExcalidrawElement) =>
      el.type === "frame" &&
      query.some((q) => {
        if (exactMatch) {
          const text = el.name?.toLowerCase().split("\n")[0].trim() ?? "";
          const m = text.match(/^#*(# .*)/);
          if (!m || m.length !== 2) {
            return false;
          }
          return m[1] === q.toLowerCase();
        }
        const text = el.name
          ? el.name.toLowerCase().replaceAll("\n", " ").trim()
          : "";

        return text.includes(q.toLowerCase()); //to distinguish between "# frame" and "# frame 1" https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/530
      }),
  );
};

/**
 *
 * @param elements
 * @param query
 * @param exactMatch - when searching for section header exactMatch should be set to true
 * @returns the elements matching the query
 */
export const getElementsWithLinkMatchingQuery = (
  elements: ExcalidrawElement[],
  query: string[],
  exactMatch: boolean = false, //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/530
): ExcalidrawElement[] => {
  if (!elements || elements.length === 0 || !query || query.length === 0) {
    return [];
  }

  return elements.filter(
    (el: ExcalidrawElement) =>
      el.link &&
      query.some((q) => {
        const text = el.link.toLowerCase().trim();
        return exactMatch
          ? text === q.toLowerCase()
          : text.includes(q.toLowerCase());
      }),
  );
};

/**
 *
 * @param elements
 * @param query
 * @param exactMatch - when searching for section header exactMatch should be set to true
 * @returns the elements matching the query
 */
export const getImagesMatchingQuery = (
  elements: ExcalidrawElement[],
  query: string[],
  excalidrawData: ExcalidrawData,
  exactMatch: boolean = false, //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/530
): ExcalidrawElement[] => {
  if (!elements || elements.length === 0 || !query || query.length === 0) {
    return [];
  }

  return elements.filter(
    (el: ExcalidrawElement) =>
      el.type === "image" &&
      query.some((q) => {
        const filename = excalidrawData
          .getFile(el.fileId)
          ?.file?.basename.toLowerCase()
          .trim();
        const equation = excalidrawData
          .getEquation(el.fileId)
          ?.latex?.toLocaleLowerCase()
          .trim();
        const text = filename ?? equation;
        if (!text) {
          return false;
        }
        return exactMatch
          ? text === q.toLowerCase()
          : text.match(q.toLowerCase());
      }),
  );
};

export const verifyMinimumPluginVersion = (
  requiredVersion: string,
): boolean => {
  return (
    PLUGIN_VERSION.split("-")[0] === requiredVersion ||
    isVersionNewerThanOther(PLUGIN_VERSION.split("-")[0], requiredVersion)
  );
};

/**
 *
 * FixedPoint represents the fixed point binding information in form of a vertical and
 * horizontal ratio (i.e. a percentage value in the 0.0-1.0 range). This ratio
 * gives the user selected fixed point by multiplying the bound element width
 * with fixedPoint[0] and the bound element height with fixedPoint[1] to get the
 * bound element-local point coordinate.
 */
export const normalizeFixedPoint = <T extends FixedPoint | null | undefined>(
  fixedPoint: T,
): T extends null ? null : FixedPoint => {
  if (!fixedPoint) {
    return [0.50001, 0.5001] as unknown as T extends null ? null : FixedPoint;
  }
  if (fixedPoint[0] < 0 || fixedPoint[0] > 1) {
    fixedPoint[0] = 0.5001;
  }
  if (fixedPoint[1] < 0 || fixedPoint[1] > 1) {
    fixedPoint[1] = 0.5001;
  }
  // Do not allow a precise 0.5 for fixed point ratio
  // to avoid jumping arrow heading due to floating point imprecision
  if (
    fixedPoint &&
    (Math.abs(fixedPoint[0] - 0.5) < 0.0001 ||
      Math.abs(fixedPoint[1] - 0.5) < 0.0001)
  ) {
    return fixedPoint.map((ratio) =>
      Math.abs(ratio - 0.5) < 0.0001 ? 0.5001 : ratio,
    ) as T extends null ? null : FixedPoint;
  }
  return fixedPoint as unknown as T extends null ? null : FixedPoint;
};

export const normalizeBindMode = (bindMode?: string): "orbit" | "inside" => {
  if (!bindMode || (bindMode !== "orbit" && bindMode !== "inside")) {
    return "orbit";
  }
  return bindMode;
};

/**
 * Ensures that plugin.settings.scriptEngineSettings and the active script's settings object exist.
 * Handles undefined/null during initialization.
 *
 * Note: kept in utils (not as an EA private method) so it won't be exposed on window.ExcalidrawAutomate.
 */
export function ensureActiveScriptSettingsObject(
  ea: ExcalidrawAutomate,
): Record<string, ScriptSettingValue> | null {
  const activeScript = ea?.activeScript;
  const plugin = ea?.plugin;

  if (!activeScript || !plugin?.settings) {
    return null;
  }

  // Ensure the top-level container exists
  if (
    !plugin.settings.scriptEngineSettings ||
    typeof plugin.settings.scriptEngineSettings !== "object"
  ) {
    plugin.settings.scriptEngineSettings = {};
  }

  // Ensure the per-script settings object exists (handle null/undefined)
  const current = plugin.settings.scriptEngineSettings[activeScript];
  if (!current || typeof current !== "object") {
    plugin.settings.scriptEngineSettings[activeScript] = {};
  }

  return plugin.settings.scriptEngineSettings[activeScript] as Record<
    string,
    ScriptSettingValue
  >;
}

export const getStrokeKeyFormLegacyWidth = (
  strokeWidth: number,
): StrokeWidthKey => {
  switch (strokeWidth) {
    case 0.5:
      return "thin";
    case 1:
      return "medium";
    case 2:
      return "bold";
    default:
      return undefined;
  }
};

export const getStrokeWidthKeyByWidth = (
  strokeWidth: number,
): StrokeWidthKey | "extraBold" | undefined => {
  switch (strokeWidth) {
    case 0.25:
      return "extraThin";
    case 0.5:
      return "thin";
    case 1:
      return "medium";
    case 2:
      return "bold";
    case 4:
      return "extraBold";
    default:
      return undefined;
  }
};

// Returns an appState key for the stroke width
// excalidraw.com deprected and removed currentItemStrokeWidth from appState
// but the plugin still supports it to allow custom line width settings for scripts and custom pens
// if the legacy stroke width is provided, it will be converted to the corresponding stroke width key
// if there is a matching key, the key will be preferred over the legacy stroke width value
// if there is no matching key, the legacy stroke width value will be used
export const getAppStateStrokeWidthEntry = (
  strokeWidthKey: StrokeWidthKey,
  legacyStrokeWidth: number,
) => {
  if (legacyStrokeWidth !== undefined) {
    // Reusing the combined function here
    strokeWidthKey = getStrokeWidthKeyByWidth(legacyStrokeWidth);
  }
  if (!!legacyStrokeWidth && !strokeWidthKey) {
    return { currentItemStrokeWidth: legacyStrokeWidth };
  }
  if (!strokeWidthKey) {
    return {};
  }
  return { currentItemStrokeWidthKey: strokeWidthKey };
};

//replicated from excalidraw constants.ts
const FREEDRAW_STROKE_WIDTH: Readonly<
  Record<StrokeWidthKey | "extraBold", ExcalidrawElement["strokeWidth"]>
> = {
  extraThin: 0.25,
  thin: 0.5,
  medium: 1,
  bold: 2,
  extraBold: 4, // legacy (may be used again in the future)
};

//based on excalidraw constants.ts getStrokeWidthByKey
export const getFreedrawStrokeWidthByKey = (
  strokeWidthKey: StrokeWidthKey,
  strokeWidth?: number,
): ExcalidrawElement["strokeWidth"] => {
  if (strokeWidth) {
    return strokeWidth;
  }
  return FREEDRAW_STROKE_WIDTH[strokeWidthKey];
};
