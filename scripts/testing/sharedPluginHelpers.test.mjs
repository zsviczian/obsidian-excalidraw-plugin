/** Integration seams where formerly separate helpers had slightly different callers. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { sourceHarness } from "./sourceHarness.mjs";

test("the asset pool orders indexed loads, accepts void and retains partial results", async (t) => {
  const harness = sourceHarness({
    "src/constants/constants": { FRONTMATTER_KEYS: {} },
  });
  t.after(() => harness.close());
  const { PromisePool } = await harness.importModule(
    "src/utils/embeddedAssetUtils.ts",
  );
  const cleanup = [];
  globalThis.window = { setTimeout: (fn) => cleanup.push(fn) };
  t.after(() => {
    delete globalThis.window;
  });
  function* loads() {
    yield Promise.resolve([2, "last"]);
    yield Promise.resolve();
    yield Promise.resolve([0, "first"]);
  }
  assert.deepEqual(await new PromisePool(loads(), 2).all(), ["first", "last"]);
  assert.equal(cleanup.length, 1);
  cleanup.pop()();
  function* abort() {
    yield Promise.resolve([1, "kept"]);
    yield Promise.reject(new Error("aborted"));
  }
  assert.deepEqual(await new PromisePool(abort(), 1).all(assert.fail), [
    "kept",
  ]);
  assert.equal(cleanup.length, 0);
  const pool = new PromisePool(loads(), 1);
  pool.pool.start = () => {
    throw Error("startup");
  };
  const errors = [];
  assert.deepEqual(await pool.all((error) => errors.push(error.message)), []);
  assert.deepEqual(errors, ["startup"]);
  assert.deepEqual(await pool.all(), []);
});

function canvasCommands() {
  const commands = new Map(),
    writes = [],
    images = [];
  class TFile {
    constructor(path) {
      this.path = path;
      this.extension = path.split(".").at(-1);
      this.basename = path.split(".")[0];
    }
  }
  class Dialog {}
  const drawing = new TFile("result.excalidraw.md");
  const view = {
    getViewType: () => "canvas",
    file: new TFile("source.canvas"),
    canvas: { nodes: [] },
  };
  const plugin = {
    settings: {},
    addCommand(command) {
      commands.set(command.id, command.checkCallback);
      return command;
    },
    registerEvent() {},
    isExcalidrawFile: (file) => file.path.endsWith(".excalidraw.md"),
    app: {
      workspace: {
        on() {},
        getMostRecentLeaf: () => ({ view }),
        getActiveViewOfType: () => null,
      },
      hotkeyManager: { addDefaultHotkeys() {} },
      vault: { getFileByPath: () => drawing },
      metadataCache: { fileToLinktext: (file) => file.path },
    },
  };
  const mocks = {
    obsidian: { TFile },
    "../../constants/constants": {
      IMAGE_TYPES: { contains: (extension) => extension === "png" },
    },
    "../../lang/helpers": { t: (key) => key },
    "../../utils/obsidianUtils": {
      getActivePDFPageNumberFromPDFView: (child) => child?.page,
    },
    "../../utils/fileUtils": {
      getURLImageExtension: (url) => url.split(".").at(-1),
      getListOfTemplateFiles: () => null,
      getCropFileNameAndFolder: () => ({}),
      getAnnotationFileNameAndFolder: () => ({}),
    },
    "../../utils/carveout": { createImageCropperFile: () => drawing },
    "src/core": {
      getEA: () => ({
        addImage(_x, _y, source) {
          images.push(source);
          return "image";
        },
        getElement: () => ({}),
        create: () => drawing.path,
        destroy() {},
      }),
    },
  };
  for (const name of [
    "OpenFileDialog",
    "InsertLinkDialog",
    "InsertCommandDialog",
    "InsertImageDialog",
    "ImportSVGDialog",
    "InsertMDDialog",
  ]) {
    mocks[
      "../../shared/Dialogs/" +
        (name === "OpenFileDialog" ? "OpenDrawing" : name)
    ] = { [name]: Dialog };
  }
  const code = ts.transpileModule(
    readFileSync(
      new URL("../../src/core/managers/CommandManager.ts", import.meta.url),
      "utf8",
    ),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    },
  ).outputText;
  const exports = {};
  new Function("require", "exports", code)(
    (name) => mocks[name] ?? {},
    exports,
  );
  new exports.CommandManager(plugin).registerCommands();
  const node = {
    nodeEl: { hasClass: (key) => key === "is-focused" },
    x: 10,
    y: 20,
    width: 100,
    canvas: { createFileNode: (args) => writes.push(args) },
    setFile: (file) => writes.push(file),
  };
  return { commands, writes, images, node, view, drawing, TFile };
}

for (const id of ["crop-image", "annotate-image"]) {
  test(
    id +
      " checks Canvas selection without side effects, replaces images and appends PDF pages",
    async () => {
      const { commands, writes, images, node, view, drawing, TFile } =
        canvasCommands();
      const run = commands.get(id);
      assert.equal(run(true), false);
      view.canvas.nodes = [node, node];
      assert.equal(run(true), false);
      view.canvas.nodes = [node];
      node.file = new TFile("note.md");
      assert.equal(run(true), false);
      node.file = new TFile("img.png");
      assert.equal(run(true), true);
      assert.deepEqual(images, []);
      run(false);
      await new Promise(setImmediate);
      assert.deepEqual(images, [node.file]);
      assert.deepEqual(writes, [drawing]);
      node.file = new TFile("doc.pdf");
      assert.equal(run(true), false);
      node.child = { page: 5 };
      assert.equal(run(true), true);
      run(false);
      await new Promise(setImmediate);
      assert.equal(images[1], "doc.pdf#page=5");
      assert.deepEqual(writes[1], { pos: { x: 120, y: 20 }, file: drawing });
      delete node.file;
      node.url = "https://fixture.invalid/img.png";
      assert.equal(run(true), true);
      if (id === "crop-image") {
        run(false);
        await new Promise(setImmediate);
        assert.equal(images[2], node.url);
        assert.deepEqual(writes[2], { pos: { x: 30, y: 40 }, file: drawing });
      }
    },
  );
}
