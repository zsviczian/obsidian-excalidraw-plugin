/** Run file and inline pickers with controlled vault metadata and fuzzy match ranges. */
import assert from "node:assert/strict";
import test, { after } from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

class SuggestionModal {
  constructor(app, input, items) { this.app = app; this.inputEl = input; this.items = items; }
  setPlaceholder() {}
}

class Row {
  children = [];
  classes = new Set();
  constructor(cls) { if (cls) this.addClass(cls); }
  addClass(cls) { this.classes.add(cls); }
  createDiv(cls) { return this.appendChild(new Row(cls)); }
  createSpan(cls) { return this.appendChild(new Row(cls)); }
  appendChild(child) { this.children.push(child); return child; }
  appendText(text) { this.children.push(text); }
  setText(text) { this.children = [text]; }
  get text() { return this.children.map(child => child.text ?? child).join(""); }
  find(cls) {
    if (this.classes.has(cls)) return this;
    return this.children.map(child => child.find?.(cls)).find(Boolean);
  }
}

const graph = sourceHarness({
  obsidian: {
    TFile: class {},
    prepareFuzzySearch: query => text => {
      const start = text.indexOf(query);
      return start < 0 ? null : { score: start === 0 ? 2 : 1, matches: [[start, start + query.length]] };
    },
    setIcon: (element, icon) => { element.icon = icon; },
  },
  "./SuggestionModal": { SuggestionModal },
  "src/constants/constants": {
    ICON_NAME: "drawing", REG_LINKINDEX_INVALIDCHARS: /#/g, nanoid: () => "id",
    IMAGE_TYPES: ["png"], VIDEO_TYPES: ["mp4"], AUDIO_TYPES: ["mp3"], CODE_TYPES: ["ts"],
  },
  "src/core": { getEA() {} },
  "src/lang/helpers": { t: value => value },
  "src/utils/styleUtils": { setStyle() {} },
});
const { FileSuggestionModal } = await graph.importModule("src/shared/Suggesters/FileSuggestionModal.ts");
const { InlineLinkSuggester } = await graph.importModule("src/shared/Suggesters/InlineLinkSuggester.ts");
const { getLinkSuggestionsFiltered, getSortedLinkMatches } = await graph.importModule("src/shared/Suggesters/LinkSuggesterUtils.ts");
const oldCreateSpan = globalThis.createSpan;
globalThis.createSpan = cls => new Row(cls);
after(() => {
  graph.close();
  if (oldCreateSpan) globalThis.createSpan = oldCreateSpan;
  else delete globalThis.createSpan;
});

const plugin = { isExcalidrawFile: file => file.name.endsWith(".excalidraw.md") };
const inline = new InlineLinkSuggester(
  { metadataCache: { fileToLinktext: file => file.path } }, plugin,
  { addEventListener() {} }, () => "Source.md", { getBoundingClientRect: () => ({width: 200}) },
);

function picker(values) {
  const items = values.map((aliases, i) => ({
    path: `Notes/File-${i}.md`, name: `File-${i}.md`, extension: "md", aliases, stat: {mtime: 0},
  }));
  const app = { metadataCache: { getFileCache: file => ({ frontmatter: { aliases: file.aliases } }) } };
  const input = { inputEl: { clientWidth: 200, addEventListener() {} } };
  return { items, modal: new FileSuggestionModal(app, input, items, plugin) };
}

test("unsupported alias metadata cannot hide mixed vault files or mutate YAML values", () => {
  const values = [undefined, null, {}, { "[object Object]": null }, 1, true, [null, {}, false, 7, ""]];
  const before = structuredClone(values);
  const { items, modal } = picker(values);
  assert.equal(modal.getItems().length, items.length);
  assert.deepEqual(Array.from(modal.getItems(), item => item.path), items.map(item => item.path));
  assert.deepEqual(values, before);
});

test("string aliases remain whole and valid list members remain searchable after reopening", () => {
  for (let i = 0; i < 2; i++) {
    const { modal } = picker(["Whole alias", ["First", null, {}, "Second", ""]]);
    assert.deepEqual(Array.from(modal.getItems(), item => modal.getItemText(item)), [
      "Notes/File-0.md", "Notes/File-0.md|Whole alias", "Notes/File-1.md", "Notes/File-1.md|First", "Notes/File-1.md|Second",
    ]);
  }
});

function render(suggester, item, matches = []) {
  const row = new Row();
  suggester.renderSuggestion(item && { item, match: { matches } }, row);
  const title = row.find("suggestion-title");
  return {
    row, title, note: row.find("suggestion-note")?.text, aux: row.find("suggestion-aux"),
    highlights: title.children.filter(child => child.classes?.has("suggestion-highlight")).map(child => child.text),
  };
}

test("file matches sort by score, recent modification and name without ranking discarded candidates", t => {
  const now = Date.now();
  let discardedReads = 0;
  const files = [
    { path: "Notes/Key.md", file: {stat: {mtime: now}} },
    { path: "Key-old.md", file: {stat: {mtime: 1}} },
    { path: "Key-ghost" },
    { path: "Key-new.md", file: {stat: {mtime: now}} },
    { path: "Key-older.md", file: {stat: {mtime: now - 1000}} },
    { path: "Key-invalid#.md" },
    { path: "Unrelated.md", file: {get stat() { discardedReads++; return {mtime: now}; }} },
  ];
  const filtered = getLinkSuggestionsFiltered({metadataCache: {getLinkSuggestions: () => files}});
  const matches = getSortedLinkMatches("Key", filtered);
  assert.deepEqual(matches.map(({item}) => item.path),
    ["Key-new.md", "Key-older.md", "Key-ghost", "Key-old.md", "Notes/Key.md"]);
  t.diagnostic(`Unmatched file metadata reads: ${discardedReads}`);
  assert.equal(discardedReads, 0);
});

test("file and inline rows retain aliases and clip matches beginning in a hidden folder", () => {
  const { modal } = picker(["Alias"]);
  const item = modal.getItems()[1];
  const [alias] = getSortedLinkMatches("Ali", [item]);
  assert.deepEqual(alias.match.matches, [[item.path.length + 1, item.path.length + 4]]);
  for (const suggester of [modal, inline]) {
    const result = render(suggester, item, [...alias.match.matches, [2, 9]]);
    assert.equal(result.title.text, "File-0.md|Alias");
    assert.equal(result.note, item.path);
    assert.deepEqual(result.highlights, ["Fil", "Ali"]);
  }
});

test("inline matches preserve the link index path when a resolved file has an extension", () => {
  const item = {path: "Folder/Note", alias: "Alias", file: {path: "Folder/Note.md", name: "Note.md", extension: "md"}};
  assert.equal(inline.getItemText(item), "Folder/Note|Alias");
  const [alias] = getSortedLinkMatches("Ali", [item]);
  const result = render(inline, item, alias.match.matches);
  assert.equal(result.title.text, "Note|Alias");
  assert.equal(result.note, item.file.path);
  assert.deepEqual(result.highlights, ["Ali"]);
});

test("file rows keep live renamed paths, icons, extensions, ghost paths and empty states", () => {
  const { items, modal } = picker(["Alias"]);
  const renamed = modal.getItems()[1];
  Object.assign(items[0], {path: "Longer Folder/New.md", name: "New.md"});
  assert.equal(modal.getItemText(renamed), "Longer Folder/New.md|Alias");
  assert.equal(render(modal, renamed).title.text, "New.md|Alias");
  const ghost = render(inline, { path: "Ghost/File" }, [[0, 5]]);
  assert.equal(ghost.title.text, "Ghost/File");
  assert.deepEqual(ghost.highlights, ["Ghost"]);
  assert.equal(ghost.aux.icon, "ghost");
  for (const suggester of [modal, inline]) {
    assert.equal(render(suggester, null).title.text, suggester.emptyStateText);
    for (const [suffix, expected] of [
      ["md", "square-pen"], ["excalidraw.md", "drawing"], ["png", "image"], ["mp4", "monitor-play"],
      ["mp3", "file-audio"], ["ts", "file-code"], ["canvas", "layout-dashboard"], ["pdf", "book-open-text"], ["xyz", "xyz"],
    ]) {
      const path = "File." + suffix;
      const {aux} = render(suggester, {path, file: {name: path, path, extension: suffix.split(".").at(-1)}});
      assert.equal(aux.icon ?? aux.text, expected);
    }
  }
});

test("long file, heading, paragraph and frame titles emit text runs with intact highlights and flair", t => {
  const label = "A".repeat(100) + "🔎" + "B".repeat(100);
  const file = {path: "Doc.md", name: "Doc.md", extension: "md"};
  const counts = [];
  for (const [item, title, flair] of [
    [{file, path: file.path, alias: label}, "Doc.md|" + label],
    [{file, kind: "heading", heading: label, level: 2}, label, "H2"],
    [{file, kind: "paragraph", text: label, id: "p"}, "^p " + label, "^p"],
    [{file, kind: "frame", label, refKind: "frame", target: "f"}, label, "^frame=f"],
  ]) {
    const start = title.indexOf("🔎");
    const result = render(inline, item, [[start, start + 2]]);
    assert.equal(result.title.text, title);
    assert.deepEqual(result.highlights, ["🔎"]);
    assert.equal(result.note, file.path);
    assert.equal(result.row.find("suggestion-flair")?.text, flair);
    counts.push(result.title.children.length);
  }
  t.diagnostic(`Title fragment counts: ${counts.join(", ")}`);
  assert.deepEqual(counts, [3, 3, 3, 3]);
});
