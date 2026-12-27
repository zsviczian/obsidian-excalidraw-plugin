import { DrawingEmbedControls } from "./DrawingEmbedControls";
import { getDrawingEmbedActions, setDrawingEmbedActions } from "./drawingEmbedActions";
import { getDrawingEmbedOpenTooltip, openDrawingEmbed } from "./openDrawingEmbed";
import { withAreaPadding } from "../editor/embedPadding";
import {
  drawingEmbedShowsMarkdown,
  getDrawingEmbedAppearance,
  getDrawingEmbedDisplay,
  getDrawingEmbedScale,
  isDrawingImageReference as isExplicitImageEmbed,
  resolveDrawingEmbedTarget,
} from "src/utils/drawingEmbedOptions";
import {
  App,
  MarkdownPostProcessorContext,
  MetadataCache,
  TFile,
  Vault,
} from "obsidian";
import {
  DEVICE,
  MARKDOWN_TO_SVG_RENDER_CLASS,
  RERENDER_EVENT,
  getCommonBoundingBox,
  nanoid,
} from "../../constants/constants";
import { EmbeddedFilesLoader } from "../../shared/EmbeddedFileLoader";
import { createPNG, createSVG, getTemplate } from "../../utils/excalidrawAutomateUtils";
import { getSceneFrames } from "src/utils/frameMetadata";
import type { DrawingFrameChoice } from "src/types/frameTypes";
import type ExcalidrawPlugin from "../main";
import { getIMGFilename } from "../../utils/fileUtils";
import {
  getEmbeddedFilenameParts,
  getQuickImagePreview,
  getExportPadding,
  convertSVGStringToElement,
} from "../../utils/utils";
import {
  getParentOfClass,
  getFileCSSClasses,
  getSafeFrontmatter,
  type ValidFrontmatter,
} from "../../utils/obsidianUtils";
import { linkClickModifierType } from "../../utils/modifierkeyHelper";
import { ImageKey, getImageCache } from "../../shared/ImageCache";
import { FILENAMEPARTS, PreviewImageType } from "../../types/utilTypes";
import { CustomMutationObserver, DEBUGGING } from "../../utils/debugHelper";
import {
  isInstanceOfHTMLElement,
  isInstanceOfHTMLImageElement,
  isInstanceOfSVGSVGElement,
  isInstanceOfSVGElement,
} from "../../utils/typechecks";
import { ExportSettings } from "src/types/exportUtilTypes";
import { setElementDisplay } from "src/utils/htmlUtils";
import { setStyle } from "src/utils/styleUtils";
import { getDrawingPaddingMax } from "src/utils/drawingPadding";
import { readDrawingPreviewElements } from "src/utils/drawingPreviewScene";
import { isClippedAreaShape } from "src/utils/clippedAreaGeometry";
import { getGlobalTaskQueue } from "src/shared/GlobalTaskQueue";
import { observePointerPress } from "../../utils/pointerPress";
import { renderMarkdownEmbed } from "./MarkdownEmbedRenderChild";
import { cloneOwnedPNGImage, discardOwnedPNGImage, hasOwnedPNGImageSource, registerOwnedPNGImageSources, setOwnedPNGImageSource } from "../../utils/ownedPNGImage";

interface imgElementAttributes {
  file?: TFile;
  fname: string; //Excalidraw filename
  fwidth: string; //Display width of image
  fheight: string; //Display height of image
  imgstyle: string[]; //css style to apply to IMG element
}

declare const mainDocument: Document;

let plugin: ExcalidrawPlugin;
let app: App;
let vault: Vault;
let metadataCache: MetadataCache;
let readingControls: Set<DrawingEmbedControls> | null = null;
let drawingFrames: Map<TFile, { mtime: number; frames: Promise<DrawingFrameChoice[]> }> | null = null;
const pendingEmbedPresses = new Map<Element, () => void>();

const getDrawingFrames = (file: TFile): Promise<DrawingFrameChoice[]> => {
  const entries = drawingFrames;
  if (!entries) return Promise.resolve<DrawingFrameChoice[]>([]);
  const mtime = file.stat.mtime, cached = entries.get(file);
  if (cached?.mtime === mtime) return cached.frames;
  const frames = getTemplate(plugin, file.path, false, new EmbeddedFilesLoader(plugin), 0).then(scene =>
    file.stat.mtime !== mtime ? [] : getSceneFrames(scene.elements).map(frame => ({
      id: frame.id, name: frame.name, marker: frame.frameRole === "marker", reference: frame.id,
    })));
  entries.set(file, { mtime, frames });
  if (entries.size > 128) {
    const oldest = [...entries.keys()][0];
    if (oldest) entries.delete(oldest);
  }
  return frames;
};

const getDefaultWidth = (plugin: ExcalidrawPlugin): string => getDrawingEmbedDisplay(plugin).width ?? "";
const getDefaultHeight = (plugin: ExcalidrawPlugin): string => getDrawingEmbedDisplay(plugin).height ?? "";

/**
 * Utility to aggressively halt background image decoding and free Blob memory
 * when an element is discarded without being attached to the DOM.
 */
const discardImage = (el: Element | null) => {
  if (!el) {
    return;
  }
  pendingEmbedPresses.get(el)?.();
  const images = hasOwnedPNGImageSource(el) || isInstanceOfHTMLImageElement(el)
    ? [el]
    : Array.from(el.querySelectorAll("img"));
  images.forEach((img) => {
    if (!discardOwnedPNGImage(img) && img.src.startsWith("blob:")) {
      getImageCache().releaseObsidianURL(img.src);
    }
    // Instantly aborts the browser's background V8 image decoder task
    img.src = "";
  });
};

export const initializeMarkdownPostProcessor = (p: ExcalidrawPlugin) => {
  plugin = p;
  p.register(registerOwnedPNGImageSources());
  app = plugin.app;
  vault = app.vault;
  metadataCache = app.metadataCache;
  // Render contexts may outlive plugin unload. One plugin-owned registry closes
  // their controls/viewers; context cleanup removes completed owners promptly.
  const owners = new Set<DrawingEmbedControls>();
  readingControls = owners;
  const frames = new Map<TFile, { mtime: number; frames: Promise<DrawingFrameChoice[]> }>();
  drawingFrames = frames;
  p.register(() => {
    for (const cancel of pendingEmbedPresses.values()) cancel();
    for (const controls of [...owners]) controls.unload();
    owners.clear();
    if (readingControls === owners) readingControls = null;
    frames.clear(); if (drawingFrames === frames) drawingFrames = null;
  });
};

const _getPNG = async ({
  imgAttributes,
  filenameParts,
  theme,
  cacheReady,
  img,
  file,
  exportSettings,
  loader,
  forceExport = false,
}: {
  imgAttributes: imgElementAttributes;
  filenameParts: FILENAMEPARTS;
  theme: string;
  cacheReady: boolean;
  img: HTMLImageElement;
  file: TFile;
  exportSettings: ExportSettings;
  loader: EmbeddedFilesLoader;
  forceExport?: boolean;
}): Promise<HTMLImageElement> => {
  const scale = getDrawingEmbedScale(imgAttributes.fwidth);

  const cacheKey = {
    ...filenameParts,
    cacheId: "frame-thumbnail-v2",
    isDark: theme === "dark",
    previewImageType: PreviewImageType.PNG,
    scale,
    isTransparent: !exportSettings.withBackground,
    inlineFonts: true, //though for PNG this makes no difference, but the key requires it
  };

  const cached = cacheReady
    ? await getImageCache().getImageCacheData(cacheKey, {
        expectedPayloadKind: "raster",
      })
    : undefined;

  const hasImageReference = isExplicitImageEmbed(imgAttributes.fname);
  if (loader.terminate) return null;
  const quickPNG = !forceExport && !cached && !hasImageReference
    ? await getQuickImagePreview(plugin, file.path, "png")
    : undefined;

  const png =
    cached?.blob ??
    quickPNG ??
    (await createPNG(
      hasImageReference
        ? filenameParts.filepath + filenameParts.linkpartReference
        : file.path,
      scale,
      filenameParts.hasClippedFrameref
        ? {
            ...exportSettings,
            frameRendering: {
              enabled: true,
              name: false,
              outline: false,
              clip: true,
            },
          }
        : exportSettings,
      loader,
      theme,
      null,
      null,
      [],
      plugin,
      0,
      getExportPadding(plugin, file),
    ));
  if (!png || loader.terminate) {
    return null;
  }
  // Each renderer owns its URL. Concurrent cache replacements and discarded
  // siblings must never revoke an image which is still fetching/decoding.
  setOwnedPNGImageSource(img, png);

  if (cacheReady && !cached) {
    // Persist the blob, independently of any particular IMG's lifetime.
    getImageCache().addImageToCache(cacheKey, "", png);
  }

  return img;
};

const setImgStyle = ({
  element,
  imgAttributes,
  onCanvas,
  isNativeSVG,
}: {
  element: HTMLElement;
  imgAttributes: imgElementAttributes;
  onCanvas: boolean;
  isNativeSVG: boolean;
}) => {
  if (!onCanvas) {
    const styles: Partial<CSSStyleDeclaration> = {};

    // 1. Resolve Width & Max-Width
    if (imgAttributes.fwidth) {
      const unit = imgAttributes.fwidth.match(/\d$/) ? "px" : "";
      const finalWidth = `${imgAttributes.fwidth}${unit}`;

      if (isNativeSVG) {
        styles.maxWidth = finalWidth;
      } else {
        styles.maxWidth = "100%";
        styles.width = finalWidth;
      }
    } else {
      styles.width = "fit-content";
    }

    // 2. Resolve Height (Min vs Max)
    if (imgAttributes.fheight) {
      const targetHeightProperty = imgAttributes.fwidth
        ? "minHeight"
        : "maxHeight";
      styles[targetHeightProperty] = `${imgAttributes.fheight}px`;
    }

    // Preserve the renderer's normal dimensions as fallbacks. Owned resize and
    // preview frames can override these variables without fighting inline styles.
    for (const [property, suffix] of [
      ["width", "width"], ["height", "height"], ["maxWidth", "max-width"],
      ["maxHeight", "max-height"], ["minHeight", "min-height"],
    ] as const) {
      if (styles[property]) styles[property] = `var(--excalidraw-embed-image-${suffix}, ${styles[property]})`;
    }
    // Apply styles uniformly using the generic function
    setStyle(element, styles);
  }
  element.classList.add(...Array.from(imgAttributes.imgstyle));
  if (!element.hasClass("excalidraw-embedded-img")) {
    element.addClass("excalidraw-embedded-img");
  }
  if (
    window?.ExcalidrawAutomate?.plugin?.settings?.canvasImmersiveEmbed &&
    !element.hasClass("excalidraw-canvas-immersive")
  ) {
    element.addClass("excalidraw-canvas-immersive");
  }
};

const _getSVGIMG = async ({
  filenameParts,
  theme,
  cacheReady,
  img,
  file,
  exportSettings,
  loader,
}: {
  filenameParts: FILENAMEPARTS;
  theme: string;
  cacheReady: boolean;
  img: HTMLImageElement;
  file: TFile;
  exportSettings: ExportSettings;
  loader: EmbeddedFilesLoader;
}): Promise<HTMLImageElement> => {
  exportSettings.skipInliningFonts = false;
  const cacheKey = {
    ...filenameParts,
    cacheId: "markdown-svg-fonts-v1",
    isDark: theme === "dark",
    previewImageType: PreviewImageType.SVGIMG,
    scale: 1,
    isTransparent: !exportSettings.withBackground,
    inlineFonts: !exportSettings.skipInliningFonts,
  };

  if (cacheReady) {
    const src = await getImageCache().getImageFromCache(cacheKey, {
      expectedPayloadKind: "svg",
      svgFormat: "data-url",
    });
    if (src && typeof src === "string") {
      img.setAttribute("src", src);
      return img;
    }
  }

  if (!(filenameParts.hasBlockref || filenameParts.hasSectionref)) {
    const quickSVG = await getQuickImagePreview(plugin, file.path, "svg");
    if (quickSVG) {
      // The autoexport is an external SVG. Use the drawing when it omits
      // fonts that this local preview can include.
      const source = await getTemplate(plugin, file.path, false, loader, 0);
      if (source && !source.elements.some((element) => element.type === "text" &&
        !plugin.getFontManager().canInlineFont(element.fontFamily))) {
        const svg = convertSVGStringToElement(quickSVG);
        if (svg) return addSVGToImgSrc(img, svg, cacheReady, cacheKey);
      }
    }
  }

  const svg = convertSVGStringToElement(
    (
      await createSVG(
        filenameParts.hasGroupref ||
          filenameParts.hasBlockref ||
          filenameParts.hasSectionref ||
          filenameParts.hasFrameref ||
          filenameParts.hasClippedFrameref
          ? filenameParts.filepath + filenameParts.linkpartReference
          : file.path,
        true,
        filenameParts?.hasClippedFrameref
          ? {
              ...exportSettings,
              frameRendering: {
                enabled: true,
                name: false,
                outline: false,
                clip: true,
              },
            }
          : exportSettings,
        loader,
        theme,
        null,
        null,
        [],
        plugin,
        0,
        getExportPadding(plugin, file),
      )
    )?.outerHTML,
  );

  if (!svg) {
    return null;
  }

  //need to remove width and height attributes to support area= embeds
  //svg.removeAttribute("width");
  svg.setAttribute("width", "6000");
  svg.removeAttribute("height");
  return addSVGToImgSrc(img, svg, cacheReady, cacheKey);
};

const _getSVGNative = async ({
  filenameParts,
  theme,
  cacheReady,
  containerElement,
  file,
  exportSettings,
  loader,
  width,
}: {
  filenameParts: FILENAMEPARTS;
  theme: string;
  cacheReady: boolean;
  containerElement: HTMLDivElement;
  file: TFile;
  exportSettings: ExportSettings;
  loader: EmbeddedFilesLoader;
  width?: number;
}): Promise<HTMLDivElement> => {
  exportSettings.skipInliningFonts = false;
  const cacheKey = {
    ...filenameParts,
    cacheId: "markdown-svg-fonts-v1",
    isDark: theme === "dark",
    previewImageType: PreviewImageType.SVG,
    scale: 1,
    isTransparent: !exportSettings.withBackground,
    inlineFonts: !exportSettings.skipInliningFonts,
  };
  let maybeSVG;
  if (cacheReady) {
    maybeSVG = await getImageCache().getImageFromCache(cacheKey, {
      expectedPayloadKind: "svg",
    });
  }

  const svg =
    maybeSVG && isInstanceOfSVGSVGElement(maybeSVG)
      ? maybeSVG
      : convertSVGStringToElement(
          (
            await createSVG(
              filenameParts.hasGroupref ||
                filenameParts.hasBlockref ||
                filenameParts.hasSectionref ||
                filenameParts.hasFrameref ||
                filenameParts.hasClippedFrameref
                ? filenameParts.filepath + filenameParts.linkpartReference
                : file.path,
              false,
              filenameParts.hasClippedFrameref
                ? {
                    ...exportSettings,
                    frameRendering: {
                      enabled: true,
                      name: false,
                      outline: false,
                      clip: true,
                    },
                  }
                : exportSettings,
              loader,
              theme,
              null,
              null,
              [],
              plugin,
              0,
              getExportPadding(plugin, file),
              undefined,
              true,
            )
          )?.outerHTML,
        );

  if (!svg) {
    return null;
  }

  //cache SVG should have the width and height parameters and not the embedded font
  if (!maybeSVG && cacheReady) {
    getImageCache().addImageToCache(cacheKey, "", svg);
  }

  // Cached inline SVGs share the document's ID space.
  const clips = svg.querySelectorAll<SVGElement>(":scope > defs > clipPath[id], :scope > defs > mask[id^='excalidraw-area-mask-']");
  if (clips.length > 0) {
    const prefix = `excalidraw-clip-${nanoid()}`;
    const clipIds = new Map<string, string>();
    clips.forEach((clip, index) => {
      const id = `${prefix}-${index}`;
      clipIds.set(`url(#${clip.id})`, `url(#${id})`);
      clip.id = id;
    });
    for (const attribute of ["clip-path", "mask"]) {
      for (const element of svg.querySelectorAll(`[${attribute}]`)) {
        const reference = clipIds.get(element.getAttribute(attribute));
        if (reference) element.setAttribute(attribute, reference);
      }
    }
  }

  if (width && !isNaN(width)) {
    svg.setAttribute("width", width.toString());
  } else {
    svg.removeAttribute("width");
  }
  svg.removeAttribute("height");
  containerElement.append(svg);
  return containerElement;
};

/**
 * Generates an IMG or DIV element
 * - The IMG element will have the drawing encoded as a base64 SVG or a PNG (depending on settings)
 * - The DIV element will have the drawing as an SVG element
 * @param parts {imgElementAttributes} - display properties of the image
 * @returns {Promise<HTMLElement>} - the IMG HTML element containing the image
 */
const getIMG = async (
  imgAttributes: imgElementAttributes,
  onCanvas: boolean = false,
  embedEl?: Node,
  isRenderActive?: () => boolean,
  freshOwnedPayload: boolean = false,
  ownerDocument: Document = embedEl?.ownerDocument,
  options?: { signal: AbortSignal; forcePNGExport: boolean },
): Promise<HTMLImageElement | HTMLDivElement> => {
  if (options?.signal.aborted) return null;
  let file = imgAttributes.file;
  if (!imgAttributes.file) {
    const f = vault.getAbstractFileByPath(imgAttributes.fname?.split("#")[0]);
    if (!(f && f instanceof TFile)) {
      return null;
    }
    file = f;
  }

  const filenameParts = getEmbeddedFilenameParts(imgAttributes.fname);

  // https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/387
  imgAttributes.imgstyle = imgAttributes.imgstyle.map((s) =>
    s.replaceAll(" ", "-"),
  );

  const { settings: exportSettings, theme } = getDrawingEmbedAppearance(plugin, file);
  exportSettings.inlineRestrictedFonts = true;
  const loader = new EmbeddedFilesLoader(
    plugin,
    theme ? theme === "dark" : undefined,
  );
  const abort = () => { loader.terminate = true; };
  options?.signal.addEventListener("abort", abort, { once: true });

  let terminationTimer: number;
  if (embedEl || isRenderActive) {
    terminationTimer = window.setInterval(() => {
      if (!(isRenderActive ? isRenderActive() : embedEl.isConnected)) {
        loader.terminate = true;
        window.clearInterval(terminationTimer);
      }
    }, 500);
  }

  const cacheReady = !freshOwnedPayload && getImageCache().isReady();

  let resultElement: HTMLImageElement | HTMLDivElement = null;
  try {
    await plugin.awaitInit();
    if (loader.terminate || (isRenderActive && !isRenderActive())) return null;
    switch (options?.forcePNGExport ? PreviewImageType.PNG : plugin.settings.previewImageType) {
      case PreviewImageType.PNG: {
        // A decoded/released blob URL cannot be fetched again after adoption
        // into another document. Start the image in its final owning realm.
        const img = ownerDocument ? ownerDocument.adoptNode(createEl("img")) : createEl("img");
        setImgStyle({
          element: img,
          imgAttributes,
          onCanvas,
          isNativeSVG: false,
        });
        resultElement = await _getPNG({
          imgAttributes,
          filenameParts,
          theme,
          cacheReady,
          img,
          file,
          exportSettings,
          loader,
          forceExport: options?.forcePNGExport,
        });
        break;
      }
      case PreviewImageType.SVGIMG: {
        const img = createEl("img");
        setImgStyle({
          element: img,
          imgAttributes,
          onCanvas,
          isNativeSVG: false,
        });
        resultElement = await _getSVGIMG({
          filenameParts,
          theme,
          cacheReady,
          img,
          file,
          exportSettings,
          loader,
        });
        break;
      }
      case PreviewImageType.SVG: {
        const img = createDiv();
        setImgStyle({
          element: img,
          imgAttributes,
          onCanvas,
          isNativeSVG: true,
        });
        resultElement = await _getSVGNative({
          filenameParts,
          theme,
          cacheReady,
          containerElement: img,
          file,
          exportSettings,
          loader,
          width: imgAttributes.fwidth
            ? !imgAttributes.fwidth.endsWith("%")
              ? parseInt(imgAttributes.fwidth)
              : 6000
            : undefined,
        });
        break;
      }
    }
  } finally {
    options?.signal.removeEventListener("abort", abort);
    if (terminationTimer) {
      window.clearInterval(terminationTimer);
    }
  }
  return resultElement;
};

const addSVGToImgSrc = (
  img: HTMLImageElement,
  svg: SVGSVGElement,
  cacheReady: boolean,
  cacheKey: ImageKey,
): HTMLImageElement => {
  //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2026
  //const svgString = new XMLSerializer().serializeToString(svg);
  const svgString = svg.outerHTML;
  const blob = new Blob([svgString], { type: "image/svg+xml" });
  const blobUrl = URL.createObjectURL(blob);
  img.setAttribute("src", blobUrl);

  // Revoke the ObjectURL after the image loads or fails to prevent memory leaks
  if (!cacheReady) {
    const cleanup = () => URL.revokeObjectURL(blobUrl);
    img.addEventListener("load", cleanup, { once: true });
    img.addEventListener("error", cleanup, { once: true });
  }

  if (cacheReady) {
    getImageCache().addImageToCache(cacheKey, blobUrl, blob);
  }
  return img;
};

const createImgElement = async (
  attr: imgElementAttributes,
  onCanvas: boolean = false,
  embedEl?: Element,
  isRenderActive?: () => boolean,
): Promise<HTMLElement> => {
  const imgOrDiv = await getIMG(attr, onCanvas, embedEl, isRenderActive);
  if (!imgOrDiv) {
    return null;
  }
  imgOrDiv.setAttribute("fileSource", attr.fname);
  if (attr.fwidth) {
    imgOrDiv.setAttribute("w", attr.fwidth);
  }
  if (attr.fheight) {
    imgOrDiv.setAttribute("h", attr.fheight);
  }
  imgOrDiv.setAttribute("draggable", "false");
  imgOrDiv.setAttribute("onCanvas", onCanvas ? "true" : "false");

  const clickEvent = (ev: MouseEvent) => {
    if (isRenderActive && !isRenderActive()) return;
    if (
      !(isInstanceOfHTMLElement(ev.target) || isInstanceOfSVGElement(ev.target))
    ) {
      return;
    }
    const targetElement = ev.target;
    const containerElement = targetElement.hasClass("excalidraw-embedded-img")
      ? ev.target
      : getParentOfClass(targetElement, "excalidraw-embedded-img");
    if (!containerElement) {
      return;
    }
    const src = imgOrDiv.getAttribute("fileSource");
    if (src) openDrawingEmbed(plugin, src, ev, imgOrDiv);
  };
  //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/1003
  const eventElement: HTMLElement = imgOrDiv;
  eventElement.addEventListener("pointerdown", (ev) => {
    if (!ev.isPrimary || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
    if (imgOrDiv?.parentElement?.hasClass("canvas-node-content")) {
      return;
    }
    const timeoutValue = DEVICE.isDesktop
      ? plugin.settings.longPressDesktop
      : plugin.settings.longPressMobile;
    pendingEmbedPresses.get(eventElement)?.();
    const ownerDocument = eventElement.ownerDocument;
    const cancel = observePointerPress(eventElement, ev, () => {
      window.clearTimeout(timer);
      pendingEmbedPresses.delete(eventElement);
    });
    const timer = window.setTimeout(() => {
      cancel();
      if (eventElement.isConnected && eventElement.ownerDocument === ownerDocument) clickEvent(ev);
    }, timeoutValue);
    pendingEmbedPresses.set(eventElement, cancel);
  });
  eventElement.addEventListener("click", ev => {
    if (!(ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) || onCanvas) return;
    ev.preventDefault(); ev.stopPropagation(); clickEvent(ev);
  });
  eventElement.addEventListener("dblclick", ev => {
    if (!(ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey)) clickEvent(ev);
  });
  eventElement.addEventListener(RERENDER_EVENT, (e) => {
    e.stopPropagation();
    pendingEmbedPresses.get(eventElement)?.();
    void getGlobalTaskQueue(plugin).addTask(async () => {
      const parent = imgOrDiv.parentElement;
      if (!parent || !parent.isConnected) {
        return;
      }
      const imgMaxWidth = imgOrDiv.style.maxWidth;
      const imgMaxHeigth = imgOrDiv.style.maxHeight;
      const fileSource = imgOrDiv.getAttribute("fileSource");
      const onCanvas = imgOrDiv.getAttribute("onCanvas") === "true";
      const newImg = await createImgElement(
        {
          fname: fileSource,
          fwidth: imgOrDiv.getAttribute("w"),
          fheight: imgOrDiv.getAttribute("h"),
          imgstyle: [...Array.from(imgOrDiv.classList)],
        },
        onCanvas,
        parent,
      );
      if (!newImg) {
        return;
      }

      if (!parent.isConnected) {
        discardImage(newImg);
        return;
      }

      discardImage(imgOrDiv);
      parent.empty();
      if (!onCanvas) {
        setStyle(newImg, {
          maxHeight: imgMaxHeigth,
          maxWidth: imgMaxWidth,
        });
      }
      newImg.setAttribute("fileSource", fileSource);
      parent.append(newImg);
    });
  });
  const cssClasses = getFileCSSClasses(attr.file);
  cssClasses.forEach((cssClass) => {
    if (imgOrDiv.hasClass(cssClass)) {
      return;
    }
    imgOrDiv.addClass(cssClass);
  });
  if (window?.ExcalidrawAutomate?.plugin?.settings?.canvasImmersiveEmbed) {
    if (!imgOrDiv.hasClass("excalidraw-canvas-immersive")) {
      imgOrDiv.addClass("excalidraw-canvas-immersive");
    }
  } else if (imgOrDiv.hasClass("excalidraw-canvas-immersive")) {
    imgOrDiv.removeClass("excalidraw-canvas-immersive");
  }
  const currentPlugin = plugin;
  const drawingPath = attr.fname.split("#")[0];
  const drawingFile = attr.file ?? vault.getFileByPath(drawingPath);
  const isCurrent = () => currentPlugin._loaded && vault.getFileByPath(drawingPath) === drawingFile &&
    (!isRenderActive || isRenderActive());
  const frames = !onCanvas && drawingFile ? await getDrawingFrames(drawingFile) : [];
  const parts = getEmbeddedFilenameParts(attr.fname);
  if (!isCurrent()) { discardImage(imgOrDiv); return null; }
  if (!onCanvas && drawingFile) setDrawingEmbedActions(imgOrDiv, {
    app: app, target: attr.fname, isCurrent,
    frames,
    openDrawing: event => openDrawingEmbed(currentPlugin, attr.fname, event, imgOrDiv),
    getOpenTooltip: () => getDrawingEmbedOpenTooltip(currentPlugin.settings),
    // PNG already contains the displayed crop/theme. Reuse its encoded pixels
    // with a separate URL instead of blocking fullscreen on a fresh 3x raster.
    // Other renderers retain their independently owned export path.
    create: async active => {
      if (!active() || !isCurrent()) return null;
      const ownedPNG = hasOwnedPNGImageSource(imgOrDiv) ? cloneOwnedPNGImage(imgOrDiv) : null;
      const image = ownedPNG ?? await getIMG({ ...attr, fwidth: "1600", fheight: "", imgstyle: [] }, false, undefined,
        () => active() && isCurrent(), true, imgOrDiv.ownerDocument);
      image?.setAttribute("fileSource", attr.fname);
      return image;
    },
    ...(hasOwnedPNGImageSource(imgOrDiv) ? {
      upgrade: async (active: () => boolean, signal: AbortSignal) => {
        const image = await getIMG({ ...attr, fwidth: "1600", fheight: "", imgstyle: [] }, false, undefined,
          () => active() && !signal.aborted && isCurrent(), true, imgOrDiv.ownerDocument,
          { signal, forcePNGExport: true });
        image?.setAttribute("fileSource", attr.fname);
        return image;
      },
    } : {}),
    discard: discardImage,
    ...(withAreaPadding(attr.fname, null) !== null ? {
      padding: {
        value: parts.padding ?? getExportPadding(currentPlugin, drawingFile),
        ...(parts.hasArearef || parts.hasClippedArearef ? {
          getAreaOptions: async () => {
            const elements = await readDrawingPreviewElements(vault, drawingFile);
            const plain = withAreaPadding(attr.fname, undefined, undefined, false);
            return {
              max: getDrawingPaddingMax(elements, plain ?? attr.fname, getCommonBoundingBox),
              canClip: parts.hasArearef && !!withAreaPadding(attr.fname, undefined, undefined, true) &&
                elements.some(element => element.id === parts.blockref && isClippedAreaShape(element)),
            };
          },
        } : {}),
        create: async (padding: number | null | undefined, active: () => boolean, hideShape?: boolean, clippedArea?: boolean) => {
          const fname = withAreaPadding(attr.fname, padding, hideShape, clippedArea);
          if (fname === null) return null;
          return getIMG({ ...attr, fname }, false, undefined, () => active() && isCurrent(), true, imgOrDiv.ownerDocument);
        },
      },
    } : {}),
  });
  return imgOrDiv;
};

const createImageDiv = async (
  attr: imgElementAttributes,
  onCanvas: boolean = false,
  embedEl?: Element,
  isRenderActive?: () => boolean,
): Promise<HTMLDivElement> => {
  const img = await createImgElement(attr, onCanvas, embedEl, isRenderActive);
  if (!img) {
    return null;
  }
  const container = img.ownerDocument.adoptNode(createDiv(attr.imgstyle.join(" ")));
  container.append(img);
  return container;
};

const resolveEmbedTarget = (src: string, sourcePath: string): TFile | null =>
  resolveDrawingEmbedTarget(app, src, sourcePath);

const getCachedFrontmatter = (file: TFile | null): ValidFrontmatter =>
  getSafeFrontmatter(file && metadataCache.getFileCache(file)?.frontmatter);

const showsMarkdownInHover = (frontmatter: ValidFrontmatter): boolean => {
  return Boolean(frontmatter["excalidraw-embed-md"] ||
    (frontmatter["excalidraw-open-md"] && !plugin.settings.renderImageInHoverPreviewForMDNotes));
};

const getClippedHoverReference = (file: TFile): string => {
  const target = plugin.hover?.linkText;
  const parts = getEmbeddedFilenameParts(target);
  return parts.hasClippedArearef && file && resolveEmbedTarget(target, plugin.hover.sourcePath ?? "") === file
    ? parts.linkpartReference : "";
};

const getDrawingImageTarget = (embed: Element, sourcePath: string): TFile | null => {
  const src = embed.getAttribute("src");
  const file = resolveEmbedTarget(src, sourcePath);
  if (!file || !(file instanceof TFile) || !plugin.isExcalidrawFile(file)) return null;
  if (drawingEmbedShowsMarkdown(app, file, src)) return null;
  return file;
};

/** Render a native Live Preview widget whose Markdown placeholder was left in place. */
export function renderLivePreviewDrawingEmbed(embed: HTMLElement, sourcePath: string,
  owner: Pick<MarkdownPostProcessorContext, "addChild">): boolean {
  if (!plugin?._loaded || !getDrawingImageTarget(embed, sourcePath)) return false;
  const renderPlugin = plugin;
  void renderMarkdownEmbed(embed, embed, owner, {
    enqueue: task => getGlobalTaskQueue(renderPlugin).addTask(task),
    createImage: active => {
      const file = getDrawingImageTarget(embed, sourcePath);
      return file ? processInternalEmbed(embed, file, active) : Promise.resolve(null);
    },
    discardImage,
    isPluginLoaded: () => renderPlugin._loaded && plugin === renderPlugin,
    preserveNativePlaceholder: true,
  });
  return true;
}

const processReadingMode = async (
  embeddedItems: NodeListOf<Element> | [HTMLElement],
  ctx: MarkdownPostProcessorContext,
  showControls: boolean = false,
) => {
  //We are processing a non-excalidraw file in reading mode
  const renderPlugin = plugin;
  //Embedded files will be displayed in an .internal-embed container

  //Iterating all the containers in the file to check which one is an excalidraw drawing
  //This is a for loop instead of embeddedItems.forEach() because processInternalEmbed at the end
  //is awaited, otherwise excalidraw images would not display in the Kanban plugin
  const promises: Promise<void>[] = [];

  for (const maybeDrawing of embeddedItems) {
    //check to see if the file in the src attribute exists
    const file = getDrawingImageTarget(maybeDrawing, ctx.sourcePath);

    //if the embeddedFile exits and it is an Excalidraw file
    //then render inside its claimed placeholder, including off-document sections
    if (file) {
      promises.push(
        renderMarkdownEmbed(maybeDrawing as HTMLElement, maybeDrawing as HTMLElement, ctx, {
          enqueue: task => getGlobalTaskQueue(renderPlugin).addTask(task),
          createImage: active => processInternalEmbed(maybeDrawing, file, active),
          discardImage,
          isPluginLoaded: () => renderPlugin._loaded && plugin === renderPlugin,
          // Reading sections are often prepared off-document. The render context,
          // rather than isConnected, owns the claimed native placeholder's lifetime.
          onImage: imgDiv => {
            const image = imgDiv.querySelector(".excalidraw-embedded-img");
            const actions = image && getDrawingEmbedActions(image);
            const owners = readingControls;
            if (showControls && owners && actions?.isCurrent() && !imgDiv.closest(".cm-content, .markdown-embed, .hover-popover, .canvas-node-content, .print")) {
              const controls = new DrawingEmbedControls(imgDiv, actions, undefined, renderPlugin.drawingEmbedToolbar);
              owners.add(controls);
              controls.register(() => owners.delete(controls));
              try { ctx.addChild(controls); }
              catch (error) { owners.delete(controls); controls.unload(); throw error; }
              return () => controls.unload();
            }
          },
        }),
      );
    }
  }

  // Await the completion of all generated jobs allowing concurrent processing via the Global Task Queue
  await Promise.all(promises);
};

const processInternalEmbed = async (
  internalEmbedEl: Element,
  file: TFile,
  isRenderActive?: () => boolean,
): Promise<HTMLDivElement> => {
  const attr: imgElementAttributes = {
    fname: "",
    fheight: "",
    fwidth: "",
    imgstyle: [],
  };

  const src = internalEmbedEl.getAttribute("src");
  if (!src) {
    return null;
  }

  //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/1059
  internalEmbedEl.removeClass("markdown-embed");
  internalEmbedEl.removeClass("inline-embed");
  internalEmbedEl.addClass("media-embed");
  internalEmbedEl.addClass("image-embed");

  const display = getDrawingEmbedDisplay(
    plugin, src.split("#", 1)[0], internalEmbedEl.getAttribute("alt"),
    internalEmbedEl.getAttribute("width"), internalEmbedEl.getAttribute("height"),
  );
  attr.fwidth = display.width ?? "";
  attr.fheight = display.height ?? "";
  attr.imgstyle = [display.style ? `excalidraw-svg-${display.style}` : "excalidraw-svg"];
  const fnameParts = getEmbeddedFilenameParts(src);
  attr.fname =
    file?.path +
    (fnameParts.hasBlockref || fnameParts.hasSectionref
      ? fnameParts.linkpartReference
      : "");
  attr.file = file;
  return await createImageDiv(attr, false, internalEmbedEl, isRenderActive);
};

const isTextOnlyEmbed = (internalEmbedEl: Element): boolean => {
  const src = internalEmbedEl.getAttribute("src");
  if (!src) {
    return true;
  } //technically this does not mean this is a text only embed, but still should abort further processing
  const fnameParts = getEmbeddedFilenameParts(src);
  return (
    !isExplicitImageEmbed(src) && (fnameParts.hasBlockref || fnameParts.hasSectionref)
  );
};

const tmpObsidianWYSIWYG = async (
  el: HTMLElement,
  ctx: MarkdownPostProcessorContext,
  isPrinting: boolean,
  isMarkdownReadingMode: boolean,
  isHoverPopover: boolean,
) => {
  const file = app.vault.getAbstractFileByPath(ctx.sourcePath);
  if (!(file instanceof TFile)) {
    return;
  }
  if (!plugin.isExcalidrawFile(file)) {
    return;
  }
  if (ctx.remainingNestLevel < 4) {
    return;
  }

  //internal-embed: Excalidraw is embedded into a markdown document
  //markdown-reading-view: we are processing the markdown reading view of an actual Excalidraw file
  //markdown-embed: we are processing the hover preview of a markdown file
  //alt, width, and height attributes of .internal-embed to size and style the image
  const containerEl = ctx.containerEl;

  if (
    !plugin.settings.renderImageInMarkdownReadingMode &&
    isMarkdownReadingMode &&
    // https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2835
    !getParentOfClass(containerEl, "internal-embed") &&
    !getParentOfClass(containerEl, "markdown-embed")
  ) {
    return;
  }

  if (!plugin.settings.renderImageInMarkdownToPDF && isPrinting) {
    //containerEl.parentElement?.hasClass("print")) {
    return;
  }

  let internalEmbedDiv: HTMLElement = containerEl;
  while (
    !internalEmbedDiv.hasClass("print") &&
    !internalEmbedDiv.hasClass("dataview") &&
    !internalEmbedDiv.hasClass("cm-preview-code-block") &&
    !internalEmbedDiv.hasClass("cm-embed-block") &&
    !internalEmbedDiv.hasClass("internal-embed") &&
    !internalEmbedDiv.hasClass("markdown-reading-view") &&
    !internalEmbedDiv.hasClass("markdown-embed") &&
    internalEmbedDiv.parentElement
  ) {
    internalEmbedDiv = internalEmbedDiv.parentElement;
  }

  if (
    internalEmbedDiv.hasClass("dataview") ||
    internalEmbedDiv.hasClass("cm-preview-code-block") ||
    internalEmbedDiv.hasClass("cm-embed-block")
  ) {
    return; //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/835
  }

  const frontmatter = ctx.frontmatter ? getSafeFrontmatter(ctx.frontmatter) : getCachedFrontmatter(file);
  const isInternalEmbed = internalEmbedDiv.hasClass("internal-embed");
  const clippedHover = isHoverPopover ? getClippedHoverReference(file) : "";
  if (!isInternalEmbed) {
    const showMarkdown = isHoverPopover ? showsMarkdownInHover(frontmatter) :
      frontmatter["excalidraw-open-md"] || frontmatter["excalidraw-embed-md"];
    if (showMarkdown && !clippedHover) return;
  }

  //const isPrinting = Boolean(internalEmbedDiv.hasClass("print"));

  const attr: imgElementAttributes = {
    fname: ctx.sourcePath + clippedHover,
    fheight: isPrinting ? "100%" : getDefaultHeight(plugin),
    fwidth: isPrinting ? "100%" : getDefaultWidth(plugin),
    imgstyle: ["excalidraw-svg"],
  };

  attr.file = file;

  const markdownEmbed = internalEmbedDiv.hasClass("markdown-embed");
  const markdownReadingView = isPrinting || isMarkdownReadingMode; //internalEmbedDiv.hasClass("markdown-reading-view")
  if (
    !isInternalEmbed &&
    (markdownEmbed || markdownReadingView)
  ) {
    if (isPrinting) {
      internalEmbedDiv = containerEl;
    }
    //We are processing the markdown preview of an actual Excalidraw file
    //the excalidraw file in markdown preview mode
    const isFrontmatterDiv = Boolean(el.querySelector(".frontmatter"));
    let areaPreview = Boolean(clippedHover);
    if (ctx.frontmatter) {
      el.empty();
    } else {
      //Obsidian changed this at some point from h3 to h5 and also the text...
      let warningEl = el.querySelector("div>*[data-heading^='Unable to find ");
      if (!warningEl) {
        //changed in Obsidian 1.8.9
        warningEl = el.querySelector("div > *[data-heading]");
      }
      if (warningEl) {
        const dataHeading = warningEl.getAttr("data-heading");
        const ref =
          dataHeading.match(/\^clippedarea(?:=|%3d)[^\s"'<>]+/i)?.[0] ??
          dataHeading.match(
            /.+(\^(?:group=|area=|frame=|clippedframe=)[A-Za-z0-9_-]{8,21})/,
          )?.[1] ??
          // I am unsure if this works with all Obsidian translations,
          // thus I kept the first with the fix ID length and have the frame name as fallback
          dataHeading.match(
            /.+(\^(?:group=|area=|frame=|clippedframe=)[\p{L}\p{N}_ -]+)/u,
          )?.[1];
        if (ref) {
          attr.fname = `${file.path}#${ref}`;
          areaPreview = true;
        }
      }
    }
    if (!isFrontmatterDiv && !areaPreview) {
      if (el.parentElement === containerEl) {
        containerEl.removeChild(el);
      }
      return;
    }
    internalEmbedDiv.empty();
    const onCanvas = internalEmbedDiv.hasClass("canvas-node-content");

    await getGlobalTaskQueue(plugin).addTask(async () => {
      if (!internalEmbedDiv.isConnected) {
        return;
      }

      const imgDiv = await createImageDiv(attr, onCanvas, internalEmbedDiv);
      if (!imgDiv) {
        return;
      }

      // Check if the user navigated away while the image was generating
      if (!internalEmbedDiv.isConnected) {
        discardImage(imgDiv);
        return;
      }

      if (markdownEmbed) {
        //display image on canvas without markdown frame
        internalEmbedDiv.removeClass("markdown-embed");
        internalEmbedDiv.removeClass("inline-embed");
        internalEmbedDiv.addClass("media-embed");
        internalEmbedDiv.addClass("image-embed");
        if (
          !onCanvas &&
          (isInstanceOfHTMLElement(imgDiv.firstChild) ||
            isInstanceOfSVGElement(imgDiv.firstChild))
        ) {
          setStyle(imgDiv.firstChild, {
            maxHeight: "100%",
            maxWidth: null,
          });
        }
        // Resolve the cyclic size dependency by applying a CSS width and/or height
        if (
          !onCanvas &&
          isHoverPopover &&
          isInstanceOfHTMLImageElement(imgDiv.firstChild)
        ) {
          internalEmbedDiv.style.setProperty(
            "--popover-width",
            `${attr.fwidth}px`,
          );
          internalEmbedDiv.style.setProperty(
            "--popover-height",
            `${attr.fheight}px`,
          );
          setStyle(internalEmbedDiv, {
            width: "var(--popover-width)",
            height: "var(--popover-height)",
          });
        }
        internalEmbedDiv.appendChild(imgDiv.firstChild);
        return;
      }
      internalEmbedDiv.appendChild(imgDiv);
    });
    return;
  }

  if (isTextOnlyEmbed(internalEmbedDiv)) {
    //legacy reference to a block or section as text
    //should be embedded as legacy text
    return;
  }

  //This internal-embed's src may point to a completely different file than the
  //Excalidraw file we are currently rendering (e.g. a plain image embedded in the
  //markdown side of a hybrid note). Resolve the actual link target and only take
  //over rendering when it is genuinely an Excalidraw drawing; otherwise leave the
  //embed alone so Obsidian's native renderer can display it.
  //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2292
  const embedSrc = internalEmbedDiv.getAttribute("src");
  const linkPath = embedSrc?.split("#")[0] ?? "";
  // A drawing's postprocessor runs with that drawing as sourcePath, while a
  // relative src on its outer embed belongs to the containing note. Obsidian has
  // already resolved this context. Do not resolve that relative path a second
  // time from the drawing's folder. Match its filename to keep unrelated native
  // images in hybrid notes on their normal rendering path.
  const contextDrawing = /^\.\.?\//.test(linkPath) &&
    linkPath.split("/").at(-1).replace(/\.md$/i, "").toLowerCase() ===
      file.path.split("/").at(-1).replace(/\.md$/i, "").toLowerCase();
  const embedTargetFile = contextDrawing ? file : resolveEmbedTarget(embedSrc, ctx.sourcePath);
  if (
    !embedTargetFile ||
    !(embedTargetFile instanceof TFile) ||
    !plugin.isExcalidrawFile(embedTargetFile)
  ) {
    return;
  }
  const targetFrontmatter = embedTargetFile === file ? frontmatter : getCachedFrontmatter(embedTargetFile);
  if (targetFrontmatter["excalidraw-embed-md"] && !isExplicitImageEmbed(embedSrc)) return;

  const currentPlugin = plugin;
  await renderMarkdownEmbed(el, internalEmbedDiv, ctx, {
    enqueue: (task) => getGlobalTaskQueue(currentPlugin).addTask(task),
    createImage: (isCurrent) => processInternalEmbed(internalEmbedDiv, embedTargetFile, isCurrent),
    discardImage,
    isPluginLoaded: () => currentPlugin._loaded,
  });
};

const docIDs = new Set<string>();
/**
 *
 * @param el
 * @param ctx
 */
export const markdownPostProcessor = async (
  el: HTMLElement,
  ctx: MarkdownPostProcessorContext,
) => {
  if (
    ctx.containerEl?.hasClass(MARKDOWN_TO_SVG_RENDER_CLASS) ||
    el.closest(`.${MARKDOWN_TO_SVG_RENDER_CLASS}`)
  ) {
    return;
  }
  // MarkdownRenderer discovers native embeds synchronously after invoking its
  // postprocessors, before awaiting their promises. Claim only our drawing
  // images before the first await: native frame/group fallback can otherwise
  // parse the whole drawing and recursively transclude it during PDF export.
  const embeddedItems = el.querySelectorAll(".internal-embed");
  for (const embed of embeddedItems) {
    if (getDrawingImageTarget(embed, ctx.sourcePath)) embed.addClass("is-loaded");
  }
  await plugin.awaitSettings();
  //Obsidian's Export to PDF renders the document in its own window (main window or a
  //popout), not necessarily mainDocument, so the print marker must be looked up on the
  //document this section actually belongs to rather than always on the main window.
  //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2292
  const printOwnerDocument = el.ownerDocument ?? mainDocument;
  const isPrinting = Boolean(
    printOwnerDocument.body.querySelectorAll("body > .print").length > 0,
  );
  //firstElementChild: https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/1956
  const isFrontmatter =
    el.hasClass("mod-frontmatter") ||
    el.firstElementChild?.hasClass("frontmatter") ||
    el.firstElementChild?.hasClass("block-language-yaml");
  if (isPrinting && isFrontmatter) {
    //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2184
    const file = app.vault.getAbstractFileByPath(ctx.sourcePath);
    const isDrawing =
      file && file instanceof TFile && plugin.isExcalidrawFile(file);
    if (isDrawing) {
      return;
    }
  }
  const containerEl = ctx.containerEl;

  //check to see if we are rendering in editing mode or live preview
  //if yes, then there should be no .internal-embed containers
  const isMarkdownReadingMode = Boolean(
    containerEl && getParentOfClass(containerEl, "markdown-reading-view"),
  );
  const isHoverPopover = Boolean(
    containerEl && getParentOfClass(containerEl, "hover-popover"),
  );
  const safeFrontmatter = getSafeFrontmatter(ctx.frontmatter);
  const isInternalEmbed = Boolean(containerEl?.closest(".internal-embed"));
  const hoveredFile = isHoverPopover && !isInternalEmbed ? vault.getFileByPath(ctx.sourcePath) : null;
  const isMarkdownHover = isHoverPopover && !isInternalEmbed && !getClippedHoverReference(hoveredFile) &&
    showsMarkdownInHover(ctx.frontmatter ? safeFrontmatter : getCachedFrontmatter(hoveredFile));

  //tmpObsidianWYSIWYG only knows how to handle the frontmatter/area-ref section that
  //renders this drawing's own preview. When this section contains real embeds of its
  //own (e.g. a plain image embedded in the markdown side of a hybrid note), it must be
  //routed to processReadingMode below instead, exactly like the non-print case - otherwise
  //tmpObsidianWYSIWYG empties and discards the section without rendering anything back.
  //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2292
  if (
    isPrinting &&
    plugin.settings.renderImageInMarkdownToPDF &&
    embeddedItems.length === 0
  ) {
    await tmpObsidianWYSIWYG(
      el,
      ctx,
      isPrinting,
      isMarkdownReadingMode,
      isHoverPopover,
    );
    return;
  }

  if (!isMarkdownHover && embeddedItems.length === 0) {
    if (isFrontmatter) {
      docIDs.add(ctx.docId);
    } else {
      if (docIDs.has(ctx.docId) && !el.hasChildNodes()) {
        docIDs.delete(ctx.docId);
      }
      const isAreaGroupFrameRef =
        el.querySelectorAll("div > *[data-heading]").length === 1;
      if (!isAreaGroupFrameRef) {
        return;
      }
    }
    await tmpObsidianWYSIWYG(
      el,
      ctx,
      isPrinting,
      isMarkdownReadingMode,
      isHoverPopover,
    );
    return;
  }

  //If the file being processed is an excalidraw file,
  //then I want to hide all embedded items as these will be
  //transcluded text element or some other transcluded content inside the Excalidraw file
  //in reading mode these elements should be hidden
  const excalidrawFile = Boolean(safeFrontmatter["excalidraw-plugin"]);
  if (!(isMarkdownReadingMode || isPrinting) && excalidrawFile) {
    const showMarkdown = isMarkdownHover || safeFrontmatter["excalidraw-embed-md"] ||
      (!isInternalEmbed && !isHoverPopover && safeFrontmatter["excalidraw-open-md"]);
    if (!showMarkdown) {
      setElementDisplay(el, "none");
      return;
    }
    // Back-of-note Markdown transclusions own real embeds, not drawing metadata.
    setElementDisplay(el, "");
  }

  await processReadingMode(embeddedItems, ctx, isMarkdownReadingMode && !isPrinting && !isHoverPopover);
};

/**
 * internal-link quick preview
 * @param e
 * @returns
 */
export const hoverEvent = (
  e: MouseEvent & { linktext?: string; sourcePath?: string },
) => {
  if (!e.linktext) {
    plugin.hover.linkText = null;
    return;
  }
  plugin.hover.linkText = e.linktext;
  plugin.hover.sourcePath = e.sourcePath;
};

//monitoring for div.popover.hover-popover.file-embed.is-loaded to be added to the DOM tree
const legacyExcalidrawPopoverObserverFn: MutationCallback = (m) => {
  if (m.length === 0) {
    return;
  }
  if (!plugin.hover.linkText) {
    return;
  }
  const parts = getEmbeddedFilenameParts(plugin.hover.linkText);
  if (!parts.filepath.endsWith("excalidraw")) {
    return;
  }
  const file = metadataCache.getFirstLinkpathDest(
    parts.filepath,
    plugin.hover.sourcePath ? plugin.hover.sourcePath : "",
  );
  if (!file) {
    return;
  }
  if (!(file instanceof TFile)) {
    return;
  }
  if (file.extension !== "excalidraw") {
    return;
  }

  const svgFileName = getIMGFilename(file.path, "svg");
  const svgFile = vault.getAbstractFileByPath(svgFileName);
  if (!parts.hasClippedArearef && svgFile instanceof TFile) {
    return;
  } //If auto export SVG or PNG is enabled it will be inserted at the top of the excalidraw file. No need to manually insert hover preview

  const pngFileName = getIMGFilename(file.path, "png");
  const pngFile = vault.getAbstractFileByPath(pngFileName);
  if (!parts.hasClippedArearef && pngFile instanceof TFile) {
    return;
  } //If auto export SVG or PNG is enabled it will be inserted at the top of the excalidraw file. No need to manually insert hover preview

  if (!plugin.hover.linkText) {
    return;
  }
  if (m.length !== 1) {
    return;
  }
  if (m[0].addedNodes.length !== 1) {
    return;
  }
  if (
    (m[0].addedNodes[0] as HTMLElement).className !== "popover hover-popover"
  ) {
    return;
  }
  const node = m[0].addedNodes[0];
  node.empty();

  //this div will be on top of original DIV. By stopping the propagation of the click
  //I prevent the default Obsidian feature of opening the link in the native app
  void getGlobalTaskQueue(plugin).addTask(async () => {
    if (!node.isConnected) {
      return;
    }

    const img = await getIMG(
      {
        file,
        fname: file.path + (parts.hasClippedArearef ? parts.linkpartReference : ""),
        fwidth: "300",
        fheight: null,
        imgstyle: ["excalidraw-svg"],
      },
      false,
      node,
    );

    if (!img) {
      return;
    }

    if (!node.isConnected) {
      discardImage(img);
      return;
    }

    const div = img.ownerDocument.adoptNode(createDiv());
    div.appendChild(img);
    div.setAttribute("src", file.path);
    div.onClickEvent((ev) => {
      ev.stopImmediatePropagation();
      const src = div.getAttribute("src");
      if (src) {
        plugin.openDrawing(
          vault.getFileByPath(src),
          linkClickModifierType(ev),
        );
      } //.ctrlKey||ev.metaKey);
    });
    node.appendChild(div);
  });
};

export const legacyExcalidrawPopoverObserver = DEBUGGING
  ? new CustomMutationObserver(
      legacyExcalidrawPopoverObserverFn,
      "legacyExcalidrawPopoverObserverFn",
    )
  : new MutationObserver(legacyExcalidrawPopoverObserverFn);
