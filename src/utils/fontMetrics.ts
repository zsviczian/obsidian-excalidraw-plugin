/**
 * Shared font table and vertical metrics readers.
 *
 * @packageDocumentation
 */

const HEAD_UNITS_PER_EM_POSITION = 18;
const HEAD_REQUIRED_LENGTH = HEAD_UNITS_PER_EM_POSITION + 2;
const HHEA_ASCENDER_POSITION = 4;
const HHEA_DESCENDER_POSITION = 6;
const HHEA_REQUIRED_LENGTH = HHEA_DESCENDER_POSITION + 2;

/** Font metrics registered for Excalidraw's local font family. */
export interface FontMetrics {
  /** Raw `head.unitsPerEm` value. The narrow cast preserves uncommon values. */
  unitsPerEm: 1000 | 1024 | 2048;
  /** Raw `hhea.ascender` value. */
  ascender: number;
  /** Raw `hhea.descender` value. */
  descender: number;
  /** Unitless line height derived using the plugin's established formula. */
  lineHeight: number;
}

export function readFontTag(view: DataView, offset: number): string {
  return String.fromCharCode(...new Uint8Array(view.buffer, view.byteOffset + offset, 4));
}

export function getSfntFormat(view: DataView): "ttf" | "otf" | undefined {
  if (view.byteLength < 12) return;
  const signature = view.getUint32(0);
  if (signature === 0x00010000 || signature === 0x74727565) return "ttf";
  if (signature === 0x4f54544f || signature === 0x74797031) return "otf";
}

export function* fontTableRecords(view: DataView, woff = false, maxTables = 65535, directoryOffset = 0) {
  const header = woff ? 44 : 12;
  const recordSize = woff ? 20 : 16;
  const start = directoryOffset + header;
  if (view.byteLength < start) throw Error("Invalid font table directory");
  const count = view.getUint16(directoryOffset + (woff ? 12 : 4));
  if (!count || count > maxTables || start + count * recordSize > view.byteLength) {
    throw Error("Invalid font table directory");
  }
  for (let index = 0; index < count; index++) {
    const record = start + index * recordSize;
    const length = view.getUint32(record + (woff ? 8 : 12));
    yield {
      tag: readFontTag(view, record),
      offset: view.getUint32(record + (woff ? 4 : 8)),
      length,
      expandedLength: woff ? view.getUint32(record + 12) : length,
    };
  }
}

export function readFontTable(bytes: ArrayBuffer, offset: number, length: number): DataView {
  if (offset > bytes.byteLength - length) throw Error("Font table exceeds file bounds");
  return new DataView(bytes, offset, length);
}

/**
 * Reads the vertical metrics needed by Excalidraw from a TTF or OTF buffer.
 *
 * @param fontData - Complete SFNT font data from a `.ttf` or `.otf` file.
 * @returns Parsed metrics, or `null` when the font is unsupported or malformed.
 * @remarks
 * Only the SFNT table directory plus `head.unitsPerEm`, `hhea.ascender`, and
 * `hhea.descender` are read. Glyph outlines, names, and layout tables are left
 * to the browser and Excalidraw, as they were never consumed by the plugin.
 */
export function getFontMetrics(fontData: ArrayBuffer): FontMetrics | null {
  const view = new DataView(fontData);
  if (!getSfntFormat(view)) return null;
  let head: DataView | undefined;
  let hhea: DataView | undefined;
  try {
    for (const {tag, offset, length} of fontTableRecords(view)) {
      if (tag === "head") head = readFontTable(fontData, offset, length);
      if (tag === "hhea") hhea = readFontTable(fontData, offset, length);
      if (head && hhea) break;
    }
  } catch {
    return null;
  }
  return readFontMetrics(head, hhea);
}

/** Reads the same vertical metrics from uncompressed SFNT or WOFF tables. */
export function readFontMetrics(head?: DataView, hhea?: DataView): FontMetrics | null {
  if (
    !head || !hhea ||
    head.byteLength < HEAD_REQUIRED_LENGTH ||
    hhea.byteLength < HHEA_REQUIRED_LENGTH
  ) {
    return null;
  }

  const unitsPerEm = head.getUint16(HEAD_UNITS_PER_EM_POSITION);
  const ascender = hhea.getInt16(HHEA_ASCENDER_POSITION);
  const descender = hhea.getInt16(HHEA_DESCENDER_POSITION);
  // A browser can render the glyphs of a font whose hhea metrics collapse.
  // Let the caller use its fallback metrics instead of making canvas text zero-height.
  if (unitsPerEm === 0 || ascender <= descender) {
    return null;
  }

  return {
    // Excalidraw's type lists common values only; retain the font's exact value.
    unitsPerEm: unitsPerEm as FontMetrics["unitsPerEm"],
    ascender,
    descender,
    lineHeight: (ascender - descender) / unitsPerEm,
  };
}
