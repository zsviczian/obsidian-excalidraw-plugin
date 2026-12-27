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
  function trackListeners(pool) {
    const add = t.mock.method(pool.pool, "addEventListener");
    const remove = t.mock.method(pool.pool, "removeEventListener");
    return (count) => {
      assert.equal(add.mock.callCount(), 1);
      assert.equal(remove.mock.callCount(), count);
      if (count) {
        assert.deepEqual(remove.mock.calls[0].arguments, add.mock.calls[0].arguments);
      }
    };
  }
  let started = 0;
  const pending = Array.from({ length: 3 }, () => Promise.withResolvers());
  function* loads() {
    for (const task of pending) {
      started++;
      yield task.promise;
    }
  }
  const success = new PromisePool(loads(), 2);
  const removed = trackListeners(success);
  const result = success.all();
  assert.equal(started, 2);
  pending[1].resolve([2, "last"]);
  await new Promise(setImmediate);
  assert.equal(started, 3);
  pending[2].resolve();
  pending[0].resolve([0, "first"]);
  assert.deepEqual(await result, ["first", "last"]);
  assert.equal(cleanup.length, 1);
  removed(0);
  cleanup.pop()();
  removed(1);
  function* abort() {
    yield Promise.resolve([1, "kept"]);
    yield Promise.reject(new Error("aborted"));
  }
  const rejected = new PromisePool(abort(), 1);
  const rejectedRemoved = trackListeners(rejected);
  assert.deepEqual(await rejected.all(assert.fail), ["kept"]);
  rejectedRemoved(1);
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

function compile(source) {
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  return new Function("require", "exports", outputText);
}

const loadCommands = compile(readFileSync(
  new URL("../../src/core/managers/CommandManager.ts", import.meta.url), "utf8",
));

// Keep link parsing and formatting real, without loading the editor and its runtime graph.
function values(path, names) {
  const source = ts.createSourceFile(path, readFileSync(new URL("../../" + path, import.meta.url), "utf8"), ts.ScriptTarget.Latest, true);
  const declarations = source.statements.filter(ts.isVariableStatement)
    .flatMap(node => [...node.declarationList.declarations])
    .filter(node => names.includes(node.name.getText(source)));
  assert.equal(declarations.length, names.length);
  const exports = {};
  compile(declarations.map(node => "export const " + node.getText(source) + ";").join("\n"))(null, exports);
  return exports;
}

const parser = values("src/shared/ExcalidrawData.ts", ["REGEX_LINK"]);
const links = values("src/utils/fileUtils.ts", ["getLink", "getAliasWithSize", "getURLImageExtension"]);

function commandFixture() {
  const commands = new Map(),
    writes = [],
    images = [],
    actions = [],
    registrations = [];
  class TFile {
    constructor(path) {
      this.path = path;
      this.extension = path.split(".").at(-1);
      this.basename = path.split("/").at(-1).replace(/\.[^.]*$/, "");
    }
  }
  class Dialog {}
  class MarkdownView { getViewType() { return "markdown"; } }
  class ExcalidrawView { getViewType() { return "excalidraw"; } }
  class Notice {
    constructor(text) { actions.push(["notice", text]); }
  }
  const drawing = new TFile("result.excalidraw.md");
  const view = {
    getViewType: () => "canvas",
    file: new TFile("source.canvas"),
    canvas: { nodes: [] },
  };
  const plugin = {
    settings: {},
    addCommand(command) {
      registrations.push([command.id, command.name]);
      commands.set(command.id, command.checkCallback);
      return command;
    },
    registerEvent() {},
    convertExcalidrawToMD() { actions.push("convert"); },
    isExcalidrawFile: (file) => file.path.endsWith(".excalidraw.md"),
    app: {
      workspace: {
        on() {},
        active: view,
        getMostRecentLeaf() { return { view: this.active }; },
        getActiveViewOfType(type) { return this.active instanceof type ? this.active : null; },
      },
      hotkeyManager: { addDefaultHotkeys() {} },
      vault: { getFileByPath: () => drawing },
      metadataCache: { fileToLinktext: (file) => file.path },
    },
  };
  const mocks = {
    obsidian: { TFile, MarkdownView, Notice, normalizePath: value => value },
    "../../view/ExcalidrawView": { default: ExcalidrawView },
    "../../shared/ExcalidrawData": parser,
    "../../shared/ExcalidrawAutomate": { ExcalidrawAutomate: class {
      constructor(_plugin, owner) { this.owner = owner; }
    } },
    "src/utils/clippedAreaGeometry": {
      getSelectedClippedAreaShape: selected => selected.find(item => item.type === "rectangle"),
    },
    "src/utils/embeddedFilenameParts": { CLIPPED_AREA_PREFIX: "clippedarea=" },
    "../../constants/constants": {
      IMAGE_TYPES: { contains: (extension) => extension === "png" },
    },
    "../../lang/helpers": { t: (key) => key },
    "../../utils/obsidianUtils": {
      getActivePDFPageNumberFromPDFView: (child) => child?.page,
    },
    "../../utils/fileUtils": {
      ...links,
      getListOfTemplateFiles: () => plugin.templates ?? null,
      getCropFileNameAndFolder: (_plugin, path, base) => ({ folderpath: path, filename: "crop-" + base }),
      getAnnotationFileNameAndFolder: (_plugin, path, base) => ({ folderpath: path, filename: "annotate-" + base }),
    },
    "../../utils/utils": { getImageSize: () => ({ width: 320, height: 200 }) },
    "../../shared/Dialogs/TemplatePrompt": { selectDrawingTemplate: () => ({ kind: "cancel" }) },
    "../../utils/carveout": {
      carveOutImage: (ea, image) => actions.push(["image", ea.owner, image]),
      carveOutPDF: (ea, element, ref, file) => actions.push(["pdf", ea.owner, element, ref, file]),
      createImageCropperFile: (_ea, id, link, path, filename) => {
        actions.push(["crop", id, link, path, filename]);
        return drawing;
      },
    },
    "src/core": {
      getEA: () => ({
        addImage(x, y, source, ...options) {
          images.push(source);
          actions.push(["add", x, y, source, ...options]);
          return plugin.failLoad ? null : "image";
        },
        imagesDict: { asset: { dataURL: "local" } },
        getElement: () => ({ fileId: "asset" }),
        create(options) {
          actions.push(["annotate", options]);
          return drawing.path;
        },
        destroy() { actions.push("destroy"); },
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
  const exports = {};
  loadCommands((name) => mocks[name] ?? {}, exports);
  new exports.CommandManager(plugin).registerCommands();
  const node = {
    nodeEl: { hasClass: (key) => key === "is-focused" },
    x: 10,
    y: 20,
    width: 100,
    canvas: { createFileNode: (args) => writes.push(args) },
    setFile: (file) => writes.push(file),
  };
  return { commands, writes, images, node, view, drawing, TFile, actions, registrations, plugin,
    workspace: plugin.app.workspace, ExcalidrawView, MarkdownView };
}

for (const id of ["crop-image", "annotate-image"]) {
  test(
    id +
      " checks Canvas selection without side effects, replaces images and appends PDF pages",
    async () => {
      const { commands, writes, images, node, view, drawing, TFile } =
        commandFixture();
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

test("link commands keep static names, current window and distinct selection gates", () => {
  const { commands, registrations, workspace, ExcalidrawView } = commandFixture();
  const base = "insert-link-to-element";
  const cases = [
    [base, "COPY_IMAGE_REFERENCE", ""],
    [base + "-group", "INSERT_LINK_TO_ELEMENT_GROUP", "group="],
    [base + "-frame", "INSERT_LINK_TO_ELEMENT_FRAME", "frame="],
    [base + "-frame-clipped", "INSERT_LINK_TO_ELEMENT_FRAME_CLIPPED", "clippedframe="],
    [base + "-area", "INSERT_LINK_TO_ELEMENT_AREA", "area="],
  ];
  const clipped = base + "-area-clipped";
  assert.deepEqual(registrations.filter(([id]) => id.startsWith(base)),
    [...cases.map(([id, name]) => [id, name]), [clipped, "INSERT_LINK_TO_ELEMENT_AREA_CLIPPED"]]);
  const calls = [];
  const main = Object.assign(new ExcalidrawView(), {
    copyLinkToSelectedElementToClipboard: prefix => calls.push(["main", prefix]),
  });
  const popout = Object.assign(new ExcalidrawView(), {
    excalidrawAPI: {},
    copyLinkToSelectedElementToClipboard: prefix => calls.push(["popout", prefix]),
  });
  for (const [id, , prefix] of cases) {
    const run = commands.get(id);
    workspace.active = null;
    assert.equal(run(true), false);
    assert.equal(run(false), false);
    workspace.active = main; // These five commands require a drawing, even before API mount.
    assert.equal(run(true), true);
    assert.deepEqual(calls, []);
    workspace.active = popout;
    assert.equal(run(false), true);
    assert.deepEqual(calls.splice(0), [["popout", prefix]]);
    assert.equal(run(true), true);
    workspace.active = null;
    assert.equal(run(false), false);
    assert.deepEqual(calls, []);
  }
  const run = commands.get(clipped);
  workspace.active = main;
  assert.equal(run(true), false);
  workspace.active = popout;
  const selection = [];
  popout.getViewSelectedElements = includeChildren => {
    assert.equal(includeChildren, false);
    return selection;
  };
  assert.equal(run(true), false);
  selection.push({ type: "rectangle" });
  assert.equal(run(true), true);
  assert.deepEqual(calls, []);
  assert.equal(run(false), true);
  assert.deepEqual(calls, [["popout", "clippedarea="]]);
});

test("drawing crop uses live image or PDF selection including labels and frame children", t => {
  const { commands, actions, workspace, ExcalidrawView, TFile } = commandFixture();
  const run = commands.get("crop-image");
  workspace.active = null;
  assert.equal(run(true), false);
  const view = workspace.active = new ExcalidrawView();
  assert.equal(run(true), false);
  const image = { type: "image", fileId: "asset", frameId: "f" };
  const pdf = { type: "embeddable", id: "pdf" };
  const child = { file: new TFile("doc.pdf") };
  let reads = 0, selected = [];
  Object.assign(view, {
    excalidrawAPI: {},
    excalidrawData: { getFile: id => id === image.fileId && {} },
    getViewSelectedElements(includeChildren = true) {
      reads++;
      assert.equal(includeChildren, true);
      return selected;
    },
    getEmbeddableLeafElementById: id => id === pdf.id && { node: { child } },
  });
  for (selected of [[], [image, image], [image, pdf], [pdf]]) assert.equal(run(true), false);
  selected = [{ type: "frame", id: "f" }, image, { type: "text", containerId: "f" }];
  reads = 0;
  assert.equal(run(true), true);
  const checkReads = reads;
  assert.deepEqual(actions, []);
  selected = [pdf];
  child.page = 3;
  reads = 0;
  assert.equal(run(false), undefined);
  const actionReads = reads;
  assert.deepEqual(actions.splice(0), [["pdf", view, pdf, "doc.pdf#page=3", child.file]]);
  selected = [image];
  assert.equal(run(false), undefined);
  assert.deepEqual(actions.splice(0), [["image", view, image]]);
  selected = [];
  assert.equal(run(false), false);
  assert.equal(actions[0][0], "notice");
  t.diagnostic(`Selection reads for one check and one execution: ${checkReads}, ${actionReads}`);
  assert.deepEqual([checkReads, actionReads], [1, 1]);
});

test("image refresh preserves selected and all-file semantics including shared sources", () => {
  const { commands, workspace, ExcalidrawView, actions } = commandFixture();
  const run = commands.get("refresh-scene-images");
  workspace.active = null;
  assert.equal(run(true), false);
  const first = { type: "image", fileId: "A" };
  const second = { type: "image", fileId: "B" };
  const label = { type: "text" };
  const images = [first, label, { ...first }, second];
  let selected = [];
  const view = workspace.active = Object.assign(new ExcalidrawView(), {
    getViewElements: () => images,
    getViewSelectedElements: () => selected,
    loadSceneFiles(...args) { actions.push(args); },
  });
  assert.equal(run(true), false);
  view.excalidrawAPI = {};
  for (const [selection, expected] of [
    [[], ["A", "B"]], [[second], ["B"]], [[label], ["A", "B"]], [[second, label], ["A", "B"]],
  ]) {
    assert.equal(run(true), true);
    assert.deepEqual(actions, []);
    selected = selection;
    assert.equal(run(false), true);
    const ids = new Set(expected);
    assert.deepEqual(actions, [[false, ids, undefined, ids]]);
    assert.equal(actions[0][1], actions[0][3]);
    actions.length = 0;
  }
  images.splice(0, images.length, label);
  assert.equal(run(false), false);
  assert.deepEqual(actions, []);
});

test("image and legacy conversion checks stop at the first qualifying entry", t => {
  const { commands, workspace, ExcalidrawView, actions, plugin } = commandFixture();
  const refresh = commands.get("refresh-scene-images");
  const convert = commands.get("convert-excalidraw");
  const visits = [];
  let target = -1, imageReads = 0, fileReads = 0;
  const entries = Array.from({ length: 10000 }, (_, index) => ({
    get type() { imageReads++; return index === target ? "image" : "text"; },
    get extension() { fileReads++; return index === target ? "excalidraw" : "md"; },
  }));
  workspace.active = Object.assign(new ExcalidrawView(), {
    excalidrawAPI: {},
    getViewElements: () => entries,
    getViewSelectedElements: assert.fail,
  });
  plugin.app.vault.getFiles = () => entries;
  for (target of [0, entries.length - 1, -1]) {
    imageReads = fileReads = 0;
    assert.equal(refresh(true), target !== -1);
    assert.equal(convert(true), target !== -1);
    visits.push([imageReads, fileReads]);
  }
  assert.deepEqual(actions, []);
  assert.equal(convert(false), true);
  assert.deepEqual(actions, ["convert"]);
  t.diagnostic("Entries checked for first, last and no match: " + JSON.stringify(visits));
  assert.deepEqual(visits, [[1, 1], [10000, 10000], [10000, 10000]]);
});

function markdownCommand(id, line, filePath, preserve = false) {
  const { commands, actions, workspace, plugin, MarkdownView, TFile, writes } = commandFixture();
  const host = new TFile("notes/host.md");
  const file = filePath ? new TFile(filePath) : null;
  const lookups = [];
  workspace.active = Object.assign(new MarkdownView(), {
    file: host,
    editor: {
      getCursor: () => ({ line: 7, ch: line.length }),
      getLine(number) { assert.equal(number, 7); return line; },
      setLine(...args) { writes.push(args); },
    },
  });
  plugin.app.metadataCache = {
    getFirstLinkpathDest(path, owner) {
      lookups.push([path, owner]);
      return file;
    },
    fileToLinktext: () => "sub/New File",
  };
  plugin.settings.annotatePreserveSize = preserve;
  return { run: commands.get(id), actions, writes, lookups, file, plugin };
}

for (const id of ["crop-image", "annotate-image"]) {
  const crop = id === "crop-image";
  test(id + " checks Markdown targets without changes and declines unsupported inputs", () => {
    for (const [text, path, lookup, allowed] of [
      ["some text", null, undefined, false],
      ["[[lost.png]]", null, "lost.png", false],
      ["[[Note]]", "Note.md", "Note", false],
      ["[[Doc.pdf#page=1#fragment]]", null, "Doc.pdf#page=1#fragment", false],
      ["[web](https://fixture.invalid/path/pic.png?a=1)", null, "https://fixture.invalid/path/pic.png?a=1", true],
      ["[file](file:///sample%20item.png)", null, "file:///sample item.png", true],
      ["[web](https://fixture.invalid/path/note.txt)", null, "https://fixture.invalid/path/note.txt", false],
    ]) {
      const { run, actions, writes, lookups } = markdownCommand(id, text, path);
      assert.equal(run(true), allowed, text);
      assert.deepEqual(lookups, lookup ? [[lookup, "notes/host.md"]] : []);
      if (!allowed) assert.equal(run(false), false);
      assert.deepEqual(actions, []);
      assert.deepEqual(writes, []);
    }
    const malformed = markdownCommand(id, "[oops](pic%2.png)");
    assert.throws(() => malformed.run(true), URIError);
    assert.deepEqual(malformed.actions, []);
    assert.deepEqual(malformed.writes, []);
  });

  test(id + " preserves Markdown link style, aliases, PDF references and surrounding text", async () => {
    const size = crop ? "" : "|320";
    for (const [text, path, lookup, expected, preserve] of [
      ["![[img.png]]", "assets/img.png", "img.png", "![[sub/New File]]", false],
      ["[my alias](img%20one.png) and [[second.png]]", "assets/img one.png", "img one.png",
        "![my alias" + size + "](sub/New%20File) and [[second.png]]", true],
      ["![[Drawing|Drawing]]", "Drawing.excalidraw.md", "Drawing", "![[sub/New File]]", false],
      ["![[Doc.pdf#page=5]]", "pdf/Doc.pdf", "Doc.pdf",
        "![[sub/New File" + size + "]]\n[[pdf/Doc.pdf#page=5|Doc, page 5" + size + "]]", true],
      ["![caption](Doc.pdf#page=5)", "pdf/Doc.pdf", "Doc.pdf",
        "![caption](sub/New%20File)\n[caption](pdf/Doc.pdf#page=5)", false],
      ...(crop ? [["![web](https://fixture.invalid/pic.png?a=1)", null, "https://fixture.invalid/pic.png?a=1",
        "![web](sub/New%20File)", false]] : []),
    ]) {
      const { run, actions, writes, lookups, file } = markdownCommand(id, "Before " + text + " after", path, preserve);
      assert.equal(run(true), true);
      assert.deepEqual(actions, []);
      assert.deepEqual(writes, []);
      assert.equal(run(false), undefined);
      await new Promise(setImmediate);
      const pdf = file?.extension === "pdf";
      const target = pdf ? path + "#page=5" : file ?? lookup;
      const base = file?.basename ?? "pic";
      const create = crop
        ? ["crop", "image", path ? "[[" + (pdf ? target : path) + "]]" : lookup, "notes/host.md", "crop-" + base]
        : ["annotate", { templatePath: undefined, foldername: "notes/host.md", filename: "annotate-" + base,
            onNewPane: true, frontmatterKeys: pdf ? { cssclasses: "excalidraw-cropped-pdfpage" } : {} }];
      assert.deepEqual(lookups, [[lookup, "notes/host.md"], [lookup, "notes/host.md"]]);
      assert.deepEqual(actions, [["add", 0, 0, target, false, false], create, "destroy"]);
      assert.deepEqual(writes, [[7, "Before " + expected + " after"]]);
    }
  });

  test(id + " leaves Markdown unchanged on image failure or template cancellation", async () => {
    const failed = markdownCommand(id, "![[img.png]]", "img.png");
    failed.plugin.failLoad = true;
    failed.run(false);
    await new Promise(setImmediate);
    assert.equal(failed.actions[1][0], "notice");
    assert.deepEqual(failed.writes, []);
    if (!crop) {
      const cancel = markdownCommand(id, "![[img.png]]", "img.png");
      cancel.plugin.templates = [cancel.file];
      cancel.run(false);
      await new Promise(setImmediate);
      assert.deepEqual(cancel.actions, [["add", 0, 0, cancel.file, false, false], "destroy"]);
      assert.deepEqual(cancel.writes, []);
    }
  });
}
