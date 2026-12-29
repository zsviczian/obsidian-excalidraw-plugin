import { getClippedAreaFragment, getEmbeddedFilenameParts } from "./embeddedFilenameParts";
import { encodeFrameName } from "./frameReference";
import type { DrawingFrameReference } from "src/types/frameTypes";

/** Persisted preview overrides live in the embedded-file link, including |100%. */
export interface DrawingPreviewChanges {
  frame?: DrawingFrameReference | null;
  clippedFrame?: boolean;
  clippedArea?: boolean;
  padding?: number | null;
  hideShape?: boolean;
  anchored?: boolean;
}

const PADDING_SUFFIX = /(?:,|%2c)padding(?:=|%3d)(?:\d+(?:(?:\.|%2e)\d+)?|(?:\.|%2e)\d+)$/i;
const AREA_PREFIX = /^(#|%23)(\^|%5e)?(?:clippedarea|area)(=|%3d)/i;
const FRAME_PREFIX = /^(#|%23)(\^|%5e)?(?:clippedframe|frame)(=|%3d)/i;

/** Read the reference without decoding a vault filename that may contain a literal %. */
export function getDrawingPreviewParts(link: string) {
  const parsed = getEmbeddedFilenameParts(link);
  if (!link || parsed.hasClippedArearef ||
      ((parsed.hasFrameref || parsed.hasClippedFrameref) && !/%2cpadding%3d/i.test(parsed.linkpartReference))) return parsed;
  const target = link.split("|")[0], hash = target.includes("#") ? target.indexOf("#") : target.search(/%23/i);
  try { return getEmbeddedFilenameParts(hash < 0 ? target : target.slice(0, hash) + decodeURIComponent(target.slice(hash))); }
  catch { return getEmbeddedFilenameParts(target); }
}

/** Apply only changed fields while retaining raw paths, aliases and unrelated overrides. */
export function rewriteDrawingPreviewLink(link: string, changes: DrawingPreviewChanges): string | null {
  const pipe = link.indexOf("|"), target = pipe < 0 ? link : link.slice(0, pipe);
  let alias = pipe < 0 ? "" : link.slice(pipe);
  const parts = getDrawingPreviewParts(target);
  if (!parts) return null;
  const hash = target.includes("#") ? target.indexOf("#") : target.search(/%23/i);
  const path = hash < 0 ? target : target.slice(0, hash), raw = hash < 0 ? "" : target.slice(hash);
  const marker = raw.startsWith("%23") ? "%23" : "#", caret = raw.match(/^(?:#|%23)(%5e)/i)?.[1] ?? "^";
  const clipped = getClippedAreaFragment(raw);
  const { padding, hideShape } = changes;
  if (padding != null && (!Number.isFinite(padding) || padding < 0 || padding > Number.MAX_SAFE_INTEGER)) return null;
  if (changes.clippedArea !== undefined && changes.clippedArea !== Boolean(parts.hasClippedArearef)) {
    const prefix = raw.match(AREA_PREFIX);
    const id = clipped?.id ?? (parts.hasArearef && parts.blockref);
    if (!prefix || !id || !/^[A-Za-z0-9_-]+$/.test(id)) return null;
    const [, hashMarker, blockMarker, equals] = prefix;
    const kind = changes.clippedArea ? "clippedarea" : "area";
    const retainedPadding = parts.padding === undefined ? "" : raw.match(PADDING_SUFFIX)?.[0] ??
      (clipped?.paddingText ? `,padding=${clipped.paddingText}` : "");
    const next = path + hashMarker + (blockMarker ?? (hashMarker === "#" ? "^" : "%5E")) + kind + equals + id + retainedPadding + alias;
    return rewriteDrawingPreviewLink(next, { padding, hideShape: changes.clippedArea ? hideShape : undefined, anchored: changes.anchored });
  }
  let reference = raw;
  if (changes.clippedFrame !== undefined && changes.frame === undefined) {
    const ref = parts.blockref ?? parts.sectionref;
    if (!ref || !(parts.hasFrameref || parts.hasClippedFrameref) || !FRAME_PREFIX.test(raw)) return null;
    reference = raw.replace(FRAME_PREFIX, (_, hash: string, caret: string | undefined, equals: string) =>
      hash + (caret ?? "") + (changes.clippedFrame ? "clippedframe" : "frame") + equals);
  }
  if (changes.frame !== undefined) {
    const selection = changes.frame;
    const named = selection !== null && typeof selection !== "string";
    const frame = typeof selection === "string" ? selection :
      selection ? encodeFrameName(selection.name, selection.markdown) : null;
    if (named ? !frame : frame !== null && frame !== "" && !/^[A-Za-z0-9_-]+$/.test(frame)) return null;
    const retainedPadding = clipped?.paddingText !== undefined ? `,padding=${clipped.paddingText}` :
      parts.padding === undefined ? "" : raw.match(PADDING_SUFFIX)?.[0] ?? "";
    const kind = frame && (changes.clippedFrame ?? parts.hasClippedFrameref) ? "clippedframe" : "frame";
    const equals = named ? "=" : raw.match(/(?:clippedframe|frame)(%3d|=)/i)?.[1] ?? "=";
    const nextMarker = named || clipped ? "#^" : marker + caret;
    const framePadding = named ? decodeURIComponent(retainedPadding) : retainedPadding;
    reference = frame === null ? (retainedPadding ? nextMarker + "as-image" + retainedPadding : "") : nextMarker + kind + equals + frame + framePadding;
  }
  if (clipped && changes.frame === undefined && (padding !== undefined || hideShape !== undefined)) {
    if (!clipped.id) return null;
    if (padding !== undefined || hideShape !== Boolean(clipped.hideShape)) {
      const paddingText = padding === undefined ? clipped.paddingText : padding === null ? undefined :
        padding.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 17 });
      reference = clipped.marker + clipped.id +
        ((hideShape ?? clipped.hideShape) ? ",hideShape=true" : "") +
        (paddingText === undefined ? "" : `,padding=${paddingText}`);
    }
  } else if (padding !== undefined) {
    const ref = parts.blockref ?? parts.sectionref;
    if (changes.frame === undefined && !(
      !raw || ref === "as-image" || parts.hasFrameref || (parts.hasArearef || parts.hasGroupref || parts.hasClippedFrameref) && !!ref
    )) return null;
    let bare = raw.replace(PADDING_SUFFIX, "");
    try { bare = decodeURIComponent(bare); } catch { /* Literal percent signs remain valid names. */ }
    if (parts.hasArearef && /,padding=/i.test(bare)) return null;
    reference = reference.replace(PADDING_SUFFIX, "");
    if (padding !== null) reference = (reference || marker + caret + "as-image") + `,padding=${padding}`;
  }
  if (changes.anchored !== undefined) alias = alias.replace(/\|100%$/, "") + (changes.anchored ? "|100%" : "");
  return path + reference + alias;
}
