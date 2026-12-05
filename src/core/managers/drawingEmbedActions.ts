import type { DrawingEmbedActions } from "src/types/drawingEmbedTypes";

// A generated image owns its capabilities. No plugin/editor lookup through DOM globals.
const actions = new WeakMap<Element, DrawingEmbedActions>();
let labelId = 0;

/** Shares the plugin's current preference across mounted Markdown views. */
export class DrawingEmbedToolbarVisibility {
  private visible = true;
  private readonly listeners = new Set<(visible: boolean) => void>();

  setVisible(visible: boolean): void {
    if (this.visible === visible) return;
    this.visible = visible;
    for (const listener of this.listeners) listener(visible);
  }

  subscribe(listener: (visible: boolean) => void): () => void {
    this.listeners.add(listener);
    listener(this.visible);
    return () => { this.listeners.delete(listener); };
  }
}

/** Name an element without triggering Obsidian's aria-label hover tooltip. */
export function labelDrawingEmbedControl(element: HTMLElement, text: string): void {
  const id = `excalidraw-embed-label-${++labelId}`;
  element.removeAttribute("aria-label");
  element.setAttribute("aria-labelledby", id);
  element.createSpan({ cls: "excalidraw-embed-accessible-label", text, attr: { id } });
}

/** Publish capabilities only for images produced by the drawing renderer. */
export function setDrawingEmbedActions(image: Element, value: DrawingEmbedActions): void {
  actions.set(image, value);
}

/** Unrecognized, ordinary or stale image nodes have no drawing capabilities. */
export function getDrawingEmbedActions(image: Element): DrawingEmbedActions | undefined {
  return actions.get(image);
}
