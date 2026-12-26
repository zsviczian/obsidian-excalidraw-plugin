import type {
  ExcalidrawFontFaceDescriptor,
  Fonts,
} from "@zsviczian/excalidraw/types/excalidraw/fonts/Fonts";
import { PromisePool, promiseTry } from "./utils";
import { log } from "./debugHelper";

type CJKRange = [number, number];

const cjkRanges: Record<"c" | "j" | "k", CJKRange[]> = {
  c: [
    [0x4e00, 0x9fff], // Chinese
    [0x3400, 0x4dbf],
    [0xf900, 0xfaff],
  ],
  j: [
    [0x3040, 0x309f], // Japanese
    [0x30a0, 0x30ff],
    [0x31f0, 0x31ff],
  ],
  k: [
    [0x1100, 0x11ff], // Korean
    [0xac00, 0xd7af],
  ],
};

export function matchesCJKRange(
  descriptor: ExcalidrawFontFaceDescriptor,
  rangesToLoad: { c: boolean; j: boolean; k: boolean },
): boolean {
  // Helper to parse unicode range string like "U+f9b8-fa6d"
  const parseRange = (range: string): CJKRange => {
    const [start, end] = range
      .replace("U+", "")
      .split("-")
      .map((hex) => parseInt(hex, 16));
    return [start, end || start];
  };

  // Function to check if ranges overlap
  const rangesOverlap = (range1: CJKRange, range2: CJKRange): boolean =>
    range1[0] <= range2[1] && range1[1] >= range2[0];

  if (!descriptor?.descriptors?.unicodeRange) {
    return false;
  }

  // Parse unicode ranges from descriptor
  const unicodeRanges = descriptor?.descriptors?.unicodeRange
    .split(",")
    .map(parseRange);

  // Check for each CJK type specified in rangesToLoad
  return Object.entries(rangesToLoad).some(([key, shouldLoad]) => {
    if (shouldLoad) {
      const targetRanges = cjkRanges[key as keyof typeof cjkRanges];
      // Check if any descriptor range overlaps with target CJK ranges
      return unicodeRanges.some((range) =>
        targetRanges.some((cjkRange) => rangesOverlap(range, cjkRange)),
      );
    }
    return false;
  });
}

export function getXiaolaiSubsets(fonts: typeof Fonts) {
  const xiaolai = [...fonts.registered.values()].find(
    ({ fontFaces }) => fontFaces[0]?.family === "Xiaolai" || fontFaces[0]?.fontFace.family === "Xiaolai",
  );
  return (xiaolai?.fontFaces ?? []).flatMap((face) => {
    const source = face.urls[0];
    if (!source || typeof source === "string") return [];
    return [{
      uri: decodeURIComponent(source.pathname.slice(source.pathname.lastIndexOf("/") + 1)),
      descriptors: { unicodeRange: face.descriptors?.unicodeRange ?? face.fontFace.unicodeRange },
      face,
    }];
  });
}

/**
 * Preloads the chosen local ranges through the same faces used by the editor.
 * Returns undefined when no language was selected.
 */
export async function preloadXiaolaiSubsets(
  fonts: typeof Fonts,
  rangesToLoad: { c: boolean; j: boolean; k: boolean },
  documents: readonly Document[],
  readLocal: (filename: string) => Promise<ArrayBuffer | undefined>,
): Promise<boolean | undefined> {
  if (!(rangesToLoad.c || rangesToLoad.j || rangesToLoad.k)) {
    return;
  }

  let loaded = false;
  function* loads(): Generator<Promise<void>> {
    for (const subset of getXiaolaiSubsets(fonts)) {
      if (!matchesCJKRange(subset, rangesToLoad)) continue;
      yield promiseTry(async () => {
        const installed = await Promise.all(documents.map((ownerDocument) =>
          subset.face.loadManagedFace(null, ownerDocument.fonts, {
            ownerDocument, readLocal: () => readLocal(subset.uri),
          }),
        ));
        loaded ||= installed.some(Boolean);
      });
    }
  }

  await new PromisePool(loads(), 5).all((error) =>
    log("Error in PromisePool.all:", error),
  );
  return loaded;
}
