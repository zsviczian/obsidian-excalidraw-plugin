import type { FILENAMEPARTS } from "src/types/utilTypes";

const EMBEDDED_FILENAME_PARTS_REGEX =
  /([^#^]*)((#\^)(group=|area=|frame=|clippedframe=|taskbone)?([^|]*)|(#)(group=|area=|frame=|clippedframe=|taskbone)?([^^|]*))(.*)/;
/** Image reference whose viewport follows a closed shape. */
export const CLIPPED_AREA_PREFIX = "clippedarea=";
const CLIPPED_AREA_FRAGMENT = /^(#|%23)(\^|%5e)?clippedarea(=|%3d)/i;
const CLIPPED_AREA_PARAMETER = /^(padding|hideShape)=(.+)$/;
const IMAGE_REFERENCE_PREFIXES = new Set([
  "group=",
  "area=",
  "frame=",
  "clippedframe=",
]);
const PADDING_PARAMETER_REGEX = /,padding=(\d+(?:\.\d+)?|\.\d+)$/;
type ClippedAreaFragment = { marker: string; id: string; hideShape?: boolean; padding?: number; paddingText?: string };

/** Split the clipped-area fragment without decoding or rewriting the vault path. */
export function getClippedAreaFragment(fragment: string): ClippedAreaFragment | undefined {
  const marker = fragment.match(CLIPPED_AREA_FRAGMENT)?.[0];
  if (!marker) return;
  const invalid = { marker, id: "" };
  try {
    const [id, ...parameters] = fragment.slice(marker.length).split(/,|%2c/i);
    if (!/^[A-Za-z0-9_-]+$/.test(id)) return invalid;
    let hideShape: boolean | undefined, padding: number | undefined, paddingText: string | undefined;
    for (const raw of parameters) {
      const parameter = decodeURIComponent(raw);
      const match = parameter.match(CLIPPED_AREA_PARAMETER);
      if (match?.[1] === "hideShape" && hideShape === undefined && /^(?:true|false)$/.test(match[2])) {
        hideShape = match[2] === "true";
      } else if (match?.[1] === "padding" && padding === undefined && PADDING_PARAMETER_REGEX.test(`,${parameter}`)) {
        padding = Number(match[2]);
        if (!Number.isFinite(padding)) return invalid;
        paddingText = match[2];
      } else return invalid;
    }
    return { marker, id, hideShape, padding, paddingText };
  } catch { return invalid; }
}

/**
 * Splits an embedded-file link into its path, reference, alias, and image-reference metadata.
 *
 * Image references may end in a non-negative `,padding=N` parameter. The parameter is
 * removed from the resolved block or section reference while the original link text is
 * retained in `linkpartReference` so nested export paths can be parsed again.
 */
export function getEmbeddedFilenameParts(fname: string): FILENAMEPARTS {
  const targetEnd = fname?.search(/\\?\|/) ?? -1;
  const target = targetEnd < 0 ? fname : fname.slice(0, targetEnd);
  const hash = target?.indexOf("#") ?? -1;
  const fragmentStart = hash < 0 ? target?.search(/%23(?:\^|%5e)?clippedarea(?:=|%3d)/i) ?? -1 : hash;
  const fragment = fragmentStart < 0 ? "" : target.slice(fragmentStart);
  const clipped = getClippedAreaFragment(fragment);
  if (clipped) {
    const hasBlockref = /^(?:#|%23)(?:\^|%5e)/i.test(clipped.marker);
    return {
      filepath: target.slice(0, fragmentStart), hasBlockref, hasSectionref: !hasBlockref,
      hasGroupref: false, hasTaskbone: false, hasArearef: false, hasFrameref: false,
      hasClippedFrameref: false, hasClippedArearef: true, hideShape: clipped.hideShape, padding: clipped.padding,
      blockref: hasBlockref ? clipped.id : undefined, sectionref: hasBlockref ? undefined : clipped.id,
      linkpartReference: fragment,
      linkpartAlias: targetEnd < 0 ? "" : fname.slice(targetEnd),
    };
  }
  //                        0 1        23    4                               5         6  7                             8          9
  const parts = fname?.match(EMBEDDED_FILENAME_PARTS_REGEX);
  if (!parts) {
    return {
      filepath: fname,
      hasBlockref: false,
      hasGroupref: false,
      hasTaskbone: false,
      hasArearef: false,
      hasFrameref: false,
      hasClippedFrameref: false,
      blockref: "",
      hasSectionref: false,
      sectionref: "",
      linkpartReference: "",
      linkpartAlias: "",
    };
  }

  const hasBlockref = Boolean(parts[3]);
  const hasSectionref = Boolean(parts[6]);
  const prefix = parts[4] ?? parts[7];
  const rawReference = hasBlockref ? parts[5] : parts[8];
  const paddingMatch = (IMAGE_REFERENCE_PREFIXES.has(prefix) || rawReference?.startsWith("as-image,padding="))
    ? rawReference?.match(PADDING_PARAMETER_REGEX)
    : null;
  const parsedPadding = paddingMatch ? Number(paddingMatch[1]) : undefined;
  const padding = Number.isFinite(parsedPadding) ? parsedPadding : undefined;
  const reference =
    padding === undefined || !paddingMatch
      ? rawReference
      : rawReference.slice(0, -paddingMatch[0].length);

  return {
    filepath: parts[1],
    hasBlockref,
    hasGroupref: prefix === "group=",
    hasTaskbone: prefix === "taskbone",
    hasArearef: prefix === "area=",
    hasFrameref: prefix === "frame=",
    hasClippedFrameref: prefix === "clippedframe=",
    blockref: hasBlockref ? reference : parts[5],
    hasSectionref,
    sectionref: hasSectionref ? reference : parts[8],
    linkpartReference: parts[2],
    linkpartAlias: parts[9],
    padding,
  };
}

/** Returns whether parsed filename parts select an image-reference region. */
export function isImagePartRef(parts: FILENAMEPARTS): boolean {
  return (
    parts.hasGroupref ||
    parts.hasArearef ||
    parts.hasClippedArearef ||
    parts.hasFrameref ||
    parts.hasClippedFrameref
  );
}
