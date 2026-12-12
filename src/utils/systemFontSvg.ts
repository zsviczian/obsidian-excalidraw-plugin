import type { ExcalidrawElement } from "@zsviczian/excalidraw/types/element/src/types";
import type { DrawingFontFamily } from "src/types/fontRegistry";
import { systemFontName, type SystemFonts } from "src/core/managers/SystemFonts";

const quoteFamily = (name: string) => `"${name.replace(/["\\\r\n\f]/g, character => `\\${character.charCodeAt(0).toString(16)} `)}"`;

/** Enforce device-font policy on both direct SVGs and the SVG used by local previews. */
export function applySystemFontSvgPolicy(svg: SVGSVGElement, elements: readonly ExcalidrawElement[],
  fonts: Pick<SystemFonts, "canEmbed" | "exportFace">, cssFamily: (fontFamily: DrawingFontFamily) => string): void {
  const systemAliases = new Map<string, string>();
  for (const element of elements) {
    if (element.type !== "text") continue;
    const name = systemFontName(element.fontFamily);
    if (name) systemAliases.set(cssFamily(element.fontFamily).split(",", 1)[0], name);
  }
  if (!systemAliases.size) return;

  // The fork writes one generated face declaration per line in this direct child.
  // Leave styles and embedded SVGs belonging to other sources alone.
  const style = svg.querySelector(":scope > defs > style.style-fonts");
  const embedded = new Set<string>();
  if (style) style.textContent = style.textContent.split("\n").filter(line => {
    const alias = /^\s*@font-face \{ font-family: "([a-z0-9-]+)";/i.exec(line)?.[1];
    const name = systemAliases.get(alias);
    if (!name) return true;
    if (!fonts.canEmbed(name) || !line.includes("src: url(data:font/")) return false;
    embedded.add(alias);
    return true;
  }).join("\n");
  for (const text of svg.querySelectorAll("text[font-family]")) {
    const family = text.getAttribute("font-family");
    const alias = family.split(",", 1)[0];
    const name = systemAliases.get(alias);
    if (!name || embedded.has(alias)) continue;
    const face = fonts.exportFace(name);
    const names = [...new Set([face.fullName, face.family])].map(quoteFamily).join(", ");
    text.setAttribute("font-family", names + family.slice(alias.length));
    if (face.weight) text.setAttribute("font-weight", String(face.weight));
    if (face.italic) text.setAttribute("font-style", "italic");
    if (face.width) text.setAttribute("font-stretch", `${face.width}%`);
  }
}
