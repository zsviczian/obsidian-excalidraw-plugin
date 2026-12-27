import type { ExcalidrawElement, ExcalidrawLineElement } from "@zsviczian/excalidraw/types/element/src/types";
import { getCommonBoundingBox } from "src/constants/constants";
import type { DrawingExportArea } from "src/types/clippedAreaTypes";
import { getBoundTextElementId } from "./excalidrawElementUtils";

/** Allow for ink outside the geometric bounds, including the fork's frame titles and arrowheads. */
function paintMargin(element: ExcalidrawElement): number {
  const stroke = element.strokeWidth ?? 1;
  switch (element.type) {
    case "image": return 1;
    case "freedraw": return 1 + 12 * stroke;
    case "text": return 1 + (element.fontSize ?? 20) / 2;
    case "frame":
    case "magicframe": return 24;
  }
  // RoughJS offsets vertices and bows long edges in proportion to their length.
  const rough = (element.roughness ?? 1) * (4 + Math.max(Math.abs(element.width), Math.abs(element.height)) / 100);
  const arrowhead = (element.type === "arrow" || element.type === "line") &&
    (element.startArrowhead || element.endArrowhead);
  return 1 + stroke + rough + (arrowhead ? 40 : 0);
}

/** A straight polygon touches the box if an edge crosses it or the box is inside the fill. */
function polygonTouchesBox(
  points: ExcalidrawLineElement["points"], x: number, y: number, halfWidth: number, halfHeight: number,
): boolean {
  let winding = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const dx = bx - ax, dy = by - ay;
    const cross = dx * (y - ay) - dy * (x - ax);
    // Test both box axes and the edge normal, including tangencies.
    if (Math.min(ax, bx) <= x + halfWidth && Math.max(ax, bx) >= x - halfWidth &&
        Math.min(ay, by) <= y + halfHeight && Math.max(ay, by) >= y - halfHeight &&
        Math.abs(cross) <= Math.abs(dx) * halfHeight + Math.abs(dy) * halfWidth) return true;
    if (ay <= y && by > y && cross > 0) winding++;
    if (ay > y && by <= y && cross < 0) winding--;
  }
  return winding !== 0;
}

/**
 * Select the part of a drawing needed by the contour before loading images, mapping
 * links, or invoking the renderer. Preserve the source order and live scene objects.
 */
export function getClippedAreaElements(
  elements: readonly ExcalidrawElement[], area: DrawingExportArea, padding: number, hideShape: boolean,
): ExcalidrawElement[] {
  const byId = new Map<string, ExcalidrawElement>();
  for (const element of elements) {
    if (!element.isDeleted) byId.set(element.id, element);
  }
  const shape = byId.get(area.id);
  const left = area.x - padding, top = area.y - padding;
  const right = area.x + area.width + padding, bottom = area.y + area.height + padding;
  const { angle, centerX, centerY } = area.clip;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const overlaps = (x1: number, y1: number, x2: number, y2: number, margin: number) =>
    x1 <= right + margin && x2 >= left - margin && y1 <= bottom + margin && y2 >= top - margin;

  const visible = (element: ExcalidrawElement): boolean => {
    const { x, y, width, height, type } = element;
    const margin = paintMargin(element);
    let minX = x, minY = y, maxX = x + width, maxY = y + height;
    if (type === "line" || type === "arrow" || type === "freedraw") {
      // The first point can be anywhere in a stroke's bounds. Reject distant
      // strokes before the fork computes curved paths or rotates every point.
      const label = type === "arrow" ? byId.get(getBoundTextElementId(element)) : undefined;
      const reach = 2 * (Math.abs(width) + Math.abs(height)) + (label ? label.width + label.height : 0);
      if (!overlaps(x - reach, y - reach, x + reach, y + reach, margin)) return false;
      ({ minX, minY, maxX, maxY } = getCommonBoundingBox(label ? [element, label] : [element]));
    } else if (element.angle || width < 0 || height < 0) {
      ({ minX, minY, maxX, maxY } = getCommonBoundingBox([element]));
    }
    if (!overlaps(minX, minY, maxX, maxY, margin)) return false;
    if (!shape) return true;

    // Test the candidate box in the shape's own axes as well. This excludes
    // the empty corners of ellipses, diamonds and long rotated rectangles.
    const dx = (minX + maxX) / 2 - centerX;
    const dy = (minY + maxY) / 2 - centerY;
    const halfWidth = (maxX - minX) / 2, halfHeight = (maxY - minY) / 2;
    const localX = dx * cos + dy * sin, localY = dy * cos - dx * sin;
    const extentX = halfWidth * Math.abs(cos) + halfHeight * Math.abs(sin) + padding + margin;
    const extentY = halfWidth * Math.abs(sin) + halfHeight * Math.abs(cos) + padding + margin;
    if (shape.type === "line") {
      // Rounded splines can extend past the chords. Their tight Bézier bounds above remain authoritative.
      return !!shape.roundness || polygonTouchesBox(shape.points,
        localX + centerX - shape.x, localY + centerY - shape.y, extentX, extentY);
    }
    const nearestX = Math.max(0, Math.abs(localX) - extentX);
    const nearestY = Math.max(0, Math.abs(localY) - extentY);
    const rx = shape.width / 2, ry = shape.height / 2;
    if (shape.type === "ellipse") return (nearestX / rx) ** 2 + (nearestY / ry) ** 2 <= 1;
    // Diamond vertices can be displaced by one scene unit by the fork's rounding.
    if (shape.type === "diamond") return Math.max(0, nearestX - 1) / rx + Math.max(0, nearestY - 1) / ry <= 1;
    return nearestX <= rx && nearestY <= ry;
  };

  const keep = new Set([area.id]);
  for (const element of byId.values()) {
    if (element.id !== area.id && visible(element)) keep.add(element.id);
  }
  // Set iteration visits newly added dependencies too, including nested frames.
  // Following unrelated group members or incoming arrows can pull in a whole diagram.
  for (const id of keep) {
    const element = byId.get(id);
    if (!element) continue;
    if (element.frameId) keep.add(element.frameId);
    if (element.type === "text" && element.containerId) keep.add(element.containerId);
    const label = getBoundTextElementId(element);
    if (label) keep.add(label);
  }

  const selected: ExcalidrawElement[] = [];
  for (const element of byId.values()) {
    if (keep.has(element.id)) {
      selected.push(hideShape && element.id === area.id ? { ...element, opacity: 0 } : element);
    }
  }
  return selected;
}
