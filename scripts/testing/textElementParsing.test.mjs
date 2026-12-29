/** Load actual drawing data; separators edited by linters must not eat text (#3013). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { sourceHarness } from "./sourceHarness.mjs";

const graph = sourceHarness();
const { arrayToMap } = await graph.importModule("src/utils/collectionUtils.ts");
const { isVersionNewerThanOther } = await graph.importModule("src/utils/versionUtils.ts");
const { addAppendUpdateCustomData } = await graph.importModule("src/utils/elementCustomDataUtils.ts");
graph.close();
const releases = "https://example.test/releases";
const source = readFileSync(new URL("../../src/shared/ExcalidrawData.ts", import.meta.url), "utf8");
const exports = {};
const timers = { setTimeout: () => 1, clearTimeout() {} };
const dependencies = {
  "../constants/constants": { JSON_parse: JSON.parse, loadSceneFonts: async () => {} },
  "../utils/sceneDataUtils": { hasExportTheme: () => false, arrayToMap, isVersionNewerThanOther },
  "../utils/elementCustomDataUtils": { addAppendUpdateCustomData },
  "src/constants/safeUrls": { URLs: { GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG: releases } },
  "src/utils/coreUtils": { errorlog: ({ error }) => { throw error; } },
  "./TextMode": { TextMode: { parsed: "parsed", raw: "raw" } },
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

function createModel() {
  const model = Object.create(exports.ExcalidrawData.prototype);
  Object.assign(model, {
    plugin: { settings: {} }, markdownImages: new Map(), files: new Map(), equations: new Map(), mermaids: new Map(),
    parse: async text => ({ parsed: text }), setTextMode: async () => true,
  });
  for (const method of ["setShowLinkBrackets", "setLinkPrefix", "setUrlPrefix", "setAutoexportPreferences", "setembeddableThemePreference", "findNewTextElementsInScene", "findNewElementLinksInScene"]) model[method] = () => {};
  return model;
}

async function load(entries, separator, {
  elements = entries.map(([id, text]) => ({ id, type: "text", text, rawText: text })),
  links = "",
} = {}) {
  const model = createModel();
  model.initializeNonInitializedFields = () => {};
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

test("refresh maps the live labels to their final matching container and stops after cancellation", async t => {
  const box = { id: "box", type: "rectangle" };
  const label = { id: "label", type: "text", containerId: "box", text: "original" };
  const deleted = { id: "removed", type: "text", isDeleted: true, text: "deleted" };
  const model = createModel(), calls = [];
  delete model.setTextMode;
  model.scene = { elements: [deleted, { ...box }, label, box] };
  model.textElements = new Map([["label", { raw: "[[link]]", parsed: "link" }]]);
  const host = dependencies["../constants/constants"];
  Object.assign(host, {
    getContainerElement: (el, map) => map.get(el.containerId),
    refreshTextDimensions: (el, container, map, value) => {
      assert.equal(el, label);
      assert.equal(container, box);
      assert.equal(map.get("removed"), deleted);
      calls.push(value);
      return { text: "wrapped " + value, width: 120, height: 24, x: 3, y: 7 };
    },
  });
  t.after(() => { delete host.getContainerElement; delete host.refreshTextDimensions; });
  for (const [mode, expected] of [["raw", "[[link]]"], ["parsed", "link"]]) {
    assert.equal(await model.setTextMode(mode), true);
    assert.deepEqual(label, { id: "label", type: "text", containerId: "box",
      originalText: expected, text: "wrapped " + expected, width: 120, height: 24, x: 3, y: 7 });
  }
  let current = true;
  const cancelled = model.setTextMode("raw", () => current);
  current = false;
  assert.equal(await cancelled, false);
  assert.deepEqual(calls, ["[[link]]", "link"]);
  assert.equal(deleted.text, "deleted");
  assert.equal(label.originalText, "link");
});

test("refreshing shapes and deleted text succeeds without visible text", async t => {
  let reads = 0;
  const model = createModel();
  const elements = Array.from({ length: 10000 }, (_, i) => ({
    type: "rectangle", get id() { reads++; return String(i); },
  }));
  model.scene = { elements };
  assert.equal(await model.updateSceneTextElements(), true);
  t.diagnostic("Shape refresh ID reads: " + reads);
  elements.push({ type: "text", isDeleted: true, get id() { reads++; return "deleted"; } });
  assert.equal(await model.updateSceneTextElements(), true);
  t.diagnostic("Including deleted-only text, cumulative ID reads: " + reads);
  assert.equal(reads, 0, "without live text neither refresh needs element IDs");
});

function label(id, containerId) {
  return { id, type: "text", containerId, text: id, originalText: id, lineHeight: 1.25, autoResize: true };
}

const bound = id => ({ id, type: "text" });
const box = (id, ...labels) => ({ id, type: "rectangle", boundElements: labels.map(bound) });

test("Markdown and legacy initialization repair bindings with the same IDs and order", async () => {
  for (const version of ["1.8.16", "1.8.17"]) for (const legacy of [false, true]) {
    const data = {
      source: releases + "/" + version, files: {}, appState: {},
      elements: [
        box("short", "12345678"), label("one", "short"),
        box("long", "123456789"), label("two", "long"),
        box("extra", "three", "four"), label("three", "extra"), label("four", "extra"),
        { ...box("arrows"), boundElementIds: ["arrow", "lost"], customData: { retained: true } },
        { id: "arrow", type: "arrow" }, label("orphan", "missing"),
        box("same"), box("same", "longLabel"), label("five", "same"),
        box("deleted", "six"), { ...label("six", "deleted"), isDeleted: true },
      ],
    };
    const expected = structuredClone(data);
    const elements = expected.elements;
    elements[0].boundElements = [];
    elements[2].boundElements = [bound("two")];
    elements[4].boundElements = [bound("three")];
    elements[6].containerId = null;
    elements[7].boundElements = [{ id: "arrow", type: "arrow" }];
    delete elements[7].boundElementIds;
    elements[9].containerId = null;
    // The second matching container makes the text eligible. Repair targets the first.
    elements[10].boundElements = [bound("five")];
    elements[11].boundElements = [];
    if (!legacy) { elements.pop(); elements[13].boundElements = []; }
    if (version === "1.8.16") {
      for (const index of [0, 2, 4, 7, 10, 11, 13]) {
        elements[index].customData = { ...elements[index].customData, legacyTextWrap: true };
      }
    }
    const model = createModel();
    const json = JSON.stringify(data);
    assert.equal(legacy
      ? await model.loadLegacyData(json, { path: "test.excalidraw" })
      : await model.loadData("# Drawing\n" + json, { path: "test.excalidraw.md" }, "parsed"), true);
    assert.deepEqual(structuredClone(model.scene), expected);
    if (!legacy) assert.deepEqual(structuredClone(model.deletedElements), [data.elements.at(-1)]);
  }
});

test("one-way repairs select all eligible labels before mutating their container", () => {
  const model = createModel();
  model.scene = { source: releases + "/2.0.0", elements: [
    box("box", "lostLabel"), label("first", "box"), label("second", "box"),
    { type: "rectangle", boundElements: [] }, label("missing", null),
  ] };
  model.initializeNonInitializedFields();
  assert.deepEqual(structuredClone(model.scene.elements), [
    box("box", "second", "first"), label("first", "box"), label("second", "box"),
    { type: "rectangle", boundElements: [] }, label("missing", null),
  ]);
});

test("initializer ID reads for unbound and bound drawings", t => {
  const model = createModel();
  for (const count of [0, 100, 500, 1000]) {
    let reads = 0;
    const elements = count === 0 ? [box("box"), label("text", null)] : [
      ...Array.from({ length: count }, (_, i) => box("a" + i, "t" + i)),
      ...Array.from({ length: count }, (_, i) => label("t" + i, "a" + i)),
    ];
    const expected = structuredClone(elements);
    for (const el of elements) {
      const { id } = el;
      Object.defineProperty(el, "id", { get() { reads++; return id; } });
    }
    model.scene = { source: releases + "/2.0.0", elements };
    model.initializeNonInitializedFields();
    t.diagnostic(count + " pairs: " + reads + " ID reads");
    if (!count) assert.equal(reads, 0);
    assert.ok(reads <= elements.length * 3, "binding repair must not rescan the scene per label");
    assert.deepEqual(structuredClone(elements), expected);
  }
});
