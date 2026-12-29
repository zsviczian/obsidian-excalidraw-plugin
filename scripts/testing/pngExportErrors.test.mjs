import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function compile(path, dependencies) {
  const source = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  runInNewContext(outputText, { exports, AbortController, require: name => dependencies[name] ?? {} });
  return exports;
}

test("PNG export reserves the size notice for the renderer's size error", async () => {
  const notices = [];
  const logged = [];
  const blob = new Blob(["png"], { type: "image/png" });
  let render = async () => blob;
  const dependencies = {
    obsidian: { Notice: class { constructor(message) { notices.push(message); } } },
    "roughjs/bin/math": { Random: class {} },
    "../constants/constants": {
      exportToBlob: (...args) => render(...args),
      exportScene: (...args) => render(...args),
    },
    "./coreUtils": { errorlog: entry => logged.push(entry) },
    "src/lang/helpers": { t: key => key },
  };
  const { getPNG } = compile("src/utils/utils.ts", dependencies);
  const scene = { elements: [{ id: "shape", type: "rectangle" }], appState: {} };
  const area = { x: 0, y: 0, width: 8200, height: 500 };

  assert.equal(await getPNG(scene, {}, 0), blob);
  assert.deepEqual(notices, []);
  const encoderError = new Error("Cannot encode image");
  const sizeError = Object.assign(new Error("Canvas too big"), { name: "CANVAS_POSSIBLY_TOO_BIG" });

  render = async () => { throw encoderError; };
  assert.equal(await getPNG(scene, {}, 0), null);
  assert.equal(notices.at(-1), "ERROR_PNG_EXPORT");

  render = async () => { throw sizeError; };
  assert.equal(await getPNG(scene, {}, 0, 2, undefined, false, area), null);
  assert.equal(notices.at(-1), "ERROR_PNG_TOO_LARGE");
  assert.deepEqual(logged.map(({ error }) => error), [encoderError, sizeError]);
  assert.deepEqual(
    logged.map(({ exportTarget, requestedScale }) => [exportTarget, requestedScale]),
    [["scene", 1], ["area", 2]],
  );

  const controller = new AbortController();
  const fileControls = { signal: controller.signal, confirm: async () => false, onProgress() {} };
  render = async (options) => {
    assert.equal(options.largeFileExport, fileControls);
    controller.abort();
    controller.signal.throwIfAborted();
  };
  assert.equal(await getPNG(scene, {}, 0, 2, undefined, false, undefined, fileControls), null);
  assert.equal(notices.length, 2);
  assert.equal(logged.length, 2);
});

test("the desktop file export confirms exact dimensions, shows progress, and cancels without downloading", async () => {
  const labels = {
    EXPORTDIALOG_PNG_LARGE_CONFIRM: "{width} × {height}",
    EXPORTDIALOG_PNG_FULL_SIZE: "Export at full size",
    PROMPT_BUTTON_CANCEL: "Cancel",
  };
  class Element {
    children = [];
    isConnected = true;
    hidden = false;
    constructor(tag, text = "") { this.tag = tag; this.text = text; }
    createDiv() { return this.createEl("div"); }
    createEl(tag, { text } = {}) {
      const child = new Element(tag, text);
      this.children.push(child);
      return child;
    }
    focus() {}
    setText(text) { this.text = text; }
    remove() { this.isConnected = false; }
    all() { return [this, ...this.children.filter(child => child.isConnected).flatMap(child => child.all())]; }
    find(text) { return this.all().find(element => element.text === text); }
  }
  const { ExportDialog } = compile("src/shared/Dialogs/ExportDialog.ts", {
    obsidian: { Modal: class {} },
    "src/lang/helpers": { t: key => labels[key] ?? key },
    "src/utils/htmlUtils": { setElementHidden: (element, hidden) => { element.hidden = hidden; } },
    "src/utils/styleUtils": { setStyle() {} },
  });
  const downloads = [];
  const { ViewExportManager } = compile("src/view/managers/ViewExportManager.ts", {
    "../../constants/constants": { DEVICE: { isDesktop: true } },
    "../../utils/exportUtils": { exportPNG: (...args) => downloads.push(args) },
  });
  const size = { width: 84746, height: 38314 };
  const blob = new Blob(["png"], { type: "image/png" });
  const drawing = { file: { basename: "Drawing" }, excalidrawAPI: {}, getScene: () => ({}) };
  const manager = new ViewExportManager(drawing, {});
  const dialog = Object.assign(Object.create(ExportDialog.prototype), {
    exportForm: new Element("div"),
    contentEl: new Element("div"),
    view: { exportPNG: manager.exportPNG.bind(manager) },
    close() { this.onClose(); },
  });
  const trigger = new Element("button");

  for (const action of ["cancel-confirmation", "cancel-render", "download"]) {
    let continueEncoding, markEncodingStarted;
    const encodingStarted = new Promise(resolve => { markEncodingStarted = resolve; });
    manager.png = async (_scene, _theme, _embedScene, controls) => {
      if (!(await controls.confirm(size))) return null;
      controls.onProgress(0.25);
      markEncodingStarted();
      await new Promise(resolve => { continueEncoding = resolve; });
      return blob;
    };
    const pending = dialog.exportPngFile(trigger);
    assert.equal(dialog.exportForm.hidden, true);
    assert.ok(dialog.contentEl.find(`${size.width.toLocaleString()} × ${size.height.toLocaleString()}`));
    if (action === "cancel-confirmation") {
      dialog.close();
    } else {
      dialog.contentEl.find("Export at full size").onclick();
      await encodingStarted;
      const progress = dialog.contentEl.all().find(({ tag }) => tag === "progress");
      assert.equal(progress.hidden, false);
      assert.equal(progress.value, 0.25);
      if (action === "cancel-render") dialog.contentEl.find("Cancel").onclick();
      continueEncoding();
    }
    await pending;
    assert.equal(dialog.exportForm.hidden, false);
    assert.equal(downloads.length, action === "download" ? 1 : 0);
  }
  assert.deepEqual(downloads, [[blob, "Drawing"]]);
});
