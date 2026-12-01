/** Detached rendering of saved Markdown drawing embeds for Excalidraw Automate. */
import type ExcalidrawPlugin from "src/core/main";
import { readDrawingEmbedToken } from "src/core/editor/embedDimensions";
import { EmbeddedFilesLoader, type EmbeddedFilesDataSource } from "src/shared/EmbeddedFileLoader";
import type { DrawingEmbedDisplay, DrawingEmbedExportOptions, DrawingEmbedExportResult } from "src/types/drawingEmbedExportTypes";
import type { FileData } from "src/types/embeddedFileLoaderTypes";
import { PreviewImageType } from "src/types/utilTypes";
import type { FileId } from "@zsviczian/excalidraw/types/element/src/types";
import {
  drawingEmbedShowsMarkdown,
  getDrawingEmbedAppearance,
  getDrawingEmbedDisplay,
  getDrawingEmbedScale,
  resolveDrawingEmbedTarget,
} from "./drawingEmbedOptions";
import { createPNG, createSVG } from "./excalidrawAutomateUtils";
import { getEmbeddedFilenameParts } from "./embeddedFilenameParts";
import { getExportPadding } from "./utils";

/** Resolve an authored embed or a bare link string through the native dimension grammar. */
function readLink(value: string): { target: string; alias?: string } | null {
  const text = value.trim();
  const token = readDrawingEmbedToken(text);
  if (token) {
    if (token.text !== text) return null;
    const alias = text.slice(token.aliasFrom, token.aliasTo);
    if (token.wiki) return { target: token.target.trim(), alias };
    try { return { target: decodeURI(token.target), alias }; }
    catch { return null; }
  }
  if (!text || text.startsWith("!")) return null;
  const pipe = /\\?\|/.exec(text);
  return pipe ? { target: text.slice(0, pipe.index).trim(), alias: text.slice(pipe.index + pipe[0].length) } : { target: text };
}

/** Replace native image reads with an explicit, invocation-local resolver. */
async function loadDrawingEmbedAssets(
  data: EmbeddedFilesDataSource,
  ids: ReadonlySet<FileId> | undefined,
  resolveAsset: NonNullable<DrawingEmbedExportOptions["resolveAsset"]>,
  check: () => void,
  signal?: AbortSignal,
): Promise<FileData[]> {
  const files: FileData[] = [], seen = new Set<FileId>();
  for (const element of data.scene.elements) {
    if (element.isDeleted || element.type !== "image" || !element.fileId ||
        seen.has(element.fileId) || (ids && !ids.has(element.fileId))) continue;
    const id = element.fileId;
    seen.add(id);
    const stored = data.getFile(id);
    check();
    const asset = await resolveAsset({
      drawing: data.file, id, file: stored?.file ?? null, link: stored?.linkParts?.original ?? stored?.hyperlink ?? null, signal,
    });
    check();
    if (!asset) continue;
    const mimePrefix = `data:${asset.mimeType}`;
    const matchingMime = asset.dataURL.startsWith(`${mimePrefix};`) || asset.dataURL.startsWith(`${mimePrefix},`);
    if (!matchingMime || !asset.mimeType.startsWith("image/") ||
        ![asset.size.width, asset.size.height].every(dimension => Number.isFinite(dimension) && dimension > 0)) {
      throw new TypeError("Drawing embed assets require image data URLs and positive dimensions");
    }
    files.push({ id, dataURL: asset.dataURL, mimeType: asset.mimeType, created: data.file.stat.mtime, size: asset.size,
      hasSVGwithBitmap: asset.hasSVGwithBitmap ?? false, shouldScale: asset.shouldScale ?? false });
  }
  return files;
}

/** Render from the saved drawing in a detached, per-call export session. */
export async function renderMarkdownDrawingEmbed(
  plugin: ExcalidrawPlugin, linkText: string, options: DrawingEmbedExportOptions, owner: Document,
): Promise<DrawingEmbedExportResult | null> {
  const { signal, resolveAsset, mapLink } = options;
  signal?.throwIfAborted();
  const link = readLink(linkText);
  if (!link) return null;
  const file = resolveDrawingEmbedTarget(plugin.app, link.target, options.sourcePath) ??
    (link.target.startsWith("#") ? plugin.app.vault.getFileByPath(options.sourcePath) : null);
  if (!file || !plugin.isExcalidrawFile(file)) return null;
  const parts = getEmbeddedFilenameParts(link.target);
  if (drawingEmbedShowsMarkdown(plugin.app, file, link.target)) {
    return { kind: "markdown", file, subpath: parts.linkpartReference };
  }

  const { path, stat: { mtime, size } } = file;
  const current = () => !signal?.aborted && plugin.app.vault.getFileByPath(path) === file &&
    file.path === path && file.stat.mtime === mtime && file.stat.size === size;
  const check = () => {
    signal?.throwIfAborted();
    if (!current()) throw new Error("Drawing changed during embed rendering");
  };
  const { settings, theme: previewTheme } = getDrawingEmbedAppearance(plugin, file, owner);
  const theme = options.theme ?? previewTheme;
  if (options.theme) settings.withTheme = true;
  const display: DrawingEmbedDisplay = { ...getDrawingEmbedDisplay(plugin, "", link.alias), ...(theme === "light" || theme === "dark" ? { theme } : {}) };
  const padding = parts.padding ?? getExportPadding(plugin, file);
  const whole = parts.hasFrameref && !(parts.blockref ?? parts.sectionref);
  const template = path + (whole ? "" : parts.linkpartReference);
  settings.drawingThumbnail = !whole;
  if (parts.hasClippedFrameref) settings.frameRendering = { enabled: true, name: false, outline: false, clip: true };
  const format = options.format ?? (plugin.settings.previewImageType === PreviewImageType.PNG ? "png" : "svg");
  const scale = options.scale ?? getDrawingEmbedScale(display.width);
  if (format === "png" && (!Number.isFinite(scale) || scale <= 0)) throw new RangeError("PNG scale must be positive and finite");

  await plugin.awaitInit();
  check();
  const loader = new EmbeddedFilesLoader(plugin, theme === undefined ? undefined : theme === "dark");
  const abort = () => { loader.terminate = true; };
  const drawing = { file, current, mapLink: format === "svg" ? mapLink : undefined, loadAssets: resolveAsset
    ? (data: EmbeddedFilesDataSource, ids?: ReadonlySet<FileId>) => loadDrawingEmbedAssets(data, ids, resolveAsset, check, signal) : undefined };
  signal?.addEventListener("abort", abort, { once: true });
  try {
    if (format === "png") {
      const png = await createPNG(template, scale, settings, loader, theme, null, null, [], plugin, 0,
        padding, undefined, undefined, drawing);
      check();
      return png ? { kind: "png", file, png, ...display } : null;
    }
    settings.skipInliningFonts = options.inlineFonts === false;
    const svg = await createSVG(template, options.inlineFonts !== false, settings, loader, theme, null, null, [],
      plugin, 0, padding, undefined, true, true, undefined, drawing);
    check();
    return svg ? { kind: "svg", file, svg: svg.ownerDocument === owner ? svg : owner.importNode(svg, true), ...display } : null;
  } catch (error) {
    check();
    throw error;
  } finally {
    loader.terminate = true;
    loader.emptyPDFDocsMap();
    signal?.removeEventListener("abort", abort);
  }
}
