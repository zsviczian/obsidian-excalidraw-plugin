/** Quick-open picker: searches only Excalidraw drawings, recency first, alias-aware, modifier pane targets. */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const renderCalls = [];
class FuzzySuggestModal {
  constructor(app) {
    this.app = app;
    this.inputEl = {};
    this.containerEl = { innerText: "" };
  }
  setPlaceholder(value) { this.placeholder = value; }
  setInstructions(value) { this.instructions = value; }
  open() {}
  close() {}
}

// Faithful stand-in for the canonical helper (covered by fileAliases.test.mjs):
// one row per file plus one row per string alias from frontmatter.
function getVaultFileSuggestions(app, items) {
  const rows = [];
  for (const file of items) {
    rows.push({ file, path: file.path, alias: "" });
    const aliases = app.metadataCache.getFileCache(file)?.frontmatter?.aliases;
    for (const alias of typeof aliases === "string" ? [aliases] : Array.isArray(aliases) ? aliases : []) {
      if (typeof alias === "string" && alias) rows.push({ file, path: file.path, alias });
    }
  }
  return rows;
}

// Substring stand-in for Obsidian fuzzy matching over "path|alias".
function getSortedLinkMatches(query, items) {
  const needle = query.toLowerCase();
  return items
    .filter((item) => `${item.path}${item.alias ? `|${item.alias}` : ""}`.toLowerCase().includes(needle))
    .map((item) => ({ item, match: { score: 1, matches: [] } }));
}

const exports = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync(new URL("../../src/shared/Dialogs/OpenDrawing.ts", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
  {
    exports,
    require: (name) => ({
      obsidian: { FuzzySuggestModal },
      "../../core/main": {},
      "../../constants/constants": { DEVICE: { isDesktop: true }, EMPTY_MESSAGE: "Hit enter to create a new drawing" },
      "../../lang/helpers": { t: (key) => key },
      "../../utils/modifierkeyHelper": {
        isWinCTRLorMacCMD: (e) => !!e?.modKey,
        isWinALTorMacOPT: (e) => !!e?.altKey,
        labelALT: () => "ALT",
        labelCTRL: () => "CTRL",
      },
      "src/shared/Suggesters/FileSuggestionModal": { getVaultFileSuggestions },
      "src/shared/Suggesters/LinkSuggesterUtils": {
        getSortedLinkMatches,
        renderLinkSuggestion: (...args) => renderCalls.push(args),
      },
    }[name] ?? (() => { throw new Error(`Unexpected require: ${name}`); })()),
  },
);
const { OpenFileDialog, openDialogAction, orderQuickOpenItems, resolveQuickOpenPaneTarget } = exports;

function fixture() {
  const calls = { opened: [], embedded: [] };
  const file = (path, excalidraw, aliases) => ({ path, excalidraw, aliases });
  const alpha = file("Drawings/Alpha.excalidraw.md", true, ["Alpha Alias"]);
  const note = file("Notes/Alpha note.md", false, []);
  const beta = file("Drawings/Beta.excalidraw.md", true, []);
  const gamma = file("Gamma.excalidraw", true, []);
  const app = {
    vault: { getFiles: () => [alpha, note, beta, gamma] },
    metadataCache: { getFileCache: (f) => ({ frontmatter: { aliases: f.aliases } }) },
    workspace: { getLastOpenFiles: () => [beta.path, alpha.path] },
  };
  const plugin = {
    isExcalidrawFile: (f) => f.excalidraw,
    openDrawing: (...args) => calls.opened.push(args),
    embedDrawing: (...args) => calls.embedded.push(args),
    settings: { folder: "Drawings" },
    createAndOpenInteractiveDrawing: () => {},
  };
  return { app, plugin, calls, alpha, beta, gamma };
}

test("quick open lists only drawings, with alias rows, most recently opened first", () => {
  const { app, plugin, beta } = fixture();
  const dialog = new OpenFileDialog(app, plugin);
  const items = dialog.getItems();
  assert.deepEqual(Array.from(items, (i) => i.path), [beta.path, "Drawings/Alpha.excalidraw.md", "Drawings/Alpha.excalidraw.md", "Gamma.excalidraw"]);
  assert.deepEqual(Array.from(items, (i) => i.alias), ["", "", "Alpha Alias", ""]);
  assert.equal(dialog.getItemText(items[2]), "Drawings/Alpha.excalidraw.md|Alpha Alias");
});

test("empty query shows one recency-ordered row per drawing; alias search finds and dedupes the file", () => {
  const { app, plugin, beta, alpha } = fixture();
  const dialog = new OpenFileDialog(app, plugin);
  const empty = dialog.getSuggestions("");
  assert.deepEqual(Array.from(empty, (m) => m.item.file.path), [beta.path, alpha.path, "Gamma.excalidraw"]);
  assert.equal(JSON.stringify(Array.from(empty, (m) => m.match)), JSON.stringify([{ score: 0, matches: [] }, { score: 0, matches: [] }, { score: 0, matches: [] }]));
  assert.deepEqual(Array.from(dialog.getSuggestions("alias"), (m) => m.item.file.path), [alpha.path]);
  assert.deepEqual(Array.from(dialog.getSuggestions("alpha"), (m) => m.item.file.path), [alpha.path]);
  assert.deepEqual(Array.from(dialog.getSuggestions("gamma"), (m) => m.item.file.path), ["Gamma.excalidraw"]);
});

test("pane target follows quick-switcher modifiers", () => {
  assert.equal(resolveQuickOpenPaneTarget({ modKey: false, altKey: false }, "active-pane", true), "active-pane");
  assert.equal(resolveQuickOpenPaneTarget({ modKey: false, altKey: true }, "new-pane", true), "new-pane");
  assert.equal(resolveQuickOpenPaneTarget({ modKey: true, altKey: false }, "active-pane", true), "new-tab");
  assert.equal(resolveQuickOpenPaneTarget({ modKey: true, altKey: true }, "active-pane", true), "popout-window");
  assert.equal(resolveQuickOpenPaneTarget({ modKey: true, altKey: true }, "active-pane", false), "new-tab");
});

test("choosing an item opens the drawing at the resolved target and embeds on the transclusion action", () => {
  const { app, plugin, calls, beta } = fixture();
  const dialog = new OpenFileDialog(app, plugin);
  const row = { file: beta, path: beta.path, alias: "" };
  dialog.start(openDialogAction.openFile, false);
  dialog.onChooseItem(row, {});
  dialog.onChooseItem(row, { modKey: true, altKey: false });
  dialog.onChooseItem(row, { modKey: true, altKey: true });
  dialog.start(openDialogAction.openFile, true);
  dialog.onChooseItem(row, {});
  dialog.onChooseItem(row);
  assert.deepEqual(calls.opened, [
    [beta, "active-pane", true],
    [beta, "new-tab", true],
    [beta, "popout-window", true],
    [beta, "new-pane", true],
    [beta, "new-pane", true],
  ]);
  dialog.start(openDialogAction.insertLinkToDrawing, false);
  dialog.onChooseItem(row, { modKey: true, altKey: true });
  assert.deepEqual(calls.embedded, [[beta]]);
});

test("ordering helper is recency, then path, then alias, without mutating its input", () => {
  const row = (path, alias = "") => ({ file: { path }, path, alias });
  const input = [row("b.md"), row("a.md", "zeta"), row("a.md"), row("c.md")];
  const ordered = orderQuickOpenItems(input, ["c.md"]);
  assert.deepEqual(Array.from(ordered, (i) => `${i.path}|${i.alias}`), ["c.md|", "a.md|", "a.md|zeta", "b.md|"]);
  assert.deepEqual(Array.from(input, (i) => i.path), ["b.md", "a.md", "a.md", "c.md"]);
});

test("open instructions advertise the modifier shortcuts and rendering delegates to the link-suggestion renderer", () => {
  const { app, plugin } = fixture();
  const dialog = new OpenFileDialog(app, plugin);
  dialog.start(openDialogAction.openFile, false);
  assert.deepEqual(Array.from(dialog.instructions, (i) => i.purpose), ["", "LINK_CLICK_NEW_TAB", "LINK_CLICK_POPOUT"]);
  const result = { item: { file: { path: "x" }, path: "x", alias: "" }, match: { score: 1, matches: [] } };
  dialog.renderSuggestion(result, {});
  assert.equal(renderCalls.length, 1);
  assert.equal(renderCalls[0][0], plugin);
  assert.equal(renderCalls[0][1], result);
});
