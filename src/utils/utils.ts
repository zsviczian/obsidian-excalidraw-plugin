import { App, Notice, request, requestUrl, TFile } from "obsidian";
import { readFrameProperty } from "./frameMetadata";
import { getThumbnailPaddingConfig } from "./thumbnailPadding";
import { Random } from "roughjs/bin/math";
import {
  AppState,
  BinaryFileData,
  BinaryFiles,
  NormalizedZoomValue,
} from "@zsviczian/excalidraw/types/excalidraw/types";
import { errorlog } from "./coreUtils";
import {
  exportToSvg,
  exportToBlob,
  exportScene,
  IMAGE_TYPES,
  FRONTMATTER_KEYS,
  EXCALIDRAW_PLUGIN,
  getCommonBoundingBox,
  getFontFamilyString,
  DEVICE,
  getContainerElement,
  VIEW_TYPE_EXCALIDRAW,
  mutateElement,
} from "../constants/constants";
import type ExcalidrawPlugin from "../core/main";
import {
  ElementsMap,
  ExcalidrawElement,
  ExcalidrawImageElement,
  ImageCrop,
  NonDeletedExcalidrawElement,
} from "@zsviczian/excalidraw/types/element/src/types";
import { getIMGFilename } from "./fileUtils";
import { Mutable } from "@zsviczian/excalidraw/types/common/src/utility-types";
import {
  getExcalidrawViews,
  getFileCSSClasses,
  getSafeFrontmatter,
} from "./obsidianUtils";
import {
  addAppendUpdateCustomData,
  setMarkdownImageRenderedSize,
} from "./elementCustomDataUtils";
import { getMarkdownImageDisplayGeometry, getMarkdownImageCropGeometry } from "./markdownImageUtils";
import {
  MARKDOWN_IMAGE_CUSTOM_DATA_KEY,
  type MarkdownImageCustomData,
} from "src/types/markdownImageTypes";
import { arrayToMap } from "./collectionUtils";
import { isVersionNewerThanOther } from "./versionUtils";
import { updateElementLinksToObsidianLinks } from "./excalidrawAutomateUtils";
import { CropImage } from "../shared/CropImage";
import Pool from "es6-promise-pool";
import { t } from "src/lang/helpers";
import { log } from "./debugHelper";
import { VersionMismatchPrompt } from "src/shared/Dialogs/VersionMismatch";
import type { ExcalidrawSettings } from "src/core/settingsDefaults";
import { FileData } from "src/types/embeddedFileLoaderTypes";
import type { ExportSettings, LargePngFileExport } from "src/types/exportUtilTypes";
import type { SceneArea } from "src/types/excalidrawAutomateTypes";
import type { ExportSceneConfig } from "@zsviczian/excalidraw/types/excalidraw/scene/export";
import { UIMode } from "src/shared/Dialogs/UIModeSettingComponent";
import ExcalidrawView from "../view/ExcalidrawView";
import { getEmptyDrawingElementsRuntime } from "src/constants/emptydrawing";
import { makeEntitiesXmlSafe, sanitizedFragment } from "./htmlUtils";
import { URLs } from "src/constants/safeUrls";
import { isInstanceOfSVGSVGElement } from "./typechecks";
import { getInstalledScriptUpdates } from "./scriptLibraryUtils";
import { applySystemFontSvgPolicy } from "./systemFontSvg";
import { systemFontName } from "src/core/managers/SystemFonts";
export { arrayToMap };
export { errorlog, getDataURL } from "./coreUtils";
export { addAppendUpdateCustomData } from "./elementCustomDataUtils";
export { getBinaryFileFromDataURL } from "./fileUtils";
export { cropCanvas } from "./embeddedAssetUtils";
export { getFontDataURL } from "./embeddedAssetUtils";
export { getImageSize } from "./embeddedAssetUtils";
export { promiseTry } from "./embeddedAssetUtils";
export { getLinkParts } from "./linkUtils";
export type { LinkParts } from "./linkUtils";
export { svgToBase64 } from "./embeddedAssetUtils";
export { wrapTextAtCharLength } from "./textUtils";
export { isVersionNewerThanOther };
export {
  getEmbeddedFilenameParts,
  isImagePartRef,
} from "./embeddedFilenameParts";

declare const PLUGIN_VERSION: string;

type GitHubReleaseInfo = {
  draft: boolean;
  prerelease: boolean;
  tag_name: string;
  published_at: string;
};

type PublishedReleaseInfo = {
  version: string;
  published: Date;
};

type SceneForExport = {
  elements: readonly ExcalidrawElement[];
  appState: Partial<AppState>;
  files?: BinaryFiles;
};

type SceneWithElements = Pick<SceneForExport, "elements">;

let versionMismatchChecked = false;
export async function checkVersionMismatch(plugin: ExcalidrawPlugin) {
  if (!versionMismatchChecked && plugin.manifest.version !== PLUGIN_VERSION) {
    versionMismatchChecked = true;
    const versionMismatchPrompt = new VersionMismatchPrompt(plugin);
    const result = await versionMismatchPrompt.start();
    if (result) {
      plugin.manifest.version = PLUGIN_VERSION;
      plugin.app.setting.open();
      plugin.app.setting.openTabById("community-plugins");
    }
  }
}

export let versionUpdateCheckTimer: number = null;
let versionUpdateChecked = false;
export async function checkExcalidrawVersion() {
  if (versionUpdateChecked) {
    return;
  }
  versionUpdateChecked = true;

  try {
    const gitAPIrequest = async () => {
      return JSON.parse(
        await request({
          url: URLs.API_GITHUB_COM_REPOS_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES,
        }),
      ) as GitHubReleaseInfo[];
    };

    const latestVersion = (await gitAPIrequest())
      .filter((el: GitHubReleaseInfo) => !el.draft && !el.prerelease)
      .map((el: GitHubReleaseInfo): PublishedReleaseInfo => {
        return {
          version: el.tag_name,
          published: new Date(el.published_at),
        };
      })
      .filter((el: PublishedReleaseInfo) => el.version.match(/^\d+\.\d+\.\d+$/))
      .sort(
        (el1: PublishedReleaseInfo, el2: PublishedReleaseInfo) =>
          el2.published.getTime() - el1.published.getTime(),
      )[0].version;

    if (isVersionNewerThanOther(latestVersion, PLUGIN_VERSION)) {
      new Notice(`${t("UPDATE_AVAILABLE")} ${latestVersion}`);
    }

    // Check for script updates
    await checkScriptUpdates();
  } catch (e) {
    log({ where: "Utils/checkExcalidrawVersion", error: e });
  }
  versionUpdateCheckTimer = window.setTimeout(() => {
    versionUpdateChecked = false;
    versionUpdateCheckTimer = null;
  }, 28800000); //reset after 8 hours
}

async function checkScriptUpdates() {
  try {
    if (!EXCALIDRAW_PLUGIN?.settings?.scriptFolderPath) {
      return;
    }

    const updates = await getInstalledScriptUpdates(EXCALIDRAW_PLUGIN);
    if (updates.length > 0) {
      const message = `${t("SCRIPT_UPDATES_AVAILABLE")}\n\n${updates.join("\n")}`;
      const timeout = Math.min(60_000, 30_000 + updates.length * 2_000);
      new Notice(message, timeout);
      log(message);
    }
  } catch (e: unknown) {
    log({ where: "Utils/checkScriptUpdates", error: e });
  }
}

const random = new Random(Date.now());
export function randomInteger() {
  return Math.floor(random.next() * 2 ** 31);
}

export function rotatedDimensions(
  element: ExcalidrawElement,
): [number, number, number, number] {
  const bb = getCommonBoundingBox([element]);
  return [bb.minX, bb.minY, bb.maxX - bb.minX, bb.maxY - bb.minY];
}

export function base64StringToBlob(
  base64String: string,
  mimeType: string,
): Blob {
  const buffer = Buffer.from(base64String, "base64");
  return new Blob([buffer], { type: mimeType });
}

/** Set the viewport in scene coordinates so export-only geometry cannot move the crop. */
function getAreaExportConfig(
  area: SceneArea,
  settings: ExportSettings,
  state: Partial<AppState>,
  padding: number,
  scale = 1,
): ExportSceneConfig {
  const frames = settings.frameRendering ?? state.frameRendering;
  return {
    x: area.x - padding,
    y: area.y - padding,
    width: Math.max(1, area.width + 2 * padding),
    height: Math.max(1, area.height + 2 * padding),
    origin: "canvas",
    fit: "none",
    padding: 0,
    scale,
    theme: settings.withTheme && state.theme === "dark" ? "dark" : "light",
    canvasBackgroundColor: settings.withBackground ? state.viewBackgroundColor ?? "#ffffff" : false,
    frameColor: state.frameColor,
    frames: frames?.enabled === false ? { name: false, outline: false, clip: false } : frames,
  };
}

/**
 * Exports an Excalidraw scene to SVG.
 *
 * @param allowFramePadding - Whether clipped frame rendering should honor `padding`.
 * Defaults to `false` to preserve the legacy zero-padding behavior for clipped frames.
 */
export async function getSVG<TScene extends SceneForExport>(
  scene: TScene,
  exportSettings: ExportSettings,
  padding: number,
  srcFile: TFile | null, //if set, will replace markdown links with obsidian links
  overrideFiles?: Record<ExcalidrawElement["id"], BinaryFileData>,
  allowFramePadding: boolean = false,
  area?: SceneArea,
): Promise<SVGSVGElement> {
  let elements: ExcalidrawElement[] = [...scene.elements];
  if (elements.some((el) => el.type === "embeddable")) {
    elements = JSON.parse(JSON.stringify(elements));
  }

  elements = srcFile
    ? updateElementLinksToObsidianLinks({
        elements,
        hostFile: srcFile,
      })
    : elements;

  const baseFiles = scene.files ?? {};
  const files = overrideFiles ? { ...baseFiles, ...overrideFiles } : baseFiles;

  let exportElements = elements.filter(
    (el: ExcalidrawElement): el is NonDeletedExcalidrawElement =>
      el.isDeleted !== true,
  );

  try {
    let svg: SVGSVGElement;
    if (exportSettings.isMask) {
      const cropObject = new CropImage(elements, files);
      svg = await cropObject.getCroppedSVG();
      cropObject.destroy();
    } else {
      if (exportElements.length === 0) {
        exportElements = getEmptyDrawingElementsRuntime().filter(
          (el: ExcalidrawElement): el is NonDeletedExcalidrawElement =>
            el.isDeleted !== true,
        );
      }
      if (area) {
        svg = await exportScene({
          type: "svg",
          data: { elements: exportElements, appState: scene.appState, files },
          config: {
            ...getAreaExportConfig(area, exportSettings, scene.appState, padding),
            renderEmbeddables: true,
            inlineRestrictedFonts: exportSettings.inlineRestrictedFonts,
            ...(exportSettings.skipInliningFonts ? { skipInliningFonts: true } : {}),
          },
        });
      } else if (exportSettings.exportingFrame && padding > 0) {
        svg = await exportScene({ type: "svg", data: { elements: exportElements, appState: scene.appState, files }, config: {
          ...getThumbnailPaddingConfig(exportSettings, scene.appState, padding),
          inlineRestrictedFonts: exportSettings.inlineRestrictedFonts,
          ...(exportSettings.skipInliningFonts ? { skipInliningFonts: true } : {}), renderEmbeddables: true,
        } });
      } else svg = await exportToSvg({
        elements: exportElements,
        appState: {
          ...scene.appState,
          exportBackground: exportSettings.withBackground,
          exportWithDarkMode: exportSettings.withTheme
            ? scene.appState?.theme !== "light"
            : false,
          ...(exportSettings.frameRendering
            ? { frameRendering: exportSettings.frameRendering }
            : {}),
        } as AppState,
        files,
        exportPadding:
          exportSettings.frameRendering?.enabled && !allowFramePadding
            ? 0
            : padding,
        exportingFrame: exportSettings.exportingFrame ?? null,
        renderEmbeddables: true,
        skipInliningFonts: exportSettings.skipInliningFonts,
        inlineRestrictedFonts: exportSettings.inlineRestrictedFonts,
      });
    }
    if (svg) {
      if (exportElements.some(element => element.type === "text" && systemFontName(element.fontFamily) !== undefined)) {
        const systemFonts = EXCALIDRAW_PLUGIN?.getFontManager()?.system;
        if (systemFonts) applySystemFontSvgPolicy(svg, exportElements, systemFonts, fontFamily => getFontFamilyString({fontFamily}));
      }
      svg.addClass("excalidraw-svg");
      if (srcFile instanceof TFile) {
        const cssClasses = getFileCSSClasses(srcFile);
        cssClasses.forEach((cssClass) => svg.addClass(cssClass));
      }
    }
    return svg;
  } catch (error) {
    console.error("unexpected error in getSVG", getSVG, error);
    return null;
  }
}

export function filterFiles(
  files: Record<ExcalidrawElement["id"], BinaryFileData>,
): Record<ExcalidrawElement["id"], BinaryFileData> {
  const filteredFiles: Record<ExcalidrawElement["id"], BinaryFileData> = {};

  Object.entries(files).forEach(([key, value]) => {
    if (!value.dataURL.startsWith("http")) {
      filteredFiles[key] = value;
    }
  });

  return filteredFiles;
}

/**
 * Exports an Excalidraw scene to PNG.
 *
 * @param allowFramePadding - Whether clipped frame rendering should honor `padding`.
 * Defaults to `false` to preserve the legacy zero-padding behavior for clipped frames.
 */
export async function getPNG<TScene extends SceneForExport>(
  scene: TScene,
  exportSettings: ExportSettings,
  padding: number,
  scale: number = 1,
  overrideFiles?: BinaryFiles,
  allowFramePadding: boolean = false,
  area?: SceneArea,
  largeFileExport?: LargePngFileExport,
): Promise<Blob> {
  try {
    const baseFiles = scene.files ?? {};
    const files = overrideFiles
      ? { ...baseFiles, ...overrideFiles }
      : baseFiles;

    let elements = scene.elements.filter(
      (el: ExcalidrawElement): el is NonDeletedExcalidrawElement =>
        el.isDeleted !== true,
    );

    if (exportSettings.isMask) {
      const cropObject = new CropImage(elements, files);
      const blob = await cropObject.getCroppedPNG();
      cropObject.destroy();
      return blob;
    }

    if (elements.length === 0) {
      elements = getEmptyDrawingElementsRuntime().filter(
        (el: ExcalidrawElement): el is NonDeletedExcalidrawElement =>
          el.isDeleted !== true,
      );
    }

    if (area) {
      return await exportScene({
        type: "png",
        data: { elements, appState: scene.appState, files: filterFiles(files) },
        config: getAreaExportConfig(area, exportSettings, scene.appState, padding, scale),
      });
    }
    if (exportSettings.exportingFrame && padding > 0) {
      return await exportScene({ type: "png", data: { elements, appState: scene.appState, files: filterFiles(files) },
        config: getThumbnailPaddingConfig(exportSettings, scene.appState, padding, scale) });
    }
    return await exportToBlob({
      elements,
      appState: {
        ...scene.appState,
        exportBackground: exportSettings.withBackground,
        exportWithDarkMode: exportSettings.withTheme
          ? scene.appState?.theme !== "light"
          : false,
        ...(exportSettings.frameRendering
          ? { frameRendering: exportSettings.frameRendering }
          : {}),
      } as AppState,
      files: filterFiles(files),
      exportingFrame: exportSettings.exportingFrame ?? null,
      exportPadding:
        exportSettings.frameRendering?.enabled && !allowFramePadding
          ? 0
          : padding,
      mimeType: "image/png",
      largeFileExport,
      getDimensions: (width: number, height: number) => ({
        width: width * scale,
        height: height * scale,
        scale,
      }),
    });
  } catch (error) {
    if (largeFileExport && (largeFileExport.signal.aborted || error?.name === "AbortError")) {
      return null;
    }
    // Match the renderer's error name across Obsidian windows.
    new Notice(
      t(error?.name === "CANVAS_POSSIBLY_TOO_BIG"
        ? "ERROR_PNG_TOO_LARGE"
        : "ERROR_PNG_EXPORT"),
    );
    const exportTarget = exportSettings.isMask
      ? "mask"
      : area
        ? "area"
        : exportSettings.exportingFrame
          ? "frame"
          : "scene";
    errorlog({ where: "Utils.getPNG", exportTarget, requestedScale: scale, error });
    return null;
  }
}

export async function getQuickImagePreview(
  plugin: ExcalidrawPlugin,
  path: string,
  extension: "png",
): Promise<Blob | null>;
export async function getQuickImagePreview(
  plugin: ExcalidrawPlugin,
  path: string,
  extension: "svg",
): Promise<string | null>;
export async function getQuickImagePreview(
  plugin: ExcalidrawPlugin,
  path: string,
  extension: "png" | "svg",
): Promise<Blob | string | null> {
  if (!plugin.settings.displayExportedImageIfAvailable) {
    return null;
  }
  const source = plugin.app.vault.getFileByPath(path);
  if (source) {
    const thumbnail = readFrameProperty(await plugin.app.vault.cachedRead(source));
    if (typeof thumbnail === "string" && thumbnail.trim()) return null;
  }
  const imagePath = getIMGFilename(path, extension);
  const file = plugin.app.vault.getAbstractFileByPath(imagePath);
  if (!file || !(file instanceof TFile)) {
    return null;
  }
  switch (extension) {
    case "png":
      return new Blob([await plugin.app.vault.readBinary(file)], {
        type: "image/png",
      });
    default:
      return await plugin.app.vault.read(file);
  }
}

export function scaleLoadedImage<T extends SceneWithElements>(
  scene: T,
  files: FileData[],
): {
  dirty: boolean;
  markdownImageChanged: boolean;
  scene: Omit<T, "elements"> & { elements: Mutable<ExcalidrawElement>[] };
} {
  let dirty = false;
  let markdownImageChanged = false;
  if (!files || !scene) {
    return {
      dirty,
      markdownImageChanged,
      scene: scene as unknown as Omit<T, "elements"> & {
        elements: Mutable<ExcalidrawElement>[];
      },
    };
  }

  const sceneElements = scene.elements as Mutable<ExcalidrawElement>[];

  for (const img of files.filter((f: FileData) => {
    if (!EXCALIDRAW_PLUGIN) {
      return true;
    } //this should never happen
    const ef = EXCALIDRAW_PLUGIN.filesMaster.get(f.id);
    if (!ef) {
      return true;
    } //mermaid SVG or equation
    const file = EXCALIDRAW_PLUGIN.app.vault.getAbstractFileByPath(
      ef.path.replace(/#.*$/, "").replace(/\|.*$/, ""),
    );
    if (file && file instanceof TFile) {
      return (
        file.extension === "md" || EXCALIDRAW_PLUGIN.isExcalidrawFile(file)
      );
    }
    return false;
  })) {
    const [imgWidth, imgHeight] = [img.size.width, img.size.height];
    const imgAspectRatio = imgWidth / imgHeight;

    sceneElements
      .filter(
        (e: ExcalidrawElement) => e.type === "image" && e.fileId === img.id,
      )
      .forEach((el: Mutable<ExcalidrawImageElement>) => {
        const [elWidth, elHeight] = [el.width, el.height];
        const [elX, elY] = [el.x, el.y];
        const previousCrop = el.crop ? { ...el.crop } : null;
        const cropChanged = () => previousCrop
          ? !el.crop || Object.entries(previousCrop).some(([key, value]) => el.crop?.[key as keyof ImageCrop] !== value)
          : Boolean(el.crop);
        const invalidateGeometry = () => {
          if (el.width === elWidth && el.height === elHeight && el.x === elX && el.y === elY && !cropChanged()) {
            return;
          }
          // Sizing below works in place. Explicitly advance the version so
          // Excalidraw invalidates cached bounds and shapes as well (#3014).
          mutateElement(el, new Map([[el.id, el]]), {
            width: el.width,
            height: el.height,
            x: el.x,
            y: el.y,
            crop: el.crop,
            version: el.version + 1,
          });
        };
        const maintainArea = img.shouldScale; //true if image should maintain its area, false if image should display at 100% its size
        const elCrop: ImageCrop = el.crop;
        const isCropped = Boolean(elCrop);

        if (
          (el.customData?.isAnchored && img.shouldScale) ||
          (!el.customData?.isAnchored && !img.shouldScale)
        ) {
          //customData.isAnchored is used by the Excalidraw component to disable resizing of anchored images
          //customData.isAnchored has no direct role in the calculation in the scaleLoadedImage function
          addAppendUpdateCustomData(
            el,
            img.shouldScale ? { isAnchored: false } : { isAnchored: true },
          );
          dirty = true;
        }

        const markdownImage = el.customData?.[
          MARKDOWN_IMAGE_CUSTOM_DATA_KEY
        ] as MarkdownImageCustomData | undefined;
        if (markdownImage) {
          const croppedGeometry = isCropped
            ? getMarkdownImageCropGeometry(el, img.size) : undefined;
          const geometry = croppedGeometry ?? getMarkdownImageDisplayGeometry({
            current: el,
            previousIntrinsic: markdownImage.renderedSize,
            nextIntrinsic: img.size,
            previousFlowWidth: markdownImage.render.width,
            nextFlowWidth: markdownImage.render.width,
          });
          if (
            el.x !== geometry.x ||
            el.y !== geometry.y ||
            el.width !== geometry.width ||
            el.height !== geometry.height
          ) {
            el.x = geometry.x;
            el.y = geometry.y;
            el.width = geometry.width;
            el.height = geometry.height;
            dirty = true;
            markdownImageChanged = true;
          }
          if (croppedGeometry) {
            el.crop = croppedGeometry.crop;
            if (cropChanged()) {
              dirty = true;
              markdownImageChanged = true;
            }
          }
          if (
            markdownImage.renderedSize?.width !== imgWidth ||
            markdownImage.renderedSize?.height !== imgHeight
          ) {
            setMarkdownImageRenderedSize(el, img.size);
            dirty = true;
            markdownImageChanged = true;
          }
          invalidateGeometry();
          return;
        }

        if (isCropped) {
          if (
            elCrop.naturalWidth !== imgWidth ||
            elCrop.naturalHeight !== imgHeight
          ) {
            dirty = true;
            //the current crop area may be maintained, need to calculate the new crop.x, crop.y offsets
            el.crop.y += (imgHeight - elCrop.naturalHeight) / 2;
            if (imgWidth < elCrop.width) {
              const scaleX = el.width / elCrop.width;
              el.crop.x = 0;
              el.crop.width = imgWidth;
              el.width = imgWidth * scaleX;
            } else {
              const previousGapX = elCrop.naturalWidth - elCrop.width;
              const gapX = imgWidth - elCrop.width;
              el.crop.x = previousGapX > 0 ? elCrop.x / previousGapX * gapX : gapX / 2;
              if (!Number.isFinite(el.crop.x) || el.crop.x < 0 || el.crop.x + elCrop.width > imgWidth) {
                el.crop.x = (imgWidth - elCrop.width) / 2;
              }
            }
            if (imgHeight < elCrop.height) {
              const scaleY = el.height / elCrop.height;
              el.crop.y = 0;
              el.crop.height = imgHeight;
              el.height = imgHeight * scaleY;
            } else {
              const previousGapY = elCrop.naturalHeight - elCrop.height;
              const gapY = imgHeight - elCrop.height;
              el.crop.y = previousGapY > 0 ? elCrop.y / previousGapY * gapY : gapY / 2;
              if (!Number.isFinite(el.crop.y) || el.crop.y < 0 || el.crop.y + elCrop.height > imgHeight) {
                el.crop.y = (imgHeight - elCrop.height) / 2;
              }
            }
            el.crop.naturalWidth = imgWidth;
            el.crop.naturalHeight = imgHeight;
            const noCrop =
              el.crop.width === imgWidth && el.crop.height === imgHeight;
            if (noCrop) {
              el.crop = null;
            }
          }
        } else if (el?.customData?.latexscale) {
          // scale latex
          const scale = el?.customData?.latexscale;
          dirty = true;
          const elNewHeight = imgHeight * scale.scaleY;
          const elNewWidth = imgWidth * scale.scaleX;
          el.height = elNewHeight;
          el.width = elNewWidth;
          // we won't need the latexscale anymore
          // if we don't delete it, it will (maybe wrongfully) scale it back when reloading the view
          addAppendUpdateCustomData(el, { latexscale: undefined });
        } else if (maintainArea) {
          const elAspectRatio = elWidth / elHeight;
          if (imgAspectRatio !== elAspectRatio) {
            dirty = true;
            const elNewHeight = Math.sqrt(
              (elWidth * elHeight * imgHeight) / imgWidth,
            );
            const elNewWidth = Math.sqrt(
              (elWidth * elHeight * imgWidth) / imgHeight,
            );
            el.height = elNewHeight;
            el.width = elNewWidth;
            el.y += (elHeight - elNewHeight) / 2;
            el.x += (elWidth - elNewWidth) / 2;
          }
        } else {
          //100% size
          if (elWidth !== imgWidth || elHeight !== imgHeight) {
            dirty = true;
            el.height = imgHeight;
            el.width = imgWidth;
            el.y += (elHeight - imgHeight) / 2;
            el.x += (elWidth - imgWidth) / 2;
          }
        }
        invalidateGeometry();
      });
  }
  return {
    dirty,
    markdownImageChanged,
    scene: scene as unknown as Omit<T, "elements"> & {
      elements: Mutable<ExcalidrawElement>[];
    },
  };
}

export function setLeftHandedMode(isLeftHanded: boolean) {
  if (DEVICE.isPhone) {
    return;
  } // no left-handed mode on phones
  EXCALIDRAW_PLUGIN.app.workspace
    .getLeavesOfType(VIEW_TYPE_EXCALIDRAW)
    .forEach((leaf) => {
      if (leaf.view instanceof ExcalidrawView) {
        leaf.view.setHandedness(isLeftHanded);
      }
    });
}

export function calculateUIModeValue(settings: ExcalidrawSettings): UIMode {
  const phoneMode = settings.phoneUIMode ?? "mobile";
  const tabletMode = settings.tabletUIMode ?? "compact";
  const desktopMode = settings.desktopUIMode ?? "tray";

  return DEVICE.isPhone
    ? phoneMode
    : DEVICE.isTablet
      ? tabletMode
      : DEVICE.isDesktop
        ? desktopMode
        : "tray";
}

export function setUIMode(app: App, settings: ExcalidrawSettings) {
  const uiMode = calculateUIModeValue(settings);
  getExcalidrawViews(app, true).forEach((view: ExcalidrawView) =>
    view.setUIMode(uiMode),
  );
}

export function isMaskFile(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): boolean {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    if (
      fileCache?.frontmatter &&
      getSafeFrontmatter(fileCache.frontmatter)[FRONTMATTER_KEYS.mask.name] !==
        null &&
      typeof getSafeFrontmatter(fileCache.frontmatter)[
        FRONTMATTER_KEYS.mask.name
      ] !== "undefined"
    ) {
      const safeFrontmatter = getSafeFrontmatter(fileCache.frontmatter);
      return Boolean(safeFrontmatter[FRONTMATTER_KEYS.mask.name]);
    }
  }
  return false;
}

export function hasExportTheme(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): boolean {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportDarkKey = FRONTMATTER_KEYS["export-dark"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportDarkKey] !== null &&
      typeof safeFrontmatter[exportDarkKey] !== "undefined"
    ) {
      return true;
    }
  }
  return false;
}

export function getExportTheme(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
  theme: string,
): string {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportDarkKey = FRONTMATTER_KEYS["export-dark"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportDarkKey] !== null &&
      typeof safeFrontmatter[exportDarkKey] !== "undefined"
    ) {
      return safeFrontmatter[exportDarkKey] ? "dark" : "light";
    }
  }
  return plugin.settings.exportWithTheme ? theme : "light";
}

export function shouldEmbedScene(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): boolean {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportEmbedSceneKey = FRONTMATTER_KEYS["export-embed-scene"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportEmbedSceneKey] !== null &&
      typeof safeFrontmatter[exportEmbedSceneKey] !== "undefined"
    ) {
      return safeFrontmatter[exportEmbedSceneKey];
    }
  }
  return plugin.settings.exportEmbedScene;
}

export function hasExportBackground(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): boolean {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportTransparentKey = FRONTMATTER_KEYS["export-transparent"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportTransparentKey] !== null &&
      typeof safeFrontmatter[exportTransparentKey] !== "undefined"
    ) {
      return true;
    }
  }
  return false;
}

export function getWithBackground(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): boolean {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportTransparentKey = FRONTMATTER_KEYS["export-transparent"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportTransparentKey] !== null &&
      typeof safeFrontmatter[exportTransparentKey] !== "undefined"
    ) {
      return !safeFrontmatter[exportTransparentKey];
    }
  }
  return plugin.settings.exportWithBackground;
}

export function getExportInternalLinks(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): boolean {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportInternalLinksKey =
      FRONTMATTER_KEYS["export-internal-links"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportInternalLinksKey] !== null &&
      typeof safeFrontmatter[exportInternalLinksKey] !== "undefined"
    ) {
      return safeFrontmatter[exportInternalLinksKey];
    }
  }
  return true;
}

export function getExportPadding(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): number {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    if (!fileCache?.frontmatter) {
      return plugin.settings.exportPaddingSVG;
    }

    const safeFrontmatter = getSafeFrontmatter(fileCache.frontmatter);
    const exportPaddingKey = FRONTMATTER_KEYS["export-padding"].name;

    if (
      safeFrontmatter[exportPaddingKey] !== null &&
      typeof safeFrontmatter[exportPaddingKey] !== "undefined"
    ) {
      const val = parseInt(String(safeFrontmatter[exportPaddingKey]));
      if (!isNaN(val)) {
        return val;
      }
    }

    //deprecated. Retained for backward compatibility
    const exportSvgPaddingKey = FRONTMATTER_KEYS["export-svgpadding"].name;
    if (
      safeFrontmatter[exportSvgPaddingKey] !== null &&
      typeof safeFrontmatter[exportSvgPaddingKey] !== "undefined"
    ) {
      const val = parseInt(String(safeFrontmatter[exportSvgPaddingKey]));
      if (!isNaN(val)) {
        return val;
      }
    }
  }
  return plugin.settings.exportPaddingSVG;
}

export function getPNGScale(
  plugin: ExcalidrawPlugin,
  file: TFile | null,
): NormalizedZoomValue {
  if (file) {
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    const safeFrontmatter = getSafeFrontmatter(fileCache?.frontmatter);
    const exportPngScaleKey = FRONTMATTER_KEYS["export-pngscale"].name;
    if (
      fileCache?.frontmatter &&
      safeFrontmatter[exportPngScaleKey] !== null &&
      typeof safeFrontmatter[exportPngScaleKey] !== "undefined"
    ) {
      const val = parseFloat(String(safeFrontmatter[exportPngScaleKey]));
      if (!isNaN(val) && val > 0) {
        return val as NormalizedZoomValue;
      }
    }
  }
  return plugin.settings.pngExportScale as NormalizedZoomValue;
}

export function fragWithHTML(html: string) {
  return createFragment((frag) => frag.appendChild(sanitizedFragment(html)));
}

/**REACT 18 
  //see also: https://github.com/zsviczian/obsidian-excalidraw-plugin/commit/b67d70c5196f30e2968f9da919d106ee66f2a5eb
  //https://github.com/zsviczian/obsidian-excalidraw-plugin/commit/cc9d7828c7ee7755c1ef942519c43df32eae249f
export const awaitNextAnimationFrame = async () => new Promise(requestAnimationFrame);
*/

//export const debug = function(){};

export function _getContainerElement(
  element:
    | (ExcalidrawElement & { containerId: ExcalidrawElement["id"] | null })
    | null,
  scene: SceneWithElements | null,
) {
  if (!element || !scene?.elements || element.type !== "text") {
    return null;
  }
  if (element.containerId) {
    return (
      getContainerElement(element, arrayToMap(scene.elements) as ElementsMap) ??
      null
    );
    //return scene.elements.find((el:ExcalidrawElement)=>el.id === element.containerId) ?? null;
  }
  return null;
}

function isHyperLink(link: string) {
  return (
    link &&
    !link.includes("\n") &&
    !link.includes("\r") &&
    link.match(/^https?:(\d*)?\/\/[^\s]*$/)
  );
}

export function isContainer(el: ExcalidrawElement) {
  return (
    el.type !== "arrow" && el.boundElements?.map((e) => e.type).includes("text")
  );
}

export function hyperlinkIsImage(data: string): boolean {
  if (!isHyperLink(data)) {
    return false;
  }
  const corelink = data.split("?")[0];
  return IMAGE_TYPES.contains(
    corelink.substring(corelink.lastIndexOf(".") + 1),
  );
}

export function getFilePathFromObsidianURL(data: string): string {
  if (!data) {
    return null;
  }
  if (!data.startsWith("obsidian://")) {
    return null;
  }

  try {
    const url = new URL(data);
    const fileParam = url.searchParams.get("file");
    if (!fileParam) {
      return null;
    }

    return decodeURIComponent(fileParam);
  } catch {
    return null;
  }
}

export function obsidianURLIsImage(data: string): boolean {
  if (!data) {
    return false;
  }
  if (!data.startsWith("obsidian://")) {
    return false;
  }

  try {
    const url = new URL(data);
    const fileParam = url.searchParams.get("file");
    if (!fileParam) {
      return false;
    }

    const decodedFile = decodeURIComponent(fileParam);
    const lastDotIndex = decodedFile.lastIndexOf(".");
    if (lastDotIndex === -1) {
      return false;
    }

    const extension = decodedFile.substring(lastDotIndex + 1);
    return IMAGE_TYPES.contains(extension);
  } catch {
    return false;
  }
}

export function hyperlinkIsYouTubeLink(link: string): boolean {
  return (
    isHyperLink(link) &&
    (link.startsWith(URLs.YOUTU_BE) ||
      link.startsWith(URLs.WWW_YOUTUBE_COM) ||
      link.startsWith(URLs.YOUTUBE_COM) ||
      link.startsWith("https//www.youtu.be")) &&
    link.match(/(youtu.be\/|v=)([^?/&]*)/) !== null
  );
}

export async function getYouTubeThumbnailLink(
  youtubelink: string,
): Promise<string> {
  //https://stackoverflow.com/questions/2068344/how-do-i-get-a-youtube-video-thumbnail-from-the-youtube-api
  //https://youtu.be/z8UkHGpykYU?t=60
  //https://www.youtube.com/watch?v=z8UkHGpykYU&ab_channel=VerbaltoVisual
  const parsed = youtubelink.match(/(youtu.be\/|v=)([^?/&]*)/);
  if (!parsed || !parsed[2]) {
    return null;
  }
  const videoId = encodeURIComponent(parsed[2]);

  let url = `${URLs.I_YTIMG_COM}/vi/${videoId}/maxresdefault.jpg`;
  let response = await requestUrl({
    url,
    method: "get",
    contentType: "image/jpeg",
    throw: false,
  });
  if (response && response.status === 200) {
    return url;
  }

  url = `${URLs.I_YTIMG_COM}/vi/${videoId}/hq720.jpg`;
  response = await requestUrl({
    url,
    method: "get",
    contentType: "image/jpeg",
    throw: false,
  });
  if (response && response.status === 200) {
    return url;
  }

  url = `${URLs.I_YTIMG_COM}/vi/${videoId}/mqdefault.jpg`;
  response = await requestUrl({
    url,
    method: "get",
    contentType: "image/jpeg",
    throw: false,
  });
  if (response && response.status === 200) {
    return url;
  }

  return `${URLs.I_YTIMG_COM}/vi/${videoId}/default.jpg`;
}

export function convertSVGStringToElement(svg: string): SVGSVGElement {
  const parser = new DOMParser();
  const doc = parser.parseFromString(makeEntitiesXmlSafe(svg), "image/svg+xml");

  if (doc.querySelector("parsererror")) {
    return;
  }

  const root = doc.documentElement;
  if (isInstanceOfSVGSVGElement(root)) {
    return root;
  }

  const nestedSvg = doc.querySelector("svg");
  if (isInstanceOfSVGSVGElement(nestedSvg)) {
    return nestedSvg;
  }
}

export function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // $& means the whole matched string
}

export function addYouTubeThumbnail(
  containerEl: HTMLElement,
  link: string,
  startAt?: number,
  style: string = "settings",
) {
  const wrapper = containerEl.createDiv({
    cls: `excalidraw-videoWrapper ${style}`,
  });

  const thumbnailUrl = `https://i.ytimg.com/vi/${link}/maxresdefault.jpg`;

  const anchor = wrapper.createEl("a", {
    attr: {
      href: `https://www.youtube.com/watch?v=${
        link
      }${startAt ? `&t=${startAt}` : ""}`,
      target: "_blank",
      rel: "noopener noreferrer",
    },
  });

  anchor.createEl("img", {
    attr: {
      src: thumbnailUrl || `https://i.ytimg.com/vi/${link}/default.jpg`,
      alt: "YouTube video thumbnail",
      style: "width: 100%; height: auto; cursor: pointer;",
    },
  });
}

// extending the missing types
// relying on the [Index, T] to keep a correct order
type TPromisePool<T, Index = number> = Pool<[Index, T][]> & {
  addEventListener: (
    type: "fulfilled",
    listener: (event: { data: { result: [Index, T] } }) => void,
  ) => (event: { data: { result: [Index, T] } }) => void;
  removeEventListener: (
    type: "fulfilled",
    listener: (event: { data: { result: [Index, T] } }) => void,
  ) => void;
};

export class PromisePool<T> {
  private readonly pool: TPromisePool<T>;
  private readonly entries: Record<number, T> = {};

  constructor(
    source: IterableIterator<Promise<void | readonly [number, T]>>,
    concurrency: number,
  ) {
    this.pool = new Pool(
      source as unknown as () => void | PromiseLike<[number, T][]>,
      concurrency,
    ) as TPromisePool<T>;
  }

  public all() {
    try {
      if (!this.pool) {
        return Promise.resolve(Object.values(this.entries));
      }

      const listener = (event: { data: { result: void | [number, T] } }) => {
        if (event.data.result) {
          // by default pool does not return the results, so we are gathering them manually
          // with the correct call order (represented by the index in the tuple)
          const [index, value] = event.data.result;
          this.entries[index] = value;
        }
      };

      this.pool.addEventListener("fulfilled", listener);

      return Promise.resolve(this.pool.start()).then(
        () => {
          window.setTimeout(() => {
            this.pool?.removeEventListener("fulfilled", listener);
          });
          return Object.values(this.entries);
        },
        () => {
          this.pool?.removeEventListener("fulfilled", listener);
          // return partial results if the pool was aborted/destroyed
          return Object.values(this.entries);
        },
      );
    } catch (error) {
      log("Error in PromisePool.all:", error);
      return Promise.resolve(Object.values(this.entries));
    }
  }
}
