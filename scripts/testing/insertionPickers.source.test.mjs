import assert from "node:assert/strict";
import test, { after } from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

class FuzzySuggestModal {
  inputEl = { dispatchEvent: event => { this.lastEvent = event.type; } };
  setInstructions() {}
  setPlaceholder() {}
  open() { this.onOpen(); }
  onOpen() {}
  close() { this.onClose(); }
  onClose() { this.closeCount = (this.closeCount ?? 0) + 1; }
}

const actions = [];
const graph = sourceHarness({
  obsidian: { FuzzySuggestModal, TFile: class {}, Notice: class {} },
  "../../lang/helpers": { t: key => key },
  "../../constants/constants": { DEVICE: {}, IMAGE_TYPES: [], REG_LINKINDEX_INVALIDCHARS: /#/ },
  "src/utils/modifierkeyHelper": { scaleToFullsizeModifier: event => !!event.shiftKey },
  "src/utils/fileUtils": { getLink: (_plugin, { path, alias }) => path + "|" + alias },
  "src/shared/Suggesters/LinkSuggesterUtils": {
    getLinkSuggestionsFiltered() {}, getLinkSuggestionText() {}, getSortedLinkMatches() {}, renderLinkSuggestion() {},
  },
  "src/utils/coreUtils": { errorlog: error => assert.fail(error.message) },
  "./UniversalInsertFileModal": { UniversalInsertFileModal: class {
    constructor(_plugin, view) { this.view = view; }
    open(...args) { actions.push([this.view, ...args]); }
  } },
  "src/core": { getEA: view => ({
    canvas: {}, addImage: (_x, _y, item, scale) => actions.push([view, item, scale]),
    importSVG: content => (actions.push([view, content]), true),
    getElements: () => [{ id: "shape" }], addToGroup() {},
    addElementsToView: () => actions.push([view, "insert"]),
    destroy: () => actions.push([view, "destroy"]),
  }) },
});
after(() => graph.close());

function fixture(t, name, Dialog) {
  actions.length = 0;
  let next = 0;
  const timers = new Map();
  const clock = {
    setTimeout(fn) { timers.set(++next, fn); return next; },
    clearTimeout(id) { timers.delete(id); },
  };
  for (const [key, value] of Object.entries({
    window: clock,
    KeyboardEvent: class { constructor(type, fields) { Object.assign(this, fields, { type }); } },
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    globalThis[key] = value;
    t.after(() => { if (original) Object.defineProperty(globalThis, key, original); else delete globalThis[key]; });
  }
  const flush = () => { for (const [id, fn] of timers) { timers.delete(id); fn(); } };
  const makeView = id => ({
    file: { path: id + ".md" }, currentPosition: { x: id }, ownerWindow: {},
    excalidrawAPI: { getAppState: () => ({ theme: "dark" }) },
    addText(...args) { actions.push([this, ...args]); },
  });
  const a = makeView(1), b = makeView(2), callbacks = new Map([a, b].map(view => [view, view.addText.bind(view)]));
  const app = {
    vault: { read: async () => "svg" },
    metadataCache: { fileToLinktext: (file, path) => path + "/" + file.path },
  };
  const dialog = new Dialog(name === "InsertCommandDialog" ? app : { app });
  const item = { file: { path: "note.md" }, alias: "Alias", id: "example", name: "Run" };
  function start(view) {
    if (name === "InsertLinkDialog") dialog.start(view.file.path, callbacks.get(view), "prefill");
    else if (name === "InsertCommandDialog") dialog.start(callbacks.get(view));
    else dialog.start(view);
  }
  const expected = new Map([
    ["InsertImageDialog", view => [[view, item, true], [view, "insert"], [view, "destroy"]]],
    ["ImportSVGDialog", view => [[view, "svg"], [view, "insert"], [view, "destroy"]]],
    ["InsertMDDialog", view => [[view, item, view.currentPosition, "image"]]],
    ["InsertLinkDialog", view => [[view, view.file.path + "/note.md|Alias", view.file.path + "/note.md", "Alias"]]],
    ["InsertCommandDialog", view => [[view, "⚙️[Run](cmd://example)"]]],
  ]).get(name);
  return { dialog, app, a, b, item, start, timers, flush, expected };
}

const settle = () => new Promise(resolve => setImmediate(resolve));
for (const name of ["InsertImageDialog", "InsertMDDialog", "InsertLinkDialog", "InsertCommandDialog", "ImportSVGDialog"]) {
  const { [name]: Dialog } = await graph.importModule("src/shared/Dialogs/" + name + ".ts");
  test(name + " retains selection in either close order and releases on cancel", async t => {
    const { dialog, a, item, start, flush, expected } = fixture(t, name, Dialog);
    for (const closeFirst of [true, false]) {
      start(a);
      if (name === "InsertLinkDialog") {
        assert.equal(dialog.inputEl.value, "prefill");
        assert.equal(dialog.lastEvent, "input");
      }
      if (closeFirst) dialog.close();
      dialog.onChooseItem(item, {});
      if (!closeFirst) dialog.close();
      flush();
      await settle();
      assert.deepEqual(actions.splice(0), expected(a));
    }
    start(a);
    dialog.close();
    flush();
    assert.equal(dialog.closeCount, 3);
    assert.equal(dialog.addText ?? dialog.view ?? null, null);
    assert.deepEqual(actions, []);
  });
  test(name + " cancels stale releases on same and cross-window reopen", async t => {
    const { dialog, a, b, item, start, timers, flush, expected } = fixture(t, name, Dialog);
    for (let i = 0; i < 25; i++) {
      const current = i % 2 ? b : a;
      start(a);
      dialog.close();
      start(current);
      flush();
      dialog.onChooseItem(item, {});
      dialog.close();
      await settle();
      assert.deepEqual(actions.splice(0), expected(current));
      flush();
      assert.equal(timers.size, 0);
    }
  });
  test(name + " cancels outstanding releases on repeat close and destruction", t => {
    const { dialog, a, start, timers } = fixture(t, name, Dialog);
    start(a);
    dialog.close();
    dialog.close();
    assert.equal(timers.size, 1);
    dialog.destroy();
    assert.equal(timers.size, 0);
  });
  if (name === "InsertCommandDialog") test("command callback may reopen its own picker", t => {
    const { dialog, b, item, start, expected } = fixture(t, name, Dialog);
    dialog.start(() => start(b));
    dialog.onChooseItem(item);
    dialog.onChooseItem(item);
    assert.deepEqual(actions, expected(b));
  });
  if (name === "InsertImageDialog") test("modified Enter keeps full image size", async t => {
    const { dialog, a, item, start, flush } = fixture(t, name, Dialog);
    start(a);
    dialog.chooser = { values: [{ item }], selectedItem: 0 };
    dialog.inputEl.onkeyup({ key: "Enter", shiftKey: true });
    flush();
    await settle();
    assert.deepEqual(actions, [[a, item, false], [a, "insert"], [a, "destroy"]]);
  });
  if (name === "ImportSVGDialog") test("pending SVG completion still belongs to the selected view", async t => {
    const { dialog, app, a, b, item, start, flush, expected } = fixture(t, name, Dialog);
    const read = Promise.withResolvers();
    app.vault.read = () => read.promise;
    start(a);
    dialog.close();
    dialog.onChooseItem(item, {});
    start(b);
    flush();
    read.resolve("svg");
    await settle();
    assert.deepEqual(actions, expected(a));
    dialog.close();
    flush();
  });
}
