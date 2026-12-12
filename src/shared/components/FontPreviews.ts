import { removeStyle, setStyle } from "src/utils/styleUtils";

const MAX_CACHED_PREVIEWS = 40;
const MAX_CONCURRENT = 3;
const PREVIEW_DELAY = 160;

/** Owns the requests and temporary FontFaces for a single font chooser. */
export class FontPreviews {
  private readonly rows = new Map<HTMLElement, {family: string; visible: boolean}>();
  private readonly faceByFamily = new Map<string, FontFace>();
  private readonly pending = new Map<string, AbortController>();
  private readonly failed = new Set<string>();
  private readonly observer?: IntersectionObserver;
  private readonly FontFaceConstructor?: typeof FontFace;
  private timer?: number;
  private closed = false;

  constructor(private readonly viewport: HTMLElement,
    private readonly fetchPreview: (family: string, signal: AbortSignal) =>
      Promise<{source: ArrayBuffer | string; descriptors?: FontFaceDescriptors}>) {
    const owner = viewport.ownerDocument.defaultView;
    if (!owner) return;
    this.FontFaceConstructor = Reflect.get(owner, "FontFace");
    if (!this.FontFaceConstructor || !owner.IntersectionObserver) return;
    this.observer = new owner.IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries) {
        const row = this.rows.get(target as HTMLElement);
        if (row) row.visible = isIntersecting;
      }
      this.schedule();
    }, {root: viewport});
  }

  observe(family: string, element: HTMLElement): void {
    if (!this.observer || this.closed) return;
    const previous = this.rows.get(element);
    if (previous?.family === family) return;
    if (previous) removeStyle(element, ["fontFamily"]);
    this.rows.set(element, {family, visible: previous?.visible ?? false});
    this.observer.observe(element);
    this.schedule();
  }

  private schedule(): void {
    if (this.closed || this.timer !== undefined) return;
    this.timer = window.setTimeout(() => {
      this.timer = undefined;
      this.loadVisible();
    }, PREVIEW_DELAY);
  }

  private loadVisible(): void {
    const visible = new Set<string>();
    for (const [element, row] of this.rows) {
      if (!this.viewport.contains(element)) {
        this.observer?.unobserve(element);
        this.rows.delete(element);
      } else if (row.visible) {
        visible.add(row.family);
        const face = this.faceByFamily.get(row.family);
        if (face) {
          this.faceByFamily.delete(row.family);
          this.faceByFamily.set(row.family, face);
          setStyle(element, {fontFamily: face.family});
        } else if (element.style.fontFamily) {
          removeStyle(element, ["fontFamily"]);
        }
      }
    }
    for (const [family, request] of this.pending) {
      if (!visible.has(family)) request.abort();
    }
    for (const family of this.failed) {
      if (!visible.has(family)) this.failed.delete(family);
    }
    for (const [family, face] of this.faceByFamily) {
      if (this.faceByFamily.size <= MAX_CACHED_PREVIEWS) break;
      if (visible.has(family)) continue;
      this.viewport.ownerDocument.fonts.delete(face);
      this.faceByFamily.delete(family);
    }
    for (const family of visible) {
      if (this.pending.size >= MAX_CONCURRENT) break;
      if (!this.faceByFamily.has(family) && !this.pending.has(family) && !this.failed.has(family)) this.load(family);
    }
  }

  private load(family: string): void {
    const controller = new AbortController();
    this.pending.set(family, controller);
    const work = async () => {
      const {source, descriptors} = await this.fetchPreview(family, controller.signal);
      if (controller.signal.aborted) return;
      const face = new this.FontFaceConstructor(`excalidraw-preview-${crypto.randomUUID()}`, source, descriptors);
      await face.load();
      if (controller.signal.aborted) return;
      this.viewport.ownerDocument.fonts.add(face);
      this.faceByFamily.set(family, face);
    };
    void work().catch(() => {
      if (!controller.signal.aborted) this.failed.add(family);
    }).finally(() => {
      this.pending.delete(family);
      this.schedule();
    });
  }

  close(): void {
    this.closed = true;
    window.clearTimeout(this.timer);
    this.observer?.disconnect();
    for (const request of this.pending.values()) request.abort();
    for (const face of this.faceByFamily.values()) this.viewport.ownerDocument.fonts.delete(face);
    this.rows.clear();
    this.faceByFamily.clear();
    this.failed.clear();
  }
}
