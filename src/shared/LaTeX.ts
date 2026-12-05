import { DataURL } from "@zsviczian/excalidraw/types/excalidraw/types";
import chroma from "chroma-js";
import { TFile } from "obsidian";
import ExcalidrawView from "../view/ExcalidrawView";
import { FileData, MimeType } from "src/types/embeddedFileLoaderTypes";
import { FileId } from "@zsviczian/excalidraw/types/element/src/types";
import ExcalidrawPlugin from "src/core/main";
import type { ExcalidrawExtrasAPI } from "@zsviczian/excalidraw-extras-api";
import type { MathJaxRenderOptions } from "src/types/mathJaxTypes";
import type { ClipboardData } from "@zsviczian/excalidraw/types/excalidraw/clipboard";
import type { Mutable } from "@zsviczian/excalidraw/types/common/src/utility-types";
import type { ExcalidrawImageWithCustomData, ExcalidrawLatexCustomData } from "src/utils/elementCustomDataUtils";
import type { ExcalidrawData } from "./ExcalidrawData";
import { CaptureUpdateAction, fileid } from "src/constants/constants";
import type { BinaryFileData } from "@zsviczian/excalidraw/types/excalidraw/types";
import { decodeSVGDataURL } from "src/utils/svgImageUtils";
import { svgToBase64 } from "src/utils/embeddedAssetUtils";

/** Legacy transparent image strokes use MathJax's default ink. */
function getEquationInk(stroke: string | undefined): string | null {
  let ink = stroke?.trim().toLowerCase();
  if (!ink || ink === "transparent") return null;
  if (!/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/.test(ink)) {
    if (!chroma.valid(ink)) return null;
    ink = chroma(ink).hex();
  }
  return ink === "#000000" ? null : ink;
}

/** Leave MathJax's explicit TeX fill and stroke attributes intact. */
export function colorEquationSVG(dataURL: DataURL, stroke: string | undefined, document: Document): DataURL {
  return tintEquationSVG(dataURL, getEquationInk(stroke), document);
}

function tintEquationSVG(dataURL: DataURL, ink: string | null, document: Document): DataURL {
  try {
    const svg = new document.defaultView.DOMParser().parseFromString(decodeSVGDataURL(dataURL), "image/svg+xml").documentElement;
    if (svg.localName !== "svg" || svg.getAttribute("color") === ink) return dataURL;
    if (ink) svg.setAttribute("color", ink);
    else svg.removeAttribute("color");
    return svgToBase64(svg.outerHTML) as DataURL;
  } catch {
    return dataURL;
  }
}

const renderedInk = new WeakMap<BinaryFileData, string | null>();

/** Refresh SVGs from the current stroke, including after undo/redo and binary imports. */
export function refreshEquationColors(view: ExcalidrawView): void {
  const api = view.excalidrawAPI;
  const drawing = view.excalidrawData;
  if (!drawing || !drawing.getEquationEntries()?.next().value) return;
  const files = api.getFiles();
  const changed: BinaryFileData[] = [];
  const inksByFile = new Map<FileId, string | null>();
  const elements = api.getSceneElementsIncludingDeleted().map(element => {
    if (element.isDeleted || element.type !== "image" || !element.fileId) return element;
    const equation = drawing.getEquation(element.fileId);
    const file = files[element.fileId];
    if (!equation || !equation.isLoaded || file?.mimeType !== "image/svg+xml") return element;
    const ink = getEquationInk(element.strokeColor);
    if (inksByFile.has(file.id)) {
      if (inksByFile.get(file.id) === ink) return element;
      // Copies temporarily share a binary before the drawing's next save.
      // Keep that binary for the first ink and give differing ink its own file.
      const id = fileid() as FileId;
      drawing.setEquation(id, { latex: equation.latex, isLoaded: true });
      const tinted = { ...file, id, dataURL: tintEquationSVG(file.dataURL, ink, view.ownerDocument) };
      renderedInk.set(tinted, ink);
      changed.push(tinted);
      return { ...element, fileId: id };
    }
    inksByFile.set(file.id, ink);
    if (renderedInk.has(file) && renderedInk.get(file) === ink) return element;
    const dataURL = tintEquationSVG(file.dataURL, ink, view.ownerDocument);
    if (dataURL === file.dataURL) renderedInk.set(file, ink);
    else {
      const tinted = { ...file, dataURL };
      renderedInk.set(tinted, ink);
      changed.push(tinted);
    }
    return element;
  });
  if (!changed.length) return;
  if (changed.some(file => !files[file.id])) view.updateScene({ elements, captureUpdate: CaptureUpdateAction.NEVER });
  api.addFiles(changed);
}


/** Register pasted equations before the editor merges their binary files. */
export function preparePastedEquations(data: ClipboardData, drawing: ExcalidrawData): void {
  const remappedFiles = new Set<FileId>();
  const elements = data.elements ?? [];
  for (const element of elements) {
    if (element.type !== "image" || !element.fileId) continue;
    const image = element as Mutable<ExcalidrawImageWithCustomData<ExcalidrawLatexCustomData>>;
    const latex = image.customData?.latex;
    if (typeof latex !== "string" || !latex) continue;
    const fileId = image.fileId;
    if (drawing.getFile(fileId) || drawing.getMermaid(fileId)) continue;
    const existing = drawing.getEquation(fileId);
    if (existing?.latex === latex) continue;

    // Editing a formula retains the source drawing's file ID. If this
    // destination has an earlier version, preserve its registry and bitmap.
    const file = data.files?.[fileId];
    if (existing) {
      image.fileId = fileid() as FileId;
      if (file) {
        data.files[image.fileId] = { ...file, id: image.fileId };
        remappedFiles.add(fileId);
      }
    }
    drawing.setEquation(image.fileId, { latex, isLoaded: !existing || !!file });
  }
  if (!remappedFiles.size) return;
  for (const element of elements) {
    if (element.type === "image") remappedFiles.delete(element.fileId);
  }
  for (const fileId of remappedFiles) delete data.files[fileId];
}

type Tex2DataURLWithOptions = (
  tex: string,
  scale?: number,
  preamble?: string | null,
  options?: MathJaxRenderOptions,
) => ReturnType<ExcalidrawExtrasAPI["mathjax"]["tex2dataURL"]>;

export const updateEquation = async (
  equation: string,
  fileId: FileId,
  view: ExcalidrawView,
  addFiles: (files: FileData[], view: ExcalidrawView) => void,
) => {
  // view.plugin gives us access to the gateway
  const api = view.excalidrawAPI;
  const drawing = view.excalidrawData;
  const data = await tex2dataURL(equation, 4, view.plugin);
  if (data && view.excalidrawAPI === api && view.excalidrawData === drawing &&
    !view.isClosingOrMigrating() && drawing.getEquation(fileId)?.latex === equation) {
    const files: FileData[] = [];
    files.push({
      mimeType: data.mimeType,
      id: fileId,
      dataURL: colorEquationSVG(data.dataURL, api.getSceneElements().find(element =>
        element.type === "image" && element.fileId === fileId)?.strokeColor, view.ownerDocument),
      created: data.created,
      size: data.size,
      hasSVGwithBitmap: false,
      shouldScale: true,
    });
    addFiles(files, view);
  }
};

export async function tex2dataURL(
  tex: string,
  scale: number = 4,
  plugin: ExcalidrawPlugin,
  options?: MathJaxRenderOptions,
): Promise<{
  mimeType: MimeType;
  fileId: FileId;
  dataURL: DataURL;
  created: number;
  size: { height: number; width: number };
} | null> {
  // 1. Ask the gateway to verify the Extras plugin and return the MathJax API
  const mathjaxAPI = await plugin.extrasGateway.getMathJax();

  if (!mathjaxAPI) {
    // The Gateway handles the user prompts. If it returns null, the user cancelled,
    // or they don't have the plugin/proper version. We abort cleanly.
    return null;
  }

  // 2. Resolve Preamble File using cachedRead for performance
  let preambleStr: string | null = null;
  const preamblePath = plugin.settings.latexPreambleLocation || "preamble.sty";
  const preambleFile = plugin.app.vault.getAbstractFileByPath(preamblePath);

  if (preambleFile instanceof TFile) {
    preambleStr = await plugin.app.vault.cachedRead(preambleFile);
  }

  // 3. Hand the request off to the cleanly isolated Extras plugin
  // The runtime component version gate guarantees this additive signature even
  // while the separately published API typings remain on the previous version.
  const mathjaxAPIWithOptions: { tex2dataURL: Tex2DataURLWithOptions } =
    mathjaxAPI;
  return (await mathjaxAPIWithOptions.tex2dataURL(
    tex,
    scale,
    preambleStr,
    options,
  )) as {
    mimeType: MimeType;
    fileId: FileId;
    dataURL: DataURL;
    created: number;
    size: { height: number; width: number };
  } | null;
}

export const clearMathJaxVariables = (plugin: ExcalidrawPlugin) => {
  // Try to access without prompting the user.
  // If the plugin is disabled, we don't need to clear variables anyway.
  const api = plugin.app.plugins.plugins["excalidraw-extras"]
    ?.api as ExcalidrawExtrasAPI;
  if (api?.mathjax) {
    api.mathjax.clearMathJaxVariables();
  }
};
