/** Builds the ideal clipping path and its tight, rotated scene bounds. */
import type { ExcalidrawDiamondElement, ExcalidrawElement, ExcalidrawEllipseElement, ExcalidrawRectangleElement } from "@zsviczian/excalidraw/types/element/src/types";
import { ROUNDNESS } from "src/constants/constants";
import type { ClippedArea } from "src/types/clippedAreaTypes";

type ClipShape = ExcalidrawRectangleElement | ExcalidrawEllipseElement | ExcalidrawDiamondElement;
type Point = [number, number];
type Curve = [Point, Point] | [Point, Point, Point];
type Segment = [Point] | Curve;

/** Only closed geometric shapes with a usable viewport can anchor a clipped area. */
export function isClippedAreaShape(element: ExcalidrawElement): element is ClipShape {
  // Match the fork's full-turn tolerance for ellipses which retain an arc start angle.
  const closedEllipse = element.type === "ellipse" && (!element.arc || element.arc.sweep >= 2 * Math.PI - 1e-6);
  return !element.isDeleted && (element.type === "rectangle" || element.type === "diamond" || closedEllipse) &&
    [element.x, element.y, element.width, element.height, element.angle].every(Number.isFinite) &&
    element.width > 0 && element.height > 0;
}

/** Resolve one selected shape, allowing its own bound text to be selected too. */
export function getSelectedClippedAreaShape(elements: readonly ExcalidrawElement[]): ClipShape | undefined {
  const shape = elements.find(isClippedAreaShape);
  return shape && (elements.length === 1 ||
    elements.length === 2 && elements.some(element => element.type === "text" && element.containerId === shape.id))
    ? shape : undefined;
}

function cornerRadius(size: number, element: ClipShape): number {
  // Mirrors the fork's getCornerRadius and default radii, which are internal to its shape generator.
  const proportional = size / 4;
  switch (element.roundness?.type) {
    case ROUNDNESS.LEGACY:
    case ROUNDNESS.PROPORTIONAL_RADIUS: return proportional;
    case ROUNDNESS.ADAPTIVE_RADIUS: return Math.min(proportional, element.roundness.value ?? 32);
    default: return 0;
  }
}

function polygonPath(vertices: Point[], roundX: number, roundY: number, rectangle: boolean): [Point, Segment[]] {
  if (!roundX || !roundY) return [vertices[0], vertices.slice(1).map(vertex => [vertex])];
  // The fork uses quadratic rectangle corners and repeated cubic controls on diamonds.
  const offsets: Point[] = rectangle
    ? [[roundX, 0], [0, roundY], [-roundX, 0], [0, -roundY]]
    : [[roundX, roundY], [-roundX, roundY], [-roundX, -roundY], [roundX, -roundY]];
  const exit = ([x, y]: Point, i: number): Point => [x + offsets[i][0], y + offsets[i][1]];
  const segments: Segment[] = [];
  for (const i of [1, 2, 3, 0]) {
    const vertex = vertices[i];
    const previous = offsets[(i + 3) % 4];
    segments.push([[vertex[0] - previous[0], vertex[1] - previous[1]]]);
    segments.push(rectangle ? [vertex, exit(vertex, i)] : [vertex, vertex, exit(vertex, i)]);
  }
  return [exit(vertices[0], 0), segments];
}

function curveExtrema(start: number, controls: number[], end: number): number[] {
  const [first, second] = controls;
  if (second === undefined) {
    const t = (start - first) / (start - 2 * first + end);
    return t > 0 && t < 1 ? [(1 - t) ** 2 * start + 2 * (1 - t) * t * first + t ** 2 * end] : [];
  }
  // The cubic corners use the same point twice. Their derivative is a quadratic.
  const a = end - start, b = 2 * (start - first), c = first - start;
  const discriminant = b * b - 4 * a * c;
  const roots = a === 0 ? [-c / b] : discriminant < 0 ? [] :
    [(-b - Math.sqrt(discriminant)) / (2 * a), (-b + Math.sqrt(discriminant)) / (2 * a)];
  return roots.filter(t => t > 0 && t < 1)
    .map(t => (1 - t) ** 3 * start + 3 * (1 - t) * t * first + t ** 3 * end);
}

/** Match the fork's rectangle/diamond corner curves and rotate around the element center. */
export function getClippedArea(element: ExcalidrawElement): ClippedArea | undefined {
  if (!isClippedAreaShape(element)) return;
  const { x, y, width, height, angle, id } = element;
  const rx = width / 2, ry = height / 2;
  const centerX = x + rx, centerY = y + ry;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const rotate = ([px, py]: Point): Point => [px * cos - py * sin, px * sin + py * cos];
  let path: string, xs: number[], ys: number[];
  if (element.type === "ellipse") {
    path = `M ${-rx} 0 A ${rx} ${ry} 0 1 1 ${rx} 0 A ${rx} ${ry} 0 1 1 ${-rx} 0 Z`;
    const halfWidth = Math.hypot(rx * cos, ry * sin), halfHeight = Math.hypot(rx * sin, ry * cos);
    xs = [-halfWidth, halfWidth]; ys = [-halfHeight, halfHeight];
  } else {
    const rectangle = element.type === "rectangle";
    // The points used by the fork's diamond generator are integer-aligned before rotation.
    const dx = Math.floor(rx) + 1 - rx, dy = Math.floor(ry) + 1 - ry;
    const vertices: Point[] = rectangle
      ? [[-rx, -ry], [rx, -ry], [rx, ry], [-rx, ry]]
      : [[dx, -ry], [rx, dy], [dx, ry], [-rx, dy]];
    const roundX = cornerRadius(rectangle ? Math.min(width, height) : rx + dx, element);
    const roundY = rectangle ? roundX : cornerRadius(ry + dy, element);
    const [start, segments] = polygonPath(vertices, roundX, roundY, rectangle);
    let [previousX, previousY] = rotate(start);
    xs = [previousX]; ys = [previousY];
    const commands = [`M ${start.join(" ")}`];
    for (const segment of segments) {
      const points = segment.map(rotate);
      const [endX, endY] = points.pop();
      xs.push(endX); ys.push(endY);
      if (points.length) {
        xs.push(...curveExtrema(previousX, points.map(point => point[0]), endX));
        ys.push(...curveExtrema(previousY, points.map(point => point[1]), endY));
      }
      previousX = endX; previousY = endY;
      commands.push(`${["L", "Q", "C"][segment.length - 1]} ${segment.flat().join(" ")}`);
    }
    path = commands.join(" ") + " Z";
  }
  const left = Math.min(...xs), top = Math.min(...ys);
  const contourWidth = Math.max(...xs) - left, contourHeight = Math.max(...ys) - top;
  if (![centerX + left, centerY + top, contourWidth, contourHeight].every(Number.isFinite) ||
      contourWidth <= 0 || contourHeight <= 0) return;
  return { id, x: centerX + left, y: centerY + top, width: contourWidth, height: contourHeight,
    clip: { path, centerX, centerY, angle } };
}
