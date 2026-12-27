/** Saved copy-dialog defaults, keyed by selection context and reference variant. */
export type CopyReferenceTab = "element" | "area" | "group" | "frame";
export type CopyReferenceKind = CopyReferenceTab | "clippedArea" | "clippedFrame";
export type CopyReferenceFormat = "link" | "embed";
export type CopyReferenceSelection = "text" | "frame" | "group" | "polygon" | "shape" | "element" | "multiple";

export interface CopyReferenceOptions {
  format?: CopyReferenceFormat;
  anchor?: boolean;
  showShape?: boolean;
  frameByName?: boolean;
}

export interface CopyReferenceDefaults {
  tab?: CopyReferenceTab;
  clippedArea?: boolean;
  clippedFrame?: boolean;
  references?: Partial<Record<CopyReferenceKind, CopyReferenceOptions>>;
}

export type CopyImageReferencePreferences = Partial<Record<CopyReferenceSelection, CopyReferenceDefaults>>;
