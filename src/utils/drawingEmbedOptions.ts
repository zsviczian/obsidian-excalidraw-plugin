/** Embed selection and display preferences shared by Markdown previews and EA. */
import type ExcalidrawPlugin from "src/core/main";
import { parseEmbedAlias } from "src/core/editor/embedDimensions";
import type { App, TFile } from "obsidian";
import type { DrawingEmbedDisplay } from "src/types/drawingEmbedExportTypes";
import type { ExportSettings } from "src/types/exportUtilTypes";
import { isObsidianThemeDark } from "./obsidianUtils";
import { getEmbeddedFilenameParts, isImagePartRef } from "./embeddedFilenameParts";
import { getExportTheme, getWithBackground, hasExportTheme, isMaskFile } from "./utils";

/** The Markdown renderer treats normal fragments as text and these fragments as images. */
export function isDrawingImageReference(src: string): boolean {
  const parts = getEmbeddedFilenameParts(src);
  return isImagePartRef(parts) || (parts.hasBlockref && parts.blockref === "as-image");
}

/** Resolve against the containing note, including same-file image references. */
export function resolveDrawingEmbedTarget(app: App, src: string, sourcePath: string): TFile | null {
  if (!src) return null;
  const parts = getEmbeddedFilenameParts(src);
  const filename = parts.hasClippedArearef ? parts.filepath : src.split("#", 1)[0];
  return filename ? app.metadataCache.getFirstLinkpathDest(filename, sourcePath)
    : isDrawingImageReference(src) ? app.vault.getFileByPath(sourcePath) : null;
}

/** Preserve Markdown's embed-side preference and text fragments while allowing explicit image references. */
export function drawingEmbedShowsMarkdown(app: App, file: TFile, src: string): boolean {
  if (isDrawingImageReference(src)) return false;
  const parts = getEmbeddedFilenameParts(src);
  return parts.hasBlockref || parts.hasSectionref ||
    Boolean(app.metadataCache.getFileCache(file)?.frontmatter?.["excalidraw-embed-md"]);
}

/** Resolve effective width, height and styling from the same preferences as native embeds. */
export function getDrawingEmbedDisplay(
  plugin: ExcalidrawPlugin, filename = "", alias?: string, width?: string, height?: string,
): DrawingEmbedDisplay {
  const configuredHeight = parseInt(plugin.settings.height) ? plugin.settings.height : "";
  const configuredWidth = parseInt(plugin.settings.width) ? plugin.settings.width : configuredHeight ? "" : "400";
  const parts = alias && (!filename || !alias.startsWith(filename)) ? parseEmbedAlias(alias) : undefined;
  return {
    width: (parts?.width ?? (width || configuredWidth)) || undefined,
    height: (parts?.height ?? (height || configuredHeight)) || undefined,
    style: parts?.style && (!filename || !parts.style.startsWith(filename)) ? parts.style : undefined,
  };
}

/** Native PNG preview density follows the nominal embed width, independently of layout. */
export function getDrawingEmbedScale(width?: string): number {
  const value = parseInt(width);
  return value >= 2400 ? 5 : value >= 1800 ? 4 : value >= 1200 ? 3 : value >= 600 ? 2 : 1;
}

/** Resolve drawing frontmatter and the preview theme in the requesting window. */
export function getDrawingEmbedAppearance(
  plugin: ExcalidrawPlugin, file: TFile, owner?: Document,
): { settings: ExportSettings; theme?: string } {
  const forcedTheme = hasExportTheme(plugin, file) ? getExportTheme(plugin, file, "light") : undefined;
  const dark = owner?.body ? owner.body.classList.contains("theme-dark") : isObsidianThemeDark();
  const theme = forcedTheme ?? (plugin.settings.previewMatchObsidianTheme
    ? dark ? "dark" : "light" : !plugin.settings.exportWithTheme ? "light" : undefined);
  return { theme, settings: {
    withBackground: getWithBackground(plugin, file),
    withTheme: Boolean(theme) || plugin.settings.exportWithTheme,
    isMask: isMaskFile(plugin, file),
    drawingThumbnail: true,
  } };
}
