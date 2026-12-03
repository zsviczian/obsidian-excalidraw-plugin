import { fontTableRecords, getSfntFormat, readFontMetrics, readFontTable, readFontTag, type FontMetrics } from "./fontMetrics";

export const MAX_FONT_BYTES = 16 * 1024 * 1024;
const MAX_SFNT_BYTES = 48 * 1024 * 1024;
const TABLE_TAGS = new Set(["head", "hhea", "OS/2", "name", "fvar", "cmap", "post"]);
const UINT16 = 2;
const hex = (value: number) => value.toString(16).padStart(2, "0");

export type FontBinaryFormat = "ttf" | "otf" | "woff" | "woff2";
export type DecodeWoff2 = (source: ArrayBuffer) => Promise<ArrayBuffer>;

export interface VaultFontMetadata {
  format: FontBinaryFormat;
  fingerprint: string;
  family: string;
  typographicFamily?: string;
  fullName: string;
  postScriptName?: string;
  subfamily?: string;
  version?: string;
  manufacturer?: string;
  designer?: string;
  copyright?: string;
  license?: string;
  licenseUrl?: string;
  embeddingFlags?: number;
  weight: number;
  italic: boolean;
  metrics: FontMetrics | null;
  lineGap?: number;
  typographicMetrics?: { ascender: number; descender: number; lineGap: number };
  unicodeRanges?: string[];
  axes: { tag: string; min: number; default: number; max: number }[];
  namedInstances: string[];
}

/** Whether OpenType permissions prevent including this font in an external SVG. */
export function isSvgEmbeddingRestricted(flags?: number): boolean {
  return Boolean((flags ?? 0) & 0x302);
}

export async function fontFingerprint(bytes: ArrayBuffer): Promise<string> {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), hex).join("");
}

async function inflateTable(compressed: DataView, length: number): Promise<DataView> {
  const data = new Uint8Array(compressed.buffer, compressed.byteOffset, compressed.byteLength);
  const reader = new Blob([data.slice()]).stream().pipeThrough(new DecompressionStream("deflate")).getReader();
  const out = new Uint8Array(length);
  let offset = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.length > length) throw Error("Inflated font table exceeds declared length");
      out.set(value, offset);
      offset += value.length;
    }
    if (offset !== length) throw Error("Inflated font table has an invalid length");
    return new DataView(out.buffer);
  } finally {
    await reader.cancel();
  }
}

async function getTables(bytes: ArrayBuffer, woff: boolean): Promise<Map<string, DataView>> {
  const view = new DataView(bytes);
  const tables = new Map<string, DataView>();
  for (const {tag: key, offset, length, expandedLength} of fontTableRecords(view, woff, 256)) {
    if (!TABLE_TAGS.has(key)) continue;
    if (tables.has(key) || length > expandedLength || expandedLength > MAX_FONT_BYTES) {
      throw Error("Invalid font table size or duplicate metadata table");
    }
    const table = readFontTable(bytes, offset, length);
    tables.set(key, length === expandedLength ? table : await inflateTable(table, expandedLength));
  }
  return tables;
}

function readNames(view: DataView | undefined): Map<number, string> {
  const names = new Map<number, string>();
  if (!view || view.byteLength < 6) return names;
  const count = view.getUint16(2);
  const strings = view.getUint16(4);
  if (6 + count * 12 > view.byteLength || strings > view.byteLength) throw Error("Invalid OpenType name table");
  const priorities = new Map<number, number>();
  const unicode = new TextDecoder("utf-16be");
  const mac = new TextDecoder("macintosh");
  for (let index = 0; index < count; index++) {
    const record = 6 + index * 12;
    const platform = view.getUint16(record);
    if (![0, 1, 3].includes(platform)) continue;
    const language = view.getUint16(record + 4);
    const id = view.getUint16(record + 6);
    const size = view.getUint16(record + 8);
    const offset = strings + view.getUint16(record + 10);
    const priority = platform === 3 && language === 0x409 ? 4 : platform === 0 ? 3 : platform === 3 ? 2 : 1;
    if (size > 4096 || offset > view.byteLength - size || (priorities.get(id) ?? 0) >= priority) continue;
    const value = (platform === 1 ? mac : unicode)
      .decode(new Uint8Array(view.buffer, view.byteOffset + offset, size))
      // eslint-disable-next-line no-control-regex -- Remove control characters from the font's display metadata.
      .replace(/[\u0000-\u001f\u007f]/g, " ").trim();
    if (value) {
      names.set(id, value);
      priorities.set(id, priority);
    }
  }
  return names;
}

function variationInfo(view: DataView | undefined, names: Map<number, string>) {
  const axes: VaultFontMetadata["axes"] = [];
  const namedInstances: string[] = [];
  if (!view || view.byteLength < 16) return { axes, namedInstances };
  const start = view.getUint16(4);
  const count = view.getUint16(8);
  const size = view.getUint16(10);
  const instances = view.getUint16(12);
  const instanceSize = view.getUint16(14);
  const instanceStart = start + count * size;
  if (count > 64 || size < 20 || instanceSize < 4 + count * 4 ||
      instanceStart + instances * instanceSize > view.byteLength) throw Error("Invalid font variation table");
  for (let index = 0; index < count; index++) {
    const offset = start + index * size;
    axes.push({ tag: readFontTag(view, offset), min: view.getInt32(offset + 4) / 65536,
      default: view.getInt32(offset + 8) / 65536, max: view.getInt32(offset + 12) / 65536 });
  }
  for (let index = 0; index < instances; index++) {
    const name = names.get(view.getUint16(instanceStart + index * instanceSize));
    if (name) namedInstances.push(name);
  }
  return { axes, namedInstances };
}

function coverage(view: DataView | undefined): string[] | undefined {
  if (!view || view.byteLength < 4) return;
  // A format 12 cmap also represents supplementary-plane glyphs.
  const count = view.getUint16(2);
  if (4 + count * 8 > view.byteLength) return;
  let format4: number | undefined;
  const ranges = (first: number, last: number) => "U+" + first.toString(16).toUpperCase() +
    (first === last ? "" : "-" + last.toString(16).toUpperCase());
  for (let index = 0; index < count; index++) {
    const offset = view.getUint32(8 + index * 8);
    if (offset > view.byteLength - 2) continue;
    const format = view.getUint16(offset);
    if (format === 4) format4 = offset;
    if (format !== 12 || offset > view.byteLength - 16) continue;
    const groups = view.getUint32(offset + 12);
    if (groups > 2048 || offset + 16 + groups * 12 > view.byteLength) continue;
    return Array.from({length: groups}, (_, group) => {
      const start = offset + 16 + group * 12;
      const first = view.getUint32(start), last = view.getUint32(start + 4);
      return first <= last && last <= 0x10ffff ? ranges(first, last) : null;
    }).filter(Boolean);
  }
  if (format4 === undefined || format4 + 16 > view.byteLength) return;
  const count4 = view.getUint16(format4 + 6) / 2;
  const end = format4 + 14;
  const start = end + count4 * 2 + 2;
  if (!Number.isInteger(count4) || count4 > 2048 || start + count4 * 6 > view.byteLength) return;
  return Array.from({length: count4}, (_, index) => {
    const first = view.getUint16(start + index * UINT16), last = view.getUint16(end + index * UINT16);
    return first <= last && last < 0xffff ? ranges(first, last) : null;
  }).filter(Boolean);
}

/** Read metadata from a bounded font binary. Variable faces can be identified without claiming instance support. */
export async function inspectVaultFont(bytes: ArrayBuffer, decodeWoff2: DecodeWoff2): Promise<VaultFontMetadata> {
  if (bytes.byteLength < 12 || bytes.byteLength > MAX_FONT_BYTES) throw Error("Unsupported font file size");
  const header = new DataView(bytes);
  const signature = readFontTag(header, 0);
  let format: FontBinaryFormat | undefined;
  if (signature === "wOFF" || signature === "wOF2") {
    format = signature === "wOFF" ? "woff" : "woff2";
    if (bytes.byteLength < (format === "woff" ? 44 : 48) || header.getUint32(8) !== bytes.byteLength ||
        header.getUint32(16) > MAX_SFNT_BYTES || readFontTag(header, 4) === "ttcf") throw Error("Invalid or multi-face web font");
  } else {
    format = getSfntFormat(header);
    if (!format) throw Error("Unsupported font format or font collection");
  }
  const sfnt = format === "woff2" ? await decodeWoff2(bytes) : bytes;
  if (sfnt.byteLength > MAX_SFNT_BYTES) throw Error("Expanded font exceeds size limit");
  const tables = await getTables(sfnt, format === "woff");
  const names = readNames(tables.get("name"));
  const family = names.get(16) ?? names.get(1) ?? names.get(6);
  if (!family) throw Error("Font has no usable internal name");
  const os2 = tables.get("OS/2");
  const hhea = tables.get("hhea");
  const head = tables.get("head");
  const post = tables.get("post");
  const metrics = readFontMetrics(head, hhea);
  return {
    format, fingerprint: await fontFingerprint(bytes), family, typographicFamily: names.get(16),
    fullName: names.get(4) ?? family, postScriptName: names.get(6),
    subfamily: names.get(17) ?? names.get(2), version: names.get(5),
    manufacturer: names.get(8), designer: names.get(9), copyright: names.get(0),
    license: names.get(13), licenseUrl: names.get(14),
    embeddingFlags: os2?.byteLength >= 10 ? os2.getUint16(8) : undefined,
    weight: os2?.byteLength >= 6 ? os2.getUint16(4) || 400 : 400,
    italic: Boolean((os2?.byteLength >= 64 && os2.getUint16(62) & 0x201) ||
      (head?.byteLength >= 46 && head.getUint16(44) & 2) || (post?.byteLength >= 8 && post.getInt32(4))),
    metrics, lineGap: hhea?.byteLength >= 10 ? hhea.getInt16(8) : undefined,
    typographicMetrics: os2?.byteLength >= 74
      ? { ascender: os2.getInt16(68), descender: os2.getInt16(70), lineGap: os2.getInt16(72) } : undefined,
    unicodeRanges: coverage(tables.get("cmap")),
    ...variationInfo(tables.get("fvar"), names),
  };
}

/** Each binary keeps its identity even when another vault has a font with the same name. */
export function localFontIdentity(metadata: VaultFontMetadata): string {
  const name = (metadata.postScriptName ?? metadata.fullName)
    .normalize("NFKC").replace(/[^A-Za-z0-9._-]+/g, "-").slice(0, 80);
  return (name || "Font") + "@" + metadata.fingerprint;
}
