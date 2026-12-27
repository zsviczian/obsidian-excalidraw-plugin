/** Narrow renderer, dialog and editor capabilities for drawing embed controls. */
import type { App } from "obsidian";
import type { DrawingFrameChoice, DrawingFrameReference } from "./frameTypes";

export interface LocatedDrawingEmbed {
  from: number;
  text: string;
  target: string;
}

export interface DrawingEmbedPreview {
  create: (isCurrent: () => boolean) => Promise<HTMLElement>;
  discard: (element: HTMLElement) => void;
  upgrade?: (isCurrent: () => boolean, signal: AbortSignal) => Promise<HTMLElement>;
}

export interface DrawingEmbedActions extends DrawingEmbedPreview {
  app: App;
  target: string;
  openDrawing: (event: MouseEvent) => void;
  getOpenTooltip: () => string;
  isCurrent: () => boolean;
  frames?: readonly DrawingFrameChoice[];
  padding?: {
    value: number;
    getAreaOptions?: () => Promise<{ max: number; canClip: boolean }>;
    create: (padding: number | null | undefined, isCurrent: () => boolean, hideShape?: boolean, clippedArea?: boolean) => Promise<HTMLElement>;
  };
}

export interface EmbedSourceBinding {
  readonly text: string;
  isCurrent(): boolean;
  replace(text: string): boolean;
  replacePadding?(padding: number | null | undefined, hideShape?: boolean, clippedArea?: boolean): boolean;
  replaceFrame?(reference: DrawingFrameReference | null | undefined, clippedFrame?: boolean): boolean;
  select(): boolean;
}
