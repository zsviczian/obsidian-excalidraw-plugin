import type { ExcalidrawElement } from "@zsviczian/excalidraw/types/element/src/types";
import type { CopyReferenceFormat, CopyReferenceSelection, CopyReferenceTab } from "src/types/copyImageReferenceTypes";

/** Distinguish an edited group member from a whole-group selection. */
export function getCopyReferenceSelection(
  elements: readonly ExcalidrawElement[], wholeGroup: boolean, clippingShape: ExcalidrawElement | undefined,
): CopyReferenceSelection {
  if (elements.length === 1 && elements[0].type === "frame") return "frame";
  if (wholeGroup) return "group";
  if (elements.length > 1) return "multiple";
  if (elements[0]?.type === "text") return "text";
  if (clippingShape?.type === "line") return "polygon";
  return clippingShape ? "shape" : "element";
}

/** Restore an available saved tab, with defaults based on what is selected. */
export function getCopyReferenceTab(
  selection: CopyReferenceSelection, available: readonly CopyReferenceTab[], saved?: CopyReferenceTab,
): CopyReferenceTab {
  if (available.includes(saved)) return saved;
  const preferred = selection === "text" ? "element" : selection === "frame" || selection === "group" ? selection : "area";
  return available.includes(preferred) ? preferred : "area";
}

/** Shorten only the preview path, retaining the basename, fragment, and alias. */
export function formatCopyReference(
  path: string, fragment: string, alias: string, format: CopyReferenceFormat, anchor: boolean, compact = false,
): string {
  const slash = path.lastIndexOf("/");
  const displayedPath = compact && slash !== -1 ? "..." + path.slice(slash) : path;
  const suffix = alias || (format === "embed" && anchor ? "100%" : "");
  return `${format === "embed" ? "!" : ""}[[${displayedPath}${fragment}${suffix ? `|${suffix}` : ""}]]`;
}
