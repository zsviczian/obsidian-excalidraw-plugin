/** Load actual drawing data; separators edited by linters must not eat text (#3013). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../../src/shared/ExcalidrawData.ts", import.meta.url), "utf8");
const exports = {};
const timers = { setTimeout: () => 1, clearTimeout() {} };
const dependencies = {
  "../constants/constants": { JSON_parse: JSON.parse, loadSceneFonts: async () => {} },
  "../utils/sceneDataUtils": { hasExportTheme: () => false },
  "./excalidrawMarkdownParsing": {
    getJSON: data => ({ pos: data.indexOf("# Drawing"), scene: data.slice(data.indexOf("# Drawing") + 10) }),
    parseMarkdownImages: () => new Map(),
    RE_EXCALIDRAWDATA_NOSECTION_OK: /^# Excalidraw Data/m,
    RE_TEXTELEMENTS_NOSECTION_OK: /^##? Text Elements/m,
    RE_EXCALIDRAWDATA_FALLBACK_2: /^# Excalidraw Data/m,
    RE_TEXTELEMENTS_FALLBACK_2: /^##? Text Elements/m,
  },
};
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports, require: name => dependencies[name] ?? {}, window: timers });

async function load(entries, separator, {
  elements = entries.map(([id, text]) => ({ id, type: "text", text, rawText: text })),
  links = "",
} = {}) {
  const model = Object.create(exports.ExcalidrawData.prototype);
  Object.assign(model, {
    plugin: { settings: {} }, markdownImages: new Map(), files: new Map(), equations: new Map(), mermaids: new Map(),
    parse: async text => ({ parsed: text }), setTextMode: async () => true,
  });
  for (const method of ["setShowLinkBrackets", "setLinkPrefix", "setUrlPrefix", "setAutoexportPreferences", "setembeddableThemePreference", "initializeNonInitializedFields", "findNewTextElementsInScene", "findNewElementLinksInScene"]) model[method] = () => {};
  const data = "# Excalidraw Data\n\n## Text Elements\n" + entries.map(([id, text]) => `${text} ^${id}${separator}`).join("") + links + "# Drawing\n" + JSON.stringify({ elements, appState: {} });
  assert.equal(await model.loadData(data, { path: "fixture.md" }, "raw"), true);
  return model;
}

test("Markdown text and links update only the first live matching element", async () => {
  const model = await load([
    ["text0001", "%%***>>>text element-link:[[old]]<<<***%%updated"],
    ["shape001", "[[legacy]]"],
    ["missing1", "stale"],
  ], "\n\n", {
    elements: [
      { id: "text0001", type: "text", rawText: "deleted", isDeleted: true },
      { id: "text0001", type: "text", rawText: "original" },
      { id: "text0001", type: "text", rawText: "duplicate" },
      { id: "shape001", type: "rectangle", version: 1, versionNonce: 2 },
      { id: "shape002", type: "ellipse", version: 3, versionNonce: 4 },
      { id: "shape002", type: "ellipse", version: 5, versionNonce: 6 },
    ],
    links: "## Element Links\ntext0001: [[override]]\nshape002: [[new]]\nmissing2: [[stale]]\n",
  });
  const [text, duplicate, legacy, shape, duplicateShape] = model.scene.elements;
  assert.equal(model.deletedElements[0].rawText, "deleted");
  assert.equal(text.rawText, "updated");
  assert.equal(text.link, "[[override]]");
  assert.equal(duplicate.rawText, "duplicate");
  assert.equal(duplicate.link, undefined);
  assert.deepEqual([legacy.link, legacy.version, legacy.versionNonce], ["[[legacy]]", 2, 3]);
  assert.deepEqual([shape.link, shape.version, shape.versionNonce], ["[[new]]", 4, 5]);
  assert.equal(duplicateShape.link, undefined);
  assert.deepEqual([...model.textElements.keys()], ["text0001"]);
  assert.deepEqual(Object.fromEntries(model.elementLinks), { shape001: "[[legacy]]", shape002: "[[new]]" });
});

test("loading Markdown text and links uses a linear number of scene ID reads", async t => {
  let idReads = 0;
  t.mock.method(dependencies["../constants/constants"], "JSON_parse", data => {
    const scene = JSON.parse(data);
    for (const element of scene.elements) {
      const { id } = element;
      Object.defineProperty(element, "id", { get() { idReads++; return id; } });
    }
    return scene;
  });
  const elements = Array.from({ length: 1000 }, (_, index) => ({
    id: String(index).padStart(8, "0"), type: index % 2 ? "rectangle" : "text",
  }));
  const entries = elements.filter(el => el.type === "text").map(el => [el.id, "Caption"]);
  const links = "## Element Links\n" + elements.filter(el => el.type === "rectangle").map(el => `${el.id}: [[note]]\n`).join("");
  const model = await load(entries, "\n\n", { elements, links });
  assert.equal(model.textElements.size, 500);
  assert.equal(model.elementLinks.size, 500);
  t.diagnostic(`${idReads} ID reads for ${elements.length} scene elements`);
  assert.ok(idReads <= 4 * elements.length, "each Markdown record should not rescan the scene");
  idReads = 0;
  await load([], "\n", {elements: elements.filter(el => el.type === "rectangle")});
  assert.equal(idReads, 0, "drawings without Markdown records need no index");
});

test("a failed font load cancels the pending slow-font notice", async t => {
  const clear = t.mock.method(timers, "clearTimeout");
  const error = new Error("Font load failed");
  t.mock.method(dependencies["../constants/constants"], "loadSceneFonts", async () => { throw error; });
  await assert.rejects(load([["text0001", "Caption"]], "\n"), error);
  assert.deepEqual(clear.mock.calls.map(call => call.arguments[0]), [1]);
});

for (const separator of ["\n", "\n\n", "\n\n\n\n"]) {
  test(`text survives ${separator.length} newline separator(s), including single-character list markers`, async () => {
    const entries = [["abcd1234", "+"], ["efgh5678", "+"], ["ijkl9012", "- item\n* item\n1. item"], ["mnop3456", "[[note|label]]"]];
    const model = await load(entries, separator);
    for (const [id, text] of entries) {
      assert.equal(model.textElements.get(id).raw, text);
      assert.equal(model.scene.elements.find(el => el.id === id).rawText, text);
    }
  });
}
