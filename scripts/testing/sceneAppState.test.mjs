import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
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
