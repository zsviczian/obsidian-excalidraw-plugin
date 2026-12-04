import type ExcalidrawView from "../ExcalidrawView";

/** Block standalone Save As only while this drawing's editor owns keyboard focus. */
export function handleSaveAsShortcut(
  view: ExcalidrawView,
  event: KeyboardEvent,
): boolean {
  if (
    !(event.ctrlKey || event.metaKey) || !event.shiftKey || event.altKey ||
    event.key.toLowerCase() !== "s"
  ) return false;
  const target = event.target as HTMLElement | null;
  if (
    !view.excalidrawAPI || !view.file || view.isClosingOrMigrating() ||
    target?.ownerDocument !== view.ownerDocument ||
    target !== view.ownerDocument.activeElement ||
    !view.containerEl.contains(target) ||
    target.closest(".excalidraw__embeddable-container")
  ) return false;
  event.preventDefault();
  event.stopPropagation();
  return true;
}

/**
 * Submit the owning text editor before forcing a vault save. Capture runs before
 * Excalidraw's textarea handler, which otherwise invokes standalone file export.
 * Blur retains the existing text-submission, history and mobile cleanup path.
 */
export function handleTextSaveShortcut(
  view: ExcalidrawView,
  event: KeyboardEvent,
): boolean {
  if (
    !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey ||
    event.key.toLowerCase() !== "s"
  ) {
    return false;
  }
  const editable = event.target as HTMLTextAreaElement | null;
  const api = view.excalidrawAPI;
  const file = view.file;
  if (
    !api || !file || view.isClosingOrMigrating() ||
    editable?.tagName !== "TEXTAREA" ||
    !editable.classList.contains("excalidraw-wysiwyg") ||
    editable.ownerDocument !== view.ownerDocument ||
    editable !== view.ownerDocument.activeElement ||
    !view.containerEl.contains(editable)
  ) {
    return false;
  }
  event.preventDefault();
  event.stopPropagation();
  // React must commit submission before the save coordinator captures its scene.
  view.packages.reactDOM.flushSync(() => editable.blur());
  if (
    view.excalidrawAPI === api && view.file === file &&
    !view.isClosingOrMigrating()
  ) {
    void view.forceSave(false, true);
  }
  return true;
}
