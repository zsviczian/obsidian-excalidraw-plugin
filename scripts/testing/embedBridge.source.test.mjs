/** Exercise the real bridge's scheduling with public CM ranges and controlled DOM observers. */
import assert from "node:assert/strict";
import test from "node:test";
import { EditorState, StateField } from "@codemirror/state";
import * as cmView from "@codemirror/view";
import { sourceHarness } from "./sourceHarness.mjs";

for (const tableEmbed of [false, true]) for (const selfEmbed of [false, true]) test((tableEmbed ? "table embeds with internal-embed wrappers: " : "") + (selfEmbed
  ? "drawing Markdown self-embeds retain controls and the same lifecycle guards"
  : "invalid render generations cannot remount controls or starve the renderer debounce"), async () => {
  const pending = [], originalQueue = globalThis.queueMicrotask, observers = [];
  let generation = true, loaded = 0, unloaded = 0, retireWhileMapping = false, rescued = 0, retired = 0;
  let placeholder = selfEmbed && !tableEmbed;
  globalThis.queueMicrotask = callback => pending.push(callback);
  const drawing = { path: "Map.excalidraw.md" }, file = selfEmbed ? drawing : { path: "Source.md" };
  const token = tableEmbed ? "![[Map.excalidraw.md\\|180]]" : "![[Map.excalidraw.md|180]]";
  const text = tableEmbed ? `| Drawing |\n| --- |\n| ${token} |` : token;
  class MarkdownView { mode = "source"; file = file; getMode() { return this.mode; } }
  const info = new MarkdownView(), sourceContainer = { style: { display: "" } };
  const editorInfoField = StateField.define({ create: () => info, update: value => value });
  const editorLivePreviewField = StateField.define({ create: () => true, update: value => value });
  const doc = { defaultView: { setTimeout: callback => pending.push(callback), clearTimeout() {}, MutationObserver: class {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe(target) { this.connected = true; (this.targets ??= []).push(target); }
    disconnect() { this.connected = false; }
  } } };
  const frame = { isConnected: true, ownerDocument: doc }, parent = { childNodes: [] };
  const native = { parentNode: parent, closest: () => null, contains: el => el === frame,
    getAttribute: () => drawing.path, querySelector: () => placeholder ? {} : null,
    matches: () => placeholder, isConnected: true, ownerDocument: doc };
  const root = { parentNode: parent, closest: () => null, contains: el => el === frame };
  const table = { closest: () => root, rows: [{ cells: [{}] }, { cells: [{}] }] };
  const row = { parentElement: { parentElement: table }, rowIndex: 1 };
  const cell = { closest: () => table, parentElement: row, colSpan: 1, rowSpan: 1, cellIndex: 0 };
  parent.childNodes.push(tableEmbed ? root : native);
  const contentDOM = { querySelectorAll: selector => selector === ".excalidraw-embedded-img" ? (placeholder ? [] : [image]) :
    (placeholder ? [native] : []), contains: el => el === frame || el === native };
  const image = { parentElement: frame, closest: selector => ({ ".internal-embed": native, ".cm-content": contentDOM,
    "table.table-editor": tableEmbed ? table : null, "td, th": tableEmbed ? cell : null })[selector] ?? null };
  const actions = { target: drawing.path, isCurrent: () => generation };
  const mutation = () => { for (const observer of observers) if (observer.connected) observer.callback(); };
  const graph = sourceHarness({
    obsidian: { editorInfoField, editorLivePreviewField, MarkdownView, Component: class { load() {} register() {} unload() { retired++; } } },
    "@codemirror/view": { ...cmView, ViewPlugin: { fromClass: value => value } },
    "../managers/DrawingEmbedControls": { DrawingEmbedControls: class { load() { loaded++; mutation(); } unload() { unloaded++; mutation(); } } },
    "../managers/drawingEmbedActions": { getDrawingEmbedActions: () => actions },
  });
  try {
    const { createDrawingEmbedExtension } = await graph.importModule("src/core/editor/drawingEmbedExtension.ts");
    const plugin = { isExcalidrawFile: value => value === drawing, app: { metadataCache: { getFirstLinkpathDest: () => drawing } } };
    const bridge = createDrawingEmbedExtension(plugin, (embed, src) => {
      assert.equal(embed, native);
      assert.equal(src, file.path);
      rescued++;
      placeholder = false;
      mutation();
      return true;
    });
    const view = { dom: { ownerDocument: doc, closest: () => sourceContainer }, contentDOM, state: EditorState.create({ doc: text + "\n", extensions: [editorInfoField, editorLivePreviewField] }),
      posAtDOM(el, offset) { if (retireWhileMapping) generation = false; return el === parent && offset === 1 ? text.length + 1 : 0; } };
    const drain = () => { for (let i = 0; pending.length && i < 10; i++) pending.shift()(); assert.equal(pending.length, 0, "unbounded remount/mutation loop"); };
    new bridge.extension(view); drain(); assert.equal(loaded, 1);
    assert.equal(rescued, selfEmbed && !tableEmbed ? 1 : 0);
    assert.ok(observers[0].targets.includes(sourceContainer), "source visibility changes must schedule ownership sync");
    info.mode = "preview"; mutation(); drain(); assert.equal(loaded, 1); assert.equal(unloaded, 1);
    assert.equal(retired, rescued);
    info.mode = "source"; sourceContainer.style.display = "none"; mutation(); drain(); assert.equal(loaded, 1);
    sourceContainer.style.display = ""; mutation(); drain(); assert.equal(loaded, 2);
    generation = false; mutation(); drain(); assert.equal(loaded, 2); assert.equal(unloaded, 2);
    generation = true; mutation(); drain(); assert.equal(loaded, 3);
    generation = false; mutation(); drain();
    generation = true; retireWhileMapping = true; mutation(); drain(); assert.equal(loaded, 3, "source invalidated during DOM mapping was mounted");
    bridge.dispose(); drain(); assert.ok(observers.every(observer => !observer.connected));
  } finally { graph.close(); globalThis.queueMicrotask = originalQueue; }
});

test("a reused drawing placeholder retries when its link changes before the fallback runs", async () => {
  const file = { path: "Scratchpad.excalidraw.md" };
  class MarkdownView { file = file; getMode() { return "source"; } }
  const editorInfoField = StateField.define({ create: () => new MarkdownView(), update: value => value });
  const editorLivePreviewField = StateField.define({ create: () => true, update: value => value });
  const timers = new Map();
  let nextTimer = 0;
  const doc = { defaultView: {
    setTimeout(callback) { timers.set(++nextTimer, callback); return nextTimer; },
    clearTimeout(id) { timers.delete(id); },
    MutationObserver: class { observe() {} disconnect() {} },
  } };
  class Component {
    load() {}
    register(cleanup) { this.cleanup = cleanup; }
    unload() { this.cleanup?.(); }
  }
  let src = "Publish";
  const parent = { closest: () => null };
  const embed = { parentNode: parent, parentElement: parent, isConnected: true, ownerDocument: doc,
    matches: () => true, querySelector: () => ({}), getAttribute: () => src };
  parent.childNodes = [embed];
  const view = {
    dom: { ownerDocument: doc, closest: () => ({ style: { display: "" } }) },
    contentDOM: { querySelectorAll: selector => selector.startsWith(".internal-embed") ? [embed] : [],
      contains: element => element === embed },
    state: EditorState.create({ doc: "![[Publish|656]]", extensions: [editorInfoField, editorLivePreviewField] }),
    posAtDOM(node, offset) { return node === parent && offset === 1 ? this.state.doc.length : 0; },
  };
  const graph = sourceHarness({
    obsidian: { Component, MarkdownView, editorInfoField, editorLivePreviewField },
    "@codemirror/view": { ...cmView, ViewPlugin: { fromClass: value => value } },
    "../managers/DrawingEmbedControls": { DrawingEmbedControls: class {} },
    "../managers/drawingEmbedActions": { getDrawingEmbedActions: () => null },
  });
  const renderTargets = [];
  let dispose;
  try {
    const { createDrawingEmbedExtension } = await graph.importModule("src/core/editor/drawingEmbedExtension.ts");
    const bridge = createDrawingEmbedExtension({ isExcalidrawFile: () => true }, element => {
      renderTargets.push(element.getAttribute("src"));
      return true;
    });
    dispose = bridge.dispose;
    const editor = new bridge.extension(view);
    await Promise.resolve();
    assert.equal(timers.size, 1);
    const [id, firstAttempt] = timers.entries().next().value;

    src = "Publish#^as-image,padding=68";
    const transaction = view.state.update({ changes: { from: 0, to: view.state.doc.length, insert: "![[Publish#^as-image,padding=68|656]]" } });
    view.state = transaction.state;
    editor.update({ docChanged: true, changes: transaction.changes });
    await Promise.resolve();
    timers.delete(id);
    firstAttempt();
    await Promise.resolve();

    assert.deepEqual(renderTargets, []);
    assert.equal(timers.size, 1, "the newer link must get a fallback without another editor event");
    const [retryId, retry] = timers.entries().next().value;
    timers.delete(retryId);
    retry();
    assert.deepEqual(renderTargets, ["Publish#^as-image,padding=68"]);
  } finally { dispose?.(); graph.close(); }
});
