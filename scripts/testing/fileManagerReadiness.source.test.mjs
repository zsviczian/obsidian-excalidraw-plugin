import assert from "node:assert/strict";
import test, { after } from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

const noop = () => {};
const graph = sourceHarness({
  obsidian: { MarkdownView: class {}, normalizePath: noop, Notice: class {}, TFile: class {} },
  "src/shared/Dialogs/ThinkingFrameworksPicker": { ThinkingFrameworksPicker: class {} },
  "src/shared/Dialogs/TemplatePrompt": { selectDrawingTemplate: noop },
  "src/shared/Dialogs/FileAndFolderSelectorModal": { FileAndFolderSelectorModal: class {} },
  "src/constants/constants": {
    BLANK_DRAWING: "", DARK_BLANK_DRAWING: "", DEVICE: {}, EXPORT_TYPES: {}, FRONTMATTER: {},
    FRONTMATTER_KEYS: { plugin: { name: "excalidraw-plugin" } }, JSON_parse: JSON.parse,
    nanoid: noop, syncInvalidIndices: noop, VIEW_TYPE_EXCALIDRAW: "excalidraw",
  },
  "../../shared/ExcalidrawData": { changeThemeOfExcalidrawMD: noop, ExcalidrawData: class {}, getMarkdownDrawingSection: noop },
  "src/shared/excalidrawMarkdownParsing": { getJSON: noop, replaceMarkdownDrawingScene: noop },
  "src/utils/excalidrawElementUtils": { estimateBounds: noop, repositionElementsToCursor: noop },
  "src/view/ExcalidrawView": { default: class {} },
  "src/shared/TextMode": { getTextMode: noop },
  "src/utils/fileUtils": {
    checkAndCreateFolder: noop, createFileAndAwaitMetacacheUpdate: noop, createOrOverwriteFile: noop,
    download: noop, getIMGFilename: noop, getLink: noop, getListOfTemplateFiles: noop, getNewUniqueFilepath: noop,
  },
  "src/utils/obsidianUtils": { getExcalidrawViews: noop, getNewOrAdjacentLeaf: noop, isObsidianThemeDark: noop, openLeaf: noop },
  "src/utils/utils": { errorlog: noop, getExportTheme: noop },
  "src/shared/ImageCache": { getImageCache: noop },
  "src/lang/helpers": { t: key => key },
});
after(() => graph.close());
const { PluginFileManager } = await graph.importModule("src/core/managers/FileManager.ts");

function fixture() {
  const ready = Promise.withResolvers(), reads = [];
  const files = ["drawing.md", "plain.md", "legacy.excalidraw"].map(path => ({ path, extension: path.split(".").pop() }));
  const metadataCache = {
    getCachedFiles() { reads.push("scan"); return files.map(f => f.path); },
    getCache(path) { return path === "drawing.md" ? { frontmatter: { "excalidraw-plugin": "parsed" } } : undefined; },
    getFileCache() { return undefined; },
  };
  const vault = { getFileByPath(path) { reads.push(path); return files.find(f => f.path === path); } };
  const manager = new PluginFileManager({ app: { vault, metadataCache }, awaitInit: () => ready.promise });
  return { manager, files, reads, ready };
}

test("a retired file manager never scans or repopulates its drawing set after readiness", async () => {
  for (let i = 0; i < 25; i++) {
    const f = fixture(), pending = f.manager.initialize();
    f.manager.destroy();
    f.manager.destroy();
    f.ready.resolve();
    await pending;
    assert.deepEqual([f.reads, f.manager.getExcalidrawFiles().size], [[], 0]);
  }
});

test("replacement startup scans once and honors drawing metadata, legacy extensions and declassification", async () => {
  const f = fixture(), pending = f.manager.initialize();
  assert.deepEqual(f.reads, []);
  f.ready.resolve();
  await pending;
  const [drawing, plain, legacy] = f.files;
  assert.deepEqual(f.reads, ["scan", drawing.path, legacy.path]);
  assert.deepEqual([...f.manager.getExcalidrawFiles()], [drawing, legacy]);
  assert.ok(f.manager.isExcalidrawFile(drawing));
  assert.ok(!f.manager.isExcalidrawFile(plain));
  f.manager.updateFileCache(drawing, {});
  assert.ok(!f.manager.isExcalidrawFile(drawing));
  f.manager.destroy();
  assert.equal(f.manager.getExcalidrawFiles().size, 0);
});
