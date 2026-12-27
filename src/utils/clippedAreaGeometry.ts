/** Builds the ideal clipping path and its tight, rotated scene bounds. */
import type { ExcalidrawDiamondElement, ExcalidrawElement, ExcalidrawEllipseElement, ExcalidrawLineElement, ExcalidrawRectangleElement } from "@zsviczian/excalidraw/types/element/src/types";
import { getCommonBoundingBox, ROUNDNESS } from "src/constants/constants";
import type { ClippedArea } from "src/types/clippedAreaTypes";

type ClipShape = ExcalidrawRectangleElement | ExcalidrawEllipseElement | ExcalidrawDiamondElement | ExcalidrawLineElement;
type Point = [number, number];
type Curve = [Point, Point] | [Point, Point, Point];
type Segment = [Point] | Curve;

function isClosedPolygon(points: ExcalidrawLineElement["points"]): boolean {
  if (!points || points.length < 4 || !points.every(point => point.every(Number.isFinite))) return false;
  const [x, y] = points[0];
  const [lastX, lastY] = points.at(-1);
  if (x !== lastX || y !== lastY) return false;
  const next = points.find(([px, py]) => px !== x || py !== y);
  return Boolean(next && points.some(([px, py]) => (next[0] - x) * (py - y) !== (next[1] - y) * (px - x)));
}

/** Only closed geometric shapes with a usable viewport can anchor a clipped area. */
export function isClippedAreaShape(element: ExcalidrawElement): element is ClipShape {
  // Match the fork's full-turn tolerance for ellipses which retain an arc start angle.
  const closedEllipse = element.type === "ellipse" && (!element.arc || element.arc.sweep >= 2 * Math.PI - 1e-6);
  return !element.isDeleted && (element.type === "rectangle" || element.type === "diamond" || closedEllipse ||
    (element.type === "line" && isClosedPolygon(element.points))) &&
    [element.x, element.y, element.width, element.height, element.angle].every(Number.isFinite) &&
    element.width > 0 && element.height > 0;
}

/** Use a directly selected shape, or the largest supported contour in one selected group. */
export function getSelectedClippedAreaShape(elements: readonly ExcalidrawElement[]): ClipShape | undefined {
  const ids = new Set(elements.map(element => element.id));
  const selected = elements.filter(element => element.type !== "text" || !ids.has(element.containerId));
  if (selected.length === 1) return selected.find(isClippedAreaShape);
  if (!selected[0]?.groupIds?.some(id => selected.every(element => element.groupIds?.includes(id)))) return;
  let shape: ClipShape, largestArea = 0;
  for (const element of selected) {
    if (!isClippedAreaShape(element)) continue;
    const bounds = getClippedArea(element);
    if (!bounds || bounds.width * bounds.height <= largestArea) continue;
    shape = element;
    largestArea = bounds.width * bounds.height;
  }
  return shape;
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

function linePolygonPath(vertices: Point[], rounded: boolean): [Point, Segment[]] {
  if (!rounded) return [vertices[0], vertices.slice(1).map(vertex => [vertex])];
  // RoughJS renders a rounded line as a Catmull–Rom spline with duplicated end points.
  return [vertices[0], vertices.slice(1).map((end, i) => {
    const start = vertices[i], before = vertices[i - 1] ?? start, after = vertices[i + 2] ?? end;
    return [
      [start[0] + (end[0] - before[0]) / 6, start[1] + (end[1] - before[1]) / 6],
      [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6],
      end,
    ];
  })];
}

function curveExtrema(start: number, controls: number[], end: number): number[] {
  const [first, second] = controls;
  if (second === undefined) {
    const t = (start - first) / (start - 2 * first + end);
    return t > 0 && t < 1 ? [(1 - t) ** 2 * start + 2 * (1 - t) * t * first + t ** 2 * end] : [];
  }
  // Cubic extrema are the roots of the quadratic derivative.
  const a = -start + 3 * first - 3 * second + end, b = 2 * (start - 2 * first + second), c = first - start;
  const discriminant = b * b - 4 * a * c;
  const roots = a === 0 ? [-c / b] : discriminant < 0 ? [] :
    [(-b - Math.sqrt(discriminant)) / (2 * a), (-b + Math.sqrt(discriminant)) / (2 * a)];
  return roots.filter(t => t > 0 && t < 1)
    .map(t => (1 - t) ** 3 * start + 3 * (1 - t) ** 2 * t * first + 3 * (1 - t) * t ** 2 * second + t ** 3 * end);
}

/** Build the ideal contour and rotate it around the renderer's element center. */
export function getClippedArea(element: ExcalidrawElement): ClippedArea | undefined {
  if (!isClippedAreaShape(element)) return;
  const { x, y, width, height, angle, id } = element;
  const rx = width / 2, ry = height / 2;
  let centerX = x + rx, centerY = y + ry;
  if (element.type === "line") {
    const { minX, maxX, minY, maxY } = getCommonBoundingBox([{ ...element, angle: 0 as typeof angle }]);
    centerX = (minX + maxX) / 2;
    centerY = (minY + maxY) / 2;
  }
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
    const [start, segments] = element.type === "line"
      ? linePolygonPath(element.points.map(([px, py]) => [x - centerX + px, y - centerY + py]), Boolean(element.roundness))
      : polygonPath(vertices, roundX, roundY, rectangle);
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
  const left = xs.reduce((min, value) => Math.min(min, value), Infinity);
  const top = ys.reduce((min, value) => Math.min(min, value), Infinity);
  const contourWidth = xs.reduce((max, value) => Math.max(max, value), -Infinity) - left;
  const contourHeight = ys.reduce((max, value) => Math.max(max, value), -Infinity) - top;
  if (![centerX + left, centerY + top, contourWidth, contourHeight].every(Number.isFinite) ||
      contourWidth <= 0 || contourHeight <= 0) return;
  return { id, x: centerX + left, y: centerY + top, width: contourWidth, height: contourHeight,
    clip: { path, centerX, centerY, angle } };
}
