import assert from "node:assert/strict";
import test, { after } from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

class TFile {}
const graph = sourceHarness({
  obsidian: { TFile, Notice: class {} },
  "src/lang/helpers": { t: key => key },
  "src/constants/constants": { DEVICE: { isMobile: true } },
  "src/utils/debugHelper": { DEBUGGING: false, CustomMutationObserver: class {} },
  "src/utils/obsidianUtils": { getExcalidrawViews() {}, isObsidianThemeDark() {} },
  "src/utils/typechecks": { isInstanceOfElement: node => !!node.matches, isInstanceOfDocumentFragment: () => false },
});
after(() => graph.close());
const { ObserverManager } = await graph.importModule("src/core/managers/ObserverManager.ts");

function fixture(t) {
  const containers = [], active = new Set(), body = {}, drawing = new TFile();
  class MutationObserver {
    targets = new Set();
    constructor(callback) { this.callback = callback; }
    observe(target) { this.targets.add(target); active.add(this); }
    disconnect() { active.delete(this); this.targets.clear(); }
  }
  for (const [name, value] of Object.entries({
    mainDocument: { body, querySelectorAll: selector => selector === ".nav-files-container" ? containers : [] },
    MutationObserver, createDiv: ({ text }) => text,
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    globalThis[name] = value;
    t.after(() => { if (original) Object.defineProperty(globalThis, name, original); else delete globalThis[name]; });
  }
  function notify(target, mutation) {
    for (const watcher of [...active]) if (watcher.targets.has(target)) watcher.callback([mutation], watcher);
  }
  function addContainer() {
    const rows = [];
    function addRow(path) {
      const tags = [];
      rows.push({ getAttribute: () => path, querySelector: () => tags[0], insertAfter: tag => tags.push(tag) });
      return tags;
    }
    const container = {
      addRow, drawing: addRow("a.md"), note: addRow("other.md"),
      matches: selector => selector === ".nav-files-container",
      querySelectorAll: selector => selector === ".nav-file-title" ? rows : [],
    };
    containers.push(container);
    notify(body, { type: "childList", addedNodes: [container] });
    return container;
  }
  const manager = new ObserverManager({
    app: { vault: { getAbstractFileByPath: path => path === "a.md" ? drawing : new TFile() } },
    settings: { experimentalFileTag: "DRAW" }, isExcalidrawFile: file => file === drawing,
  });
  return { manager, active, body, notify, addContainer };
}

for (const deferred of [false, true]) {
  test((deferred ? "delayed" : "initial") + " explorers tag drawings once, including expanded folders", t => {
    const f = fixture(t);
    if (deferred) f.manager.experimentalFileTypeDisplayToggle(true);
    const first = f.addContainer();
    const second = deferred ? null : f.addContainer();
    if (!deferred) f.manager.experimentalFileTypeDisplayToggle(true);
    assert.equal(f.active.size, 1);
    assert.ok(![...f.active][0].targets.has(f.body));
    for (const container of [first, second].filter(Boolean)) {
      const extra = container.addRow("a.md");
      f.notify(container, { type: "attributes", target: container });
      f.notify(container, { type: "childList", addedNodes: [], target: container });
      assert.deepEqual(container.drawing, ["DRAW"]);
      assert.deepEqual(extra, ["DRAW"]);
      assert.deepEqual(container.note, []);
    }
    f.manager.destroy();
    assert.equal(f.active.size, 0);
  });
}

for (const action of ["disable", "destroy"]) {
  test("pending explorer wait is retired on " + action + " before drawer arrival", t => {
    const f = fixture(t);
    for (let i = 0; i < 25; i++) {
      f.manager.experimentalFileTypeDisplayToggle(true);
      assert.equal(f.active.size, 1);
      if (action === "disable") f.manager.experimentalFileTypeDisplayToggle(false);
      else f.manager.destroy();
      assert.equal(f.active.size, 0);
      if (action === "destroy") break;
    }
    const late = f.addContainer();
    assert.deepEqual(late.drawing, []);
    if (action === "disable") {
      f.manager.experimentalFileTypeDisplayToggle(true);
      assert.deepEqual(late.drawing, ["DRAW"]);
    }
    f.manager.destroy();
    assert.equal(f.active.size, 0);
  });
}

test("repeated enable leaves one current observer before and after drawer arrival", t => {
  const f = fixture(t);
  f.manager.experimentalFileTypeDisplayToggle(true);
  f.manager.experimentalFileTypeDisplayToggle(true);
  assert.equal(f.active.size, 1);
  const container = f.addContainer();
  f.manager.experimentalFileTypeDisplayToggle(true);
  assert.equal(f.active.size, 1);
  assert.deepEqual(container.drawing, ["DRAW"]);
  f.manager.destroy();
  assert.equal(f.active.size, 0);
});
