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

async function getTables(bytes: ArrayBuffer, woff: boolean, directoryOffset = 0): Promise<Map<string, DataView>> {
  const view = new DataView(bytes);
  const tables = new Map<string, DataView>();
  for (const {tag: key, offset, length, expandedLength} of fontTableRecords(view, woff, 256, directoryOffset)) {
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
  const namedInstances: {name: string; postScriptName?: string; coordinates: number[]}[] = [];
  if (!view || view.byteLength < 16) return { axes, namedInstances };
  const start = view.getUint16(4);
  const count = view.getUint16(8);
  const size = view.getUint16(10);
  const instances = view.getUint16(12);
  const instanceSize = view.getUint16(14);
  const instanceStart = start + count * size;
  const coordinateEnd = 4 + count * 4;
  if (count > 64 || size < 20 || instanceSize < coordinateEnd ||
      instanceStart + instances * instanceSize > view.byteLength) throw Error("Invalid font variation table");
  for (let index = 0; index < count; index++) {
    const offset = start + index * size;
    axes.push({ tag: readFontTag(view, offset), min: view.getInt32(offset + 4) / 65536,
      default: view.getInt32(offset + 8) / 65536, max: view.getInt32(offset + 12) / 65536 });
  }
  for (let index = 0; index < instances; index++) {
    const offset = instanceStart + index * instanceSize;
    const name = names.get(view.getUint16(offset));
    if (name) namedInstances.push({
      name,
      postScriptName: instanceSize >= coordinateEnd + 2 ? names.get(view.getUint16(offset + coordinateEnd)) : undefined,
      coordinates: axes.map((_, axis) => view.getInt32(offset + 4 + axis * 4) / 65536),
    });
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
  const {axes, namedInstances} = variationInfo(tables.get("fvar"), names);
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
    axes, namedInstances: namedInstances.map(({name}) => name),
  };
}

export const MAX_SYSTEM_FONT_BYTES = 64 * 1024 * 1024;

/** Rebuild a standalone SFNT from one directory and its shared collection tables. */
function extractCollectionFace(view: DataView<ArrayBuffer>, directoryOffset: number): ArrayBuffer {
  const tables = Array.from(fontTableRecords(view, false, 256, directoryOffset));
  const directoryLength = 12 + tables.length * 16;
  const padded = (length: number) => Math.ceil(length / 4) * 4;
  const length = tables.reduce((size, table) => size + padded(table.length), directoryLength);
  if (length > MAX_FONT_BYTES) throw Error("Font face exceeds size limit");
  const face = new Uint8Array(length);
  const result = new DataView(face.buffer);
  const source = new Uint8Array(view.buffer);
  face.set(source.subarray(directoryOffset, directoryOffset + directoryLength));
  let destination = directoryLength;
  let adjustmentOffset: number | undefined;
  for (const [index, table] of tables.entries()) {
    const bytes = readFontTable(view.buffer, table.offset, table.length);
    face.set(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength), destination);
    result.setUint32(12 + index * 16 + 8, destination);
    if (table.tag === "head" && table.length >= 12) adjustmentOffset = destination + 8;
    destination += padded(table.length);
  }
  if (adjustmentOffset !== undefined) {
    result.setUint32(adjustmentOffset, 0);
    let sum = 0;
    for (let offset = 0; offset < length; offset += 4) sum = (sum + result.getUint32(offset)) >>> 0;
    result.setUint32(adjustmentOffset, 0xb1b0afba - sum);
  }
  return face.buffer;
}

/** Match the OS face identity, including named variable instances and faces inside a collection. */
export async function prepareSystemFont(bytes: ArrayBuffer,
  face: {postscriptName: string; fullName: string; family: string; style: string}, decodeWoff2: DecodeWoff2) {
  if (bytes.byteLength < 12 || bytes.byteLength > MAX_SYSTEM_FONT_BYTES) throw Error("Unsupported system font size");
  const view = new DataView(bytes);
  const collection = readFontTag(view, 0) === "ttcf";
  const count = collection ? view.getUint32(8) : 1;
  if (!count || count > 256 || (collection && 12 + 4 * count > view.byteLength)) throw Error("Invalid font collection");
  for (let index = 0; index < count; index++) {
    const offset = collection ? view.getUint32(12 + index * 4) : 0;
    if (collection && (offset > bytes.byteLength - 12 || !getSfntFormat(new DataView(bytes, offset)))) continue;
    if (!collection && !getSfntFormat(view)) {
      const metadata = await inspectVaultFont(bytes, decodeWoff2);
      if (metadata.postScriptName === face.postscriptName && !metadata.axes.length) {
        return {bytes, metadata, descriptors: undefined, width: undefined, embeddable: true};
      }
      break;
    }
    const tables = await getTables(bytes, false, offset);
    const names = readNames(tables.get("name"));
    const {axes, namedInstances} = variationInfo(tables.get("fvar"), names);
    const exact = names.get(6) === face.postscriptName;
    const matchingFamily = face.family === names.get(16) || face.family === names.get(1);
    const instance = namedInstances.find(({postScriptName}) => postScriptName === face.postscriptName) ??
      (matchingFamily ? namedInstances.find(({name}) => name === face.style || face.fullName === `${face.family} ${name}`) : undefined);
    if (!exact && !instance) continue;

    const selected = collection ? extractCollectionFace(view, offset) : bytes;
    const metadata = await inspectVaultFont(selected, decodeWoff2);
    const coordinates = instance?.coordinates ?? axes.map(axis => axis.default);
    const values = new Map(axes.map(({tag}, i) => [tag, coordinates[i]]));
    const variationSettings = axes.length
      ? [...values].map(([tag, value]) => `${JSON.stringify(tag)} ${value}`).join(", ") : undefined;
    return {
      bytes: selected,
      metadata: {...metadata, weight: values.get("wght") ?? metadata.weight,
        italic: (values.get("ital") ?? (metadata.italic ? 1 : 0)) > 0},
      descriptors: variationSettings ? {weight: "400", variationSettings} : undefined,
      width: values.get("wdth"),
      embeddable: !collection && !axes.length,
    };
  }
  throw Error("No matching system font face");
}

/** Each binary keeps its identity even when another vault has a font with the same name. */
export function localFontIdentity(metadata: VaultFontMetadata): string {
  const name = (metadata.postScriptName ?? metadata.fullName)
    .normalize("NFKC").replace(/[^A-Za-z0-9._-]+/g, "-").slice(0, 80);
  return (name || "Font") + "@" + metadata.fingerprint;
}
