/** Public input and output contracts for rendering saved Markdown drawing embeds. */
import type { TFile } from "obsidian";
import type { FileId } from "@zsviczian/excalidraw/types/element/src/types";
import type { FileData } from "./embeddedFileLoaderTypes";

/** An image referenced by the rendered part of a saved drawing. */
export interface DrawingEmbedAssetRequest {
  readonly drawing: TFile;
  readonly id: FileId;
  readonly file: TFile | null;
  readonly link: string | null;
  readonly signal?: AbortSignal;
}

/** Image bytes and intrinsic size supplied by a script in place of native asset loading. */
export type DrawingEmbedAsset = Pick<FileData, "dataURL" | "mimeType" | "size"> &
  Partial<Pick<FileData, "hasSVGwithBitmap" | "shouldScale">>;

/** Options for rendering a drawing referenced by Markdown from a saved note. */
export interface DrawingEmbedExportOptions {
  /** Vault-relative path of the note containing the link. Required for self and relative links. */
  sourcePath: string;
  /** Defaults to the configured preview format, with both SVG preview modes returning SVG. */
  format?: "svg" | "png";
  /** Override the effective preview theme for this rendition. */
  theme?: "light" | "dark";
  /** PNG pixel density. Defaults to the density derived from the embed's display width. */
  scale?: number;
  /** Defaults to the EA view's document, or the main document when there is no view. */
  document?: Document;
  signal?: AbortSignal;
  /** Replaces native scene asset loading. Null omits an image. Requests are made sequentially. */
  resolveAsset?: (request: DrawingEmbedAssetRequest) => DrawingEmbedAsset | null | Promise<DrawingEmbedAsset | null>;
  /** Maps each SVG element link. Null removes it. This takes precedence over the global export hook. */
  mapLink?: (link: string, drawing: TFile) => string | null;
  /** Include font data in the SVG. Defaults to true for a self-contained image. */
  inlineFonts?: boolean;
}

/** Authored or configured display dimensions, separate from raster pixel dimensions. */
export interface DrawingEmbedDisplay {
  readonly width?: string;
  readonly height?: string;
  readonly style?: string;
  /** Effective rendering theme when it is resolved before loading the saved scene. */
  readonly theme?: "light" | "dark";
}

/** An image preview or the Markdown target selected by the embed's native rules. */
export type DrawingEmbedExportResult =
  | { readonly kind: "markdown"; readonly file: TFile; readonly subpath: string }
  | ({ readonly kind: "svg"; readonly file: TFile; readonly svg: SVGSVGElement } & DrawingEmbedDisplay)
  | ({ readonly kind: "png"; readonly file: TFile; readonly png: Blob } & DrawingEmbedDisplay);
