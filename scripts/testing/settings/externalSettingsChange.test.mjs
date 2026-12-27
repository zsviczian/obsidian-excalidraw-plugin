/** Execute the actual host callback with deterministic settings-load timing. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../../../src/core/main.ts", import.meta.url), "utf8");
const tree = ts.createSourceFile("main.ts", source, ts.ScriptTarget.Latest, true);
const pluginClass = tree.statements.find(node => ts.isClassDeclaration(node) && node.name.text === "ExcalidrawPlugin");
const callback = pluginClass.members.find(node => ts.isMethodDeclaration(node) && node.name.getText(tree) === "onExternalSettingsChange");
const compiled = ts.transpileModule("export class Subject {" + callback.getText(tree) + "}", {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function fixture() {
  const calls = [], exports = {};
  vm.runInNewContext(compiled, { exports, getExcalidrawViews(app, all) {
    assert.equal(all, true);
    return app.views;
  } });
  const load = Promise.withResolvers();
  const plugin = Object.assign(new exports.Subject(), {
    app: { views: [1, 2].map(n => ({ updateContextMenuDefault: () => calls.push("menu" + n) })) },
    settings: { disableContextMenu: false, showDrawingEmbedToolbar: false },
    settingsManager: { loadSettings() { calls.push("load"); return load.promise; } },
    drawingEmbedToolbar: { setVisible: visible => calls.push("toolbar " + visible) },
    isReady: true,
    fontManager: {
      updateLocalFontMigration: () => calls.push("migrate"),
      reconcileManagedLocalFonts: () => calls.push("reconcile"),
      notifyFontAvailability: () => calls.push("notify"),
    },
    stencilLibraryManager: { invalidate: () => calls.push("invalidate") },
    drawingCreationUI: { refresh: () => calls.push("refresh") },
  });
  return { plugin, calls, load };
}

test("a host notification after unload skips the retired settings owner", async () => {
  const { plugin, calls, load } = fixture();
  plugin.settings = null;
  load.resolve(false);
  await plugin.onExternalSettingsChange();
  assert.deepEqual(calls, []);
  assert.equal(plugin.settings, null);
});

test("unload between a successful load and the awaiting callback skips UI and cache work", async () => {
  const { plugin, calls, load } = fixture();
  const pending = plugin.onExternalSettingsChange();
  assert.deepEqual(calls, ["load"]);
  load.resolve(true);
  plugin.settings = null;
  await pending;
  assert.deepEqual(calls, ["load"]);
});

for (const changed of [true, false]) {
  test("a live reload preserves refresh order when the context menu " + (changed ? "changes" : "stays unchanged"), async () => {
    const { plugin, calls, load } = fixture();
    const pending = plugin.onExternalSettingsChange();
    assert.deepEqual(calls, ["load"]);
    plugin.settings = { disableContextMenu: changed, showDrawingEmbedToolbar: true };
    load.resolve(true);
    await pending;
    assert.deepEqual(calls, [
      "load", "toolbar true", ...(changed ? ["menu1", "menu2"] : []),
      "migrate", "reconcile", "notify", "invalidate", "refresh",
    ]);
  });
}

test("a rejected settings payload leaves active views and caches alone", async () => {
  const { plugin, calls, load } = fixture();
  load.resolve(false);
  await plugin.onExternalSettingsChange();
  assert.deepEqual(calls, ["load"]);
});
