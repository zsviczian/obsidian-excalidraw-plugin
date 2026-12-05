import type { FontKind } from "@zsviczian/excalidraw/types/excalidraw/types";

export const GOOGLE_FAMILY_PATTERN = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} _.-]{0,100}$/u;
export const CATALOG_FILE = "catalog.json";
export const MAX_CATALOG_BYTES = 512 * 1024;
const MAX_FAMILIES = 5000;
const kindsByCategory = {
  serif: "normal", "sans-serif": "normal", handwriting: "hand-drawn", monospace: "code", display: "heading",
} as const satisfies Record<string, FontKind>;
export type GoogleFontCategory = keyof typeof kindsByCategory;
const isCategory = (value: unknown): value is GoogleFontCategory =>
  typeof value === "string" && Object.hasOwn(kindsByCategory, value);
const legacyCategories: Partial<Record<FontKind, GoogleFontCategory>> = {
  "hand-drawn": "handwriting", code: "monospace", heading: "display",
};
const samples: Readonly<Record<string, string>> = {
  japanese: "あ", korean: "한", "chinese-simplified": "汉", "chinese-traditional": "漢",
  arabic: "ع", bengali: "অ", devanagari: "अ", hebrew: "א", thai: "ก",
};

type CatalogRow = [name: string, kind: FontKind, preview: string];
type RemoteFamily = {
  family?: unknown;
  category?: unknown;
  isOpenSource?: unknown;
  isBrandFont?: unknown;
  fonts?: unknown;
  subsets?: unknown;
  popularity?: unknown;
};

export function compactGoogleCatalog(text: string): string {
  const data = JSON.parse(text.replace(/^\)\]\}'\s*/, "")) as {familyMetadataList?: RemoteFamily[]};
  if (!Array.isArray(data?.familyMetadataList) || data.familyMetadataList.length > MAX_FAMILIES) {
    throw Error("Unexpected Google Fonts catalog");
  }
  const families: Array<{row: CatalogRow; rank: number}> = [];
  const categories: [string, GoogleFontCategory][] = [];
  for (const font of data.familyMetadataList) {
    if (!font || font.isOpenSource !== true || font.isBrandFont === true ||
        typeof font.family !== "string" || !GOOGLE_FAMILY_PATTERN.test(font.family) ||
        !font.fonts || typeof font.fonts !== "object" || !Object.hasOwn(font.fonts, "400")) continue;
    const category = typeof font.category === "string" ? font.category.toLowerCase().replaceAll(" ", "-") : undefined;
    const kind = isCategory(category) ? kindsByCategory[category] : "normal";
    if (isCategory(category)) categories.push([font.family, category]);
    const script = Array.isArray(font.subsets)
      ? font.subsets.find((id: unknown): id is string => typeof id === "string" && Object.hasOwn(samples, id))
      : undefined;
    families.push({row: [font.family, kind, script ? samples[script] : ""],
      rank: typeof font.popularity === "number" ? font.popularity : Infinity});
  }
  if (!families.length) throw Error("Google Fonts catalog is empty");
  families.sort((a, b) => a.rank - b.rank || a.row[0].localeCompare(b.row[0]));
  return JSON.stringify({version: 1, families: families.map(({row}) => row), categories: Object.fromEntries(categories)});
}

export function readGoogleCatalog(text: string): [...CatalogRow, GoogleFontCategory | undefined][] {
  const catalog = JSON.parse(text) as {version?: number; families?: unknown[]; categories?: Record<string, unknown>};
  if (catalog?.version !== 1 || !Array.isArray(catalog.families) ||
      !catalog.families.length || catalog.families.length > MAX_FAMILIES) {
    throw Error("Invalid saved Google Fonts catalog");
  }
  const rows = catalog.families.filter((row): row is CatalogRow => Array.isArray(row) && row.length === 3 &&
    typeof row[0] === "string" && GOOGLE_FAMILY_PATTERN.test(row[0]) &&
    ["normal", "heading", "hand-drawn", "code"].includes(row[1] as string) &&
    typeof row[2] === "string" && row[2].length <= 2);
  if (rows.length !== catalog.families.length) throw Error("Invalid saved Google Fonts catalog");
  return rows.map((row) => {
    const category = catalog.categories?.[row[0]];
    return [...row, isCategory(category) ? category : legacyCategories[row[1]]];
  });
}
