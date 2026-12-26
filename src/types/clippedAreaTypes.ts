/** Scene-space geometry shared by the SVG and canvas drawing exporters. */
import type { SceneArea } from "./excalidrawAutomateTypes";

export interface ClippedArea extends SceneArea {
  id: string;
  clip: {
    path: string;
    centerX: number;
    centerY: number;
    angle: number;
  };
}

export type DrawingExportArea = SceneArea & { clip?: ClippedArea["clip"] };
