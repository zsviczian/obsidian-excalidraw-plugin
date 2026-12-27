import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import LZString from "lz-string";
import ts from "typescript";
import { sourceHarness } from "./sourceHarness.mjs";

// Exercise the view's scene capture and the model's Markdown payload serializer intact.
function loadMethods(path, className, names, dependencies = {}) {
  const source = ts.createSourceFile(path, readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"), ts.ScriptTarget.Latest, true);
  const declaration = source.statements.find(node => ts.isClassDeclaration(node) && node.name?.text === className);
  const methods = names.map(name => {
    const method = declaration.members.find(node => node.name?.getText(source) === name);
    assert.ok(method, `${className}.${name}`);
    return method.getText(source);
  });
  const { outputText } = ts.transpileModule(`export class Loaded { ${methods.join("\n")} }`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", ...Object.keys(dependencies), outputText)(exports, ...Object.values(dependencies));
  return exports.Loaded.prototype;
}

const viewMethods = loadMethods("src/view/ExcalidrawView.ts", "ExcalidrawView", ["getScene", "getSceneWithAppState"], {
  URLs: { GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG: "https://example.test/releases" },
  PLUGIN_VERSION: "test",
  getAppStateStrokeWidthEntry: () => ({}),
});
const dataMethods = loadMethods("src/shared/ExcalidrawData.ts", "ExcalidrawData", ["generateMDBase"]);

const graph = sourceHarness({"src/constants/constants": { getCommonBoundingBox() {}, nanoid() {}, restoreElements() {} }});
const {getBoundTextElementId} = await graph.importModule("src/utils/excalidrawElementUtils.ts");
graph.close();
const selectionMethods = loadMethods("src/view/ExcalidrawView.ts", "ExcalidrawView", [
  "getViewElements", "getViewSelectedElements", "getFirstSelectedElement", "getSelectedTextElement",
  "getSelectedImageElement", "getSelectedElementWithLink", "onChange", "onContextMenu",
  "getSingleSelectedImage", "getSingleImageInfo",
], {
  getBoundTextElementId, handleMarkdownImageEditorSelection() {},
  nanoid: () => "id", DEVICE: {}, t: key => key, getSVGImageData: () => null,
  renderContextMenuAction: (_react, _title, _click, _close, id) => id,
  isMarkdownImageElement: (_view, element) => element.markdown,
  getEA: view => { view.allocations++; return {destroy() {}}; },
});

function selection(elements, selectedElementIds) {
  const state = {selectedElementIds, viewModeEnabled: false};
  const reads = {state: 0, scene: 0};
  const view = Object.assign(Object.create(selectionMethods), {
    excalidrawAPI: {
      getAppState() { reads.state++; return state; },
      getSceneElements() { reads.scene++; return elements; },
    },
  });
  return {view, reads, state};
}

test("selection preserves stacking order, direct frame children and only the first bound label", () => {
  const elements = [
    {id: "child", frameId: "frame", boundElements: [{type: "text", id: "indirect"}]},
    {id: "indirect", type: "text"},
    {id: "label", type: "text"},
    {id: "other", type: "text"},
    {id: "frame", type: "frame"},
    {id: "orphan", frameId: "missing"},
    {id: "box", boundElements: [{type: "arrow", id: "arrow"}, {type: "text", id: "label"}, {type: "text", id: "other"}]},
  ];
  const {view} = selection(elements, {box: true, frame: true, missing: true});
  assert.deepEqual(view.getViewSelectedElements(), [elements[0], elements[2], elements[4], elements[6]]);
  assert.deepEqual(view.getViewSelectedElements(false), [elements[2], elements[4], elements[6]]);
  assert.deepEqual(selection(elements, {missing: true}).view.getViewSelectedElements(), []);
});

test("many selected frames share one scene read and an empty selection skips it", t => {
  const frames = Array.from({length: 100}, (_, i) => ({id: "frame" + i, type: "frame"}));
  const children = Array.from({length: 1000}, (_, i) => ({id: "child" + i, frameId: frames[i % frames.length].id}));
  const elements = [...children, ...frames];
  const {view, reads, state} = selection(elements, Object.fromEntries(frames.map(frame => [frame.id, true])));
  assert.deepEqual(view.getViewSelectedElements(), elements);
  const selected = reads.scene;
  state.selectedElementIds = {};
  assert.deepEqual(view.getViewSelectedElements(), []);
  const empty = reads.scene - selected;
  t.diagnostic(JSON.stringify({selected, empty}));
  assert.deepEqual([selected, empty], [1, 0]);
});

test("link targets respect selection order, bound labels, first group and one-shot view-mode hits", t => {
  const box = {id: "box", type: "rectangle", groupIds: ["inner", "outer"], boundElements: [{type: "text", id: "label"}]};
  const label = {id: "label", type: "text", text: "caption", link: "label-link", groupIds: []};
  const image = {id: "photo", type: "image", fileId: "png", groupIds: ["inner"]};
  const {view, state, reads} = selection([
    {id: "partial", type: "text", link: "other-link"},
    {id: "partial-image", type: "image"},
    {id: "outer", type: "text", text: "outer", link: "outer-link", groupIds: ["outer"]},
    {id: "group", type: "text", text: "group", link: "group-link", groupIds: ["inner"]},
    image, box, label,
  ], {box: true, photo: true});
  assert.deepEqual(view.getSelectedTextElement(), {id: "label", text: "caption"});
  assert.deepEqual(view.getSelectedImageElement(), {id: "photo", fileId: "png"});
  assert.deepEqual(view.getSelectedElementWithLink(), {id: "label", text: "caption"});
  const stateReads = reads.state;
  box.boundElements = [];
  assert.deepEqual(view.getSelectedTextElement(), {id: "group", text: "group"});
  assert.deepEqual(view.getSelectedElementWithLink(), {id: "group", text: "group-link"});
  state.selectedElementIds = {photo: true};
  assert.equal(view.getSelectedTextElement().id, null);
  state.selectedElementIds = {label: true};
  assert.equal(view.getSelectedElementWithLink().text, "label-link");
  assert.equal(view.getSelectedImageElement().id, null);
  state.viewModeEnabled = true;
  state.selectedElementIds = {};
  for (const [field, method] of [["selectedTextElement", "getSelectedTextElement"],
    ["selectedImageElement", "getSelectedImageElement"], ["selectedElementWithLink", "getSelectedElementWithLink"]]) {
    const hit = {id: "hit"};
    view[field] = hit;
    assert.equal(view[method](), hit);
    assert.equal(view[method]().id, null);
  }
  t.diagnostic("State reads for three lookups: " + stateReads);
  assert.ok(stateReads <= 6);
});

test("the image tool schedules saving only for one selected image without re-reading IDs per element", t => {
  let saves = 0, keys = 0;
  const view = Object.assign(Object.create(selectionMethods), {
    semaphores: {}, excalidrawData: {file: {}}, isDirty: () => true,
    frameThumbnail: {update() {}}, triggerSceneChangeHooks() {}, setShouldSaveImportedImageFlag() { saves++; },
  });
  const elements = [{id: "box", type: "rectangle"}, {id: "photo", type: "image"}];
  for (const [type, ids] of [["image", ["box"]], ["image", []], ["image", ["box", "photo"]], ["selection", ["photo"]], ["image", ["photo"]]]) {
    const selectedElementIds = new Proxy(Object.fromEntries(ids.map(id => [id, true])), {
      ownKeys: obj => { keys++; return Reflect.ownKeys(obj); },
    });
    view.onChange(elements, {activeTool: {type}, selectedElementIds}, {});
  }
  assert.equal(saves, 1);
  t.diagnostic("Selection enumerations for four image tool changes: " + keys);
  assert.equal(keys, 4);
});

test("image menus distinguish mixed and multiple selections without creating an automation instance", t => {
  const elements = [
    {id: "photo", type: "image", fileId: "png", groupIds: [], markdown: true},
    {id: "other", type: "image", fileId: "other", groupIds: []},
    {id: "box", type: "rectangle", groupIds: []},
  ];
  const {view, state} = selection(elements, {});
  const file = {isHyperLink: true};
  Object.assign(view, {
    packages: {react: {createElement: (_tag, _props, ...children) => children.flat()}},
    excalidrawData: {hasEquation: () => false, getFile: id => id === "png" ? file : {}},
    allocations: 0,
  });
  let snapshots = 0;
  view.getViewSelectedElements = () => { snapshots++; return selectionMethods.getViewSelectedElements.call(view); };
  for (const [ids, single, image] of [[["photo"], true, true], [["photo", "box"], false, true], [["photo", "other"], false, false]]) {
    state.selectedElementIds = Object.fromEntries(ids.map(id => [id, true]));
    const menu = view.onContextMenu(elements, state, () => {});
    assert.equal(menu.includes("editMarkdownImage"), single);
    assert.equal(menu.includes("convertImgUrlToFile"), image);
    assert.equal(menu.includes("invertImageInDarkmode"), image, "mixed inversion states have no toggle");
    assert.deepEqual(view.getSingleSelectedImage(), image ? {imageEl: elements[0], embeddedFile: file} : null);
  }
  t.diagnostic(JSON.stringify({menuSnapshots: snapshots - 3, allocations: view.allocations}));
  assert.equal(snapshots - 3, 3);
  assert.equal(view.allocations, 0);
});

test("Markdown scene payload preserves both hint values and every input device", () => {
  for (const showHints of [false, true]) {
    for (const inputDevice of ["auto", "mouse", "trackpad"]) {
      const view = Object.assign(Object.create(viewMethods), {
        excalidrawAPI: {
          getAppState: () => ({ showHints, inputDevice, activeTool: { type: "selection" } }),
          getSceneElements: () => [], getFiles: () => ({}),
        },
      });
      const model = {
        scene: view.getScene(), plugin: { settings: {} }, textElements: new Map(),
        elementLinks: new Map(), equations: new Map(), files: new Map(), markdownImages: new Map(),
      };
      const { sceneJSONstring } = dataMethods.generateMDBase.call(model);
      const saved = JSON.parse(sceneJSONstring);
      assert.equal(saved.appState.showHints, showHints);
      assert.equal(saved.appState.inputDevice, inputDevice);
      const snapshot = view.getSceneWithAppState(false, {
        showHints: !showHints, inputDevice: "trackpad", activeTool: { type: "selection" },
      });
      assert.equal(snapshot.appState.showHints, !showHints);
      assert.equal(snapshot.appState.inputDevice, "trackpad");
    }
  }
});

// Execute the actual worker program in an isolated realm without host worker APIs.
function loadSerializationMethods(t) {
  function load(path, dependencies = {}, globals = {}) {
    const source = readFileSync(new URL("../../src/" + path + ".ts", import.meta.url), "utf8");
    const exports = {};
    vm.runInNewContext(ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText, { exports, require: name => dependencies[name] ?? {}, ...globals });
    return exports;
  }
  const worker = load("shared/Workers/compression-worker", {}, {
    Blob, URL: { createObjectURL: blob => blob, revokeObjectURL() {} },
    Worker: class {
      constructor(blob) { this.blob = blob; }
      async postMessage(data) {
        const self = { postMessage: result => this.onmessage({ data: result }) };
        vm.runInNewContext(await this.blob.text(), { self });
        self.onmessage({ data });
      }
      terminate() {}
    },
  });
  worker.initCompressionWorker();
  t.after(() => worker.terminateCompressionWorker());
  const utils = load("utils/sceneDataUtils", {
    "lz-string": { default: LZString }, "src/shared/Workers/compression-worker": worker,
  });
  const { getMarkdownDrawingSection, getMarkdownDrawingSectionAsync } =
    load("shared/excalidrawMarkdownParsing", { "../utils/sceneDataUtils": utils });
  return loadMethods("src/shared/ExcalidrawData.ts", "ExcalidrawData",
    ["generateMDBase", "generateMDSync", "generateMDAsync"], {
      MARKDOWN_IMAGE_EMBEDDED_FILE_TOKEN: "markdown-image", getMarkdownDrawingSection, getMarkdownDrawingSectionAsync,
    });
}

test("exact Markdown, JSON, links and deleted records survive synchronous and worker serialization", async t => {
  const methods = loadSerializationMethods(t);
  const elements = [
    { type: "text", id: "label001", rawText: "[[Link]]", originalText: "Link", link: "[[Target]]" },
    { type: "text", id: "label002", rawText: "same", originalText: "same", link: "[[Keep]]" },
    { type: "text", id: "shared01", link: "[[Skip]]" },
    { type: "rectangle", id: "shared01" },
    { type: "rectangle", id: "shape001", link: "[[Shape]]" },
  ];
  const deleted = [{ id: "deleted1", type: "text", isDeleted: true }];
  const scene = { type: "excalidraw", version: 2, source: "fixture", elements, appState: { theme: "dark" }, files: {} };
  const expectedJSON = JSON.stringify({ ...scene, elements: [...elements, ...deleted] }, null, "\t");
  const model = Object.assign(Object.create(methods), {
    scene, plugin: { settings: {} },
    textElements: new Map([["label001", { raw: "[[Link]]" }], ["label002", { raw: "same" }], ["shared01", { raw: "alias" }]]),
    elementLinks: new Map([["shape001", "[[Shape]]"]]), equations: new Map([["math", { latex: " x " }]]),
    files: new Map([["file", { linkParts: { original: "example.png" } }]]), markdownImages: new Map([["note", {}]]),
  });
  for (const compress of [false, true]) for (const sync of [false, true]) for (const comment of [false, true]) {
    model.plugin.settings = { compress, syncElementLinkWithText: sync, addDummyTextElement: comment };
    model.textElementCommentedOut = comment;
    const prefix = (comment ? "%%\n" : "") + "# Excalidraw Data\n\n## Text Elements\n" +
      (comment ? "\n^_dummy!_\n\n" : "") +
      "[[Link]] ^label001\n\nsame ^label002\n\nalias ^shared01\n\n## Element Links\nshape001: [[Shape]]\n\n" +
      (sync ? "" : "label001: [[Target]]\n\n") + "label002: [[Keep]]\n\n" +
      "## Embedded Files\nmath: $$x$$\n\nfile: [[example.png]]\n\nnote: markdown-image\n\n";
    assert.deepEqual(model.generateMDBase(deleted), { outString: prefix, sceneJSONstring: expectedJSON });
    const body = compress ? LZString.compressToBase64(expectedJSON).match(/.{1,256}/g).join("\n\n") : expectedJSON;
    const expected = prefix + (comment ? "" : "%%\n") + "## Drawing\n\x60\x60\x60" +
      (compress ? "compressed-json" : "json") + "\n" + body + "\n\x60\x60\x60\n%%";
    assert.equal(model.generateMDSync(deleted), expected);
    assert.equal(await model.generateMDAsync(deleted), expected);
  }
});

test("shape-only serialization preserves the scene and exact Markdown header", t => {
  let reads = 0;
  const elements = Array.from({ length: 10000 }, (_, i) => ({
    type: "rectangle", get id() { reads++; return String(i); },
  }));
  const { outString, sceneJSONstring } = dataMethods.generateMDBase.call({
    scene: { elements }, plugin: { settings: {} }, textElements: new Map(), elementLinks: new Map([["42", "[[Keep]]"]]),
    equations: new Map(), files: new Map(), markdownImages: new Map(),
  });
  t.diagnostic("Shape-only serializer ID reads: " + reads);
  assert.equal(reads, elements.length, "only serialization reads a shape's ID");
  assert.equal(outString, "# Excalidraw Data\n\n## Text Elements\n## Element Links\n42: [[Keep]]\n\n");
  assert.equal(sceneJSONstring, JSON.stringify({ elements }, null, "\t"));
});

test("full and selected captures prune unused files on a copy in original file order", () => {
  const state = { activeTool: { type: "rectangle" }, selectedElementIds: { box: true, frame: true, photo: true } };
  const files = { stale: {}, b: { dataURL: "shared" }, a: {}, other: {} };
  const elements = [
    { id: "photo", type: "image", fileId: "a" },
    { id: "box", type: "rectangle", boundElements: [{ id: "label", type: "text" }] },
    { id: "frame", type: "frame" }, { id: "label", type: "text" },
    { id: "child", type: "image", frameId: "frame", fileId: "b" },
    { id: "copy", type: "image", frameId: "frame", fileId: "b" },
    { id: "lost", type: "image", frameId: "frame", fileId: "absent" },
    { id: "other", type: "image", fileId: "other" },
  ];
  const original = structuredClone({ files, state, elements });
  const view = Object.assign(Object.create(viewMethods), {
    excalidrawAPI: { getAppState: () => state, getFiles: () => files, getSceneElements: () => elements },
    getViewSelectedElements: selectionMethods.getViewSelectedElements, getViewElements: selectionMethods.getViewElements,
  });
  for (const selectedOnly of [false, true]) {
    const result = view.getScene(selectedOnly);
    assert.deepEqual(result.elements, selectedOnly ? elements.slice(0, -1) : elements);
    assert.notEqual(result.files, files);
    assert.deepEqual(Object.keys(result.files), selectedOnly ? ["b", "a"] : ["b", "a", "other"]);
    assert.equal(result.files.b, files.b);
    assert.equal(result.appState.activeTool.type, "selection");
    assert.deepEqual({ files, state, elements }, original);
  }
});

test("capturing a drawing without files returns an empty copy", t => {
  let reads = 0;
  const elements = Array.from({ length: 10000 }, (_, i) => ({
    get type() { reads++; return "rectangle"; }, id: String(i),
  }));
  const files = {};
  const view = Object.assign(Object.create(viewMethods), { excalidrawAPI: {
    getSceneElements: () => elements, getAppState: () => ({ activeTool: { type: "selection" } }), getFiles: () => files,
  } });
  const result = view.getScene();
  t.diagnostic("Empty-file capture type reads: " + reads);
  assert.equal(reads, 0, "an empty file copy needs no image scan");
  assert.equal(result.elements, elements);
  assert.notEqual(result.files, files);
  assert.deepEqual(result.files, {});
});
