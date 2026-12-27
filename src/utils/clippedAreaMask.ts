/** Alpha masks for the same closed contour in native vector and bitmap exports. */
import type { ClippedArea } from "src/types/clippedAreaTypes";

type ClipViewport = { x: number; y: number; width: number; height: number };

/** Mask rendered SVG content, including its background, while retaining root metadata and definitions. */
export function maskClippedAreaSvg(
  svg: SVGSVGElement, clip: ClippedArea["clip"], viewport: ClipViewport, padding: number, id: string,
): void {
  const { path, centerX, centerY, angle } = clip;
  const defs = svg.querySelector(":scope > defs") ?? svg.createSvg("defs");
  const content = [...svg.children].filter(element => element.tagName !== "defs" && element.tagName !== "metadata");
  const mask = defs.createSvg("mask", { attr: {
    id, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse",
    x: "0", y: "0", width: String(viewport.width), height: String(viewport.height),
  } });
  // A filled path with a round, centered stroke dilates the silhouette by the stroke radius.
  mask.createSvg("path", { attr: {
    d: path, fill: "white", stroke: "white", "stroke-width": String(2 * padding), "stroke-linejoin": "round",
    transform: `translate(${centerX - viewport.x} ${centerY - viewport.y}) rotate(${angle * 180 / Math.PI})`,
  } });
  const group = svg.createSvg("g", { attr: { mask: `url(#${id})` } });
  group.append(...content);
}

/** Clip native raster output in the same scene coordinates without resampling the drawing. */
export async function maskClippedAreaCanvas(
  canvas: HTMLCanvasElement, clip: ClippedArea["clip"], viewport: ClipViewport, padding: number, scale: number,
): Promise<Blob> {
  const owner = canvas.ownerDocument.defaultView;
  const mask = owner.createFragment().createEl("canvas");
  mask.width = canvas.width;
  mask.height = canvas.height;
  try {
    const maskContext = mask.getContext("2d");
    const context = canvas.getContext("2d");
    if (!maskContext || !context) throw new Error("Clipped area canvas is unavailable");
    maskContext.setTransform(scale, 0, 0, scale, (clip.centerX - viewport.x) * scale, (clip.centerY - viewport.y) * scale);
    maskContext.rotate(clip.angle);
    const path = new owner.Path2D(clip.path);
    maskContext.fill(path);
    if (padding > 0) {
      maskContext.lineWidth = 2 * padding;
      maskContext.lineJoin = "round";
      maskContext.stroke(path);
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "destination-in";
    context.drawImage(mask, 0, 0);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(Object.assign(new Error("Cannot encode clipped area canvas"), { name: "CANVAS_POSSIBLY_TOO_BIG" }));
    }, "image/png"));
  } finally {
    mask.width = 0;
    canvas.width = 0;
  }
}
