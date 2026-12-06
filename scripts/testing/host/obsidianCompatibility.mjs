/** Native probes for Obsidian's property lifecycle, file menus and document ownership. */
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver, collectBehaviorCases } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";

export const obsidianCompatibilityCaseIds = [
  "native:obsidian-property-registration",
  "native:obsidian-more-options",
  "native:color-picker-owner-document",
];

export async function runObsidianCompatibilityScenario({ cli, drawingPath }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const results = [];
  for (const [id, exercise] of [["main", exerciseFileMenu], ["popout", exerciseColorPicker]]) {
    const execute = new Function(
      "return async function(c, path, context, template) {" +
      "const env = await (" + behaviorEnvironment.toString() + ")(c, path, context, template," +
      completeConsoleErrors.toString() + "," + settleBrowserDiagnostics.toString() + ");" +
      "(" + collectBehaviorCases.toString() + ")(c); c.diagnostics = env.diagnostics;" +
      "const owner = env.win.require('@electron/remote').getCurrentWindow(); owner.show(); owner.focus();" +
      "await (" + exercise.toString() + ")(c, env); " +
      "return { tests: c.tests, errors: c.externalConsoleErrors, windowErrors: env.windowErrors }; }",
    )();
    results.push(await runInAppTask({
      cli, execute, args: [drawingPath, { id, input: "mouse" }, template],
      onRequest: behaviorInputDriver(cli), cleanupMs: 60000,
    }));
  }
  results.push(await runInAppTask({
    cli, timeoutMs: 120000,
    execute: new Function("return async c => { (" + collectBehaviorCases.toString() + ")(c); return (" +
      exerciseProperties.toString() + ")(c); }")(),
  }));
  const tests = results.flatMap(result => result.tests);
  const errors = results.flatMap(result => [...(result.errors ?? []), ...splitWindowErrors(result.windowErrors ?? []).unexpected]);
  const failed = tests.filter(test => test.status !== "passed");
  if (failed.length || errors.length) {
    const error = Error("Obsidian compatibility: " + failed.map(test => test.testId).join(", "));
    error.evidence = tests;
    error.observations = { errors };
    throw error;
  }
  return { id: "obsidian-compatibility", status: "passed", tests };
}

async function exerciseProperties(c) {
  await c.case("native:obsidian-property-registration", ["P01", "P06"], async () => {
    const id = "obsidian-excalidraw-plugin", key = "loadPropertySuggestions";
    const future = "__excalidrawPropertyRegistrationTest";
    const manager = app.metadataTypeManager;
    const adapter = app.vault.adapter;
    const path = app.vault.configDir + "/types.json";
    const active = () => app.plugins.plugins[id];
    const check = (condition, message) => { if (!condition) throw Error(message); };
    const storedTypes = async () => await adapter.exists(path) ? await adapter.read(path) : null;
    const old = active();
    const original = old.settings[key];
    const bytes = await storedTypes();
    const current = "excalidraw-export-padding", deprecated = "excalidraw-export-svgpadding";
    const unassigned = "excalidraw-linkbutton-opacity";
    const modern = typeof old.registerPropertyType === "function";
    const prior = JSON.parse(bytes ?? "{}");
    const types = { ...prior.types, [current]: "text" };
    delete types[deprecated];
    delete types[unassigned];
    const fixture = JSON.stringify({ ...prior, types });
    const loadTypes = () => manager.loadData();
    const enable = async () => {
      await app.plugins.enablePlugin(id);
      await c.waitFor(() => active()?.isReady, "property test plugin restart");
    };
    const configure = async value => {
      active().settings[key] = value;
      active().settings[future] = { preserved: 0 };
      await active().saveSettings();
    };
    const assertSettings = async value => {
      const disk = await active().loadData();
      check(active().settings[key] === value && disk[key] === value &&
        active().settings[future]?.preserved === 0 && disk[future]?.preserved === 0, "Property preference or unknown setting lost on reload");
    };
    c.defer(async () => {
      if (!active()) await app.plugins.enablePlugin(id);
      await c.waitForCleanup(() => active()?.isReady, "restored property test plugin");
      active().settings[key] = original;
      delete active().settings[future];
      await active().saveSettings();
      await app.plugins.disablePlugin(id);
      if (bytes === null) {
        if (await adapter.exists(path)) await adapter.remove(path);
      } else await adapter.write(path, bytes);
      await loadTypes();
      await app.plugins.enablePlugin(id);
      await c.waitForCleanup(() => active()?.isReady, "restored property test settings");
    });
    await configure(false);
    await app.plugins.disablePlugin(id);
    await adapter.write(path, fixture);
    await loadTypes();
    await enable();
    await assertSettings(false);
    check(manager.getAssignedWidget(current) === "text" && !manager.getAssignedWidget(unassigned),
      "Disabled suggestions changed the fixture's assigned property types");
    await configure(true);
    await app.plugins.disablePlugin(id);
    await enable();
    await assertSettings(true);
    await c.waitFor(() => manager.getAssignedWidget(unassigned) === "number", "startup property suggestions");
    check(manager.getAssignedWidget(current) === "number" && !manager.getAssignedWidget(deprecated),
      "Active property types or deprecated field filtering changed");
    if (modern) check(await storedTypes() === fixture, "Registration changed user-assigned types.json");
    else await c.waitFor(async () => JSON.parse(await storedTypes()).types[current] === "number", "legacy assignment persisted");
    await configure(false);
    check(manager.getAssignedWidget(unassigned) === "number", "Property lifetime changed before restart");
    await app.plugins.disablePlugin(id);
    if (modern) check(manager.getAssignedWidget(current) === "text" && !manager.getAssignedWidget(unassigned),
      "Unloading did not release reservations or restore the user type");
    await enable();
    await assertSettings(false);
    if (modern) check(await storedTypes() === fixture && !manager.getAssignedWidget(unassigned),
      "Reload with suggestions disabled restored a reservation");
    return { modern, assertions: ["fresh and user-assigned types", "deprecated property excluded", "startup-only toggle and unknown setting persistence",
      modern ? "transient registration, no types.json writes, unload restores user type" : "legacy persistent assignment"] };
  });
  return { tests: c.tests };
}

async function exerciseFileMenu(c, env) {
  const { p, leaf, doc, click, key, openDrawing, create, ready, check } = env;
  await c.case("native:obsidian-more-options", ["P02", "P07"], async () => {
    const view = await openDrawing("File menu");
    const file = view.file;
    const other = await create("Menu control.md", "MENU CONTROL");
    const otherLeaf = app.workspace.getLeaf("split");
    env.owned.add(otherLeaf);
    await otherLeaf.openFile(other);
    app.workspace.setActiveLeaf(leaf, { focus: true });
    await c.waitFor(() => p.activeExcalidrawView === view, "active drawing before File menu");
    const menus = () => [...doc.querySelectorAll(".menu")].filter(el => el.getBoundingClientRect().width);
    const items = label => [...doc.querySelectorAll(".menu .menu-item")]
      .filter(el => el.querySelector(".menu-item-title")?.textContent.trim() === label);
    const more = () => leaf.view.containerEl.querySelector('.view-header [aria-label="More options"]');
    let activeMenu;
    const ref = app.workspace.on("file-menu", (menu, target, source) => {
      if (source !== "more-options" || target !== file) return;
      activeMenu = menu;
    });
    c.defer(() => { app.workspace.offref(ref); activeMenu?.hide(); });
    const open = async () => {
      await click(more);
      await c.waitFor(() => menus().length, "More options DOM menu");
      const submenu = items("File")[0];
      return submenu;
    };
    const exposeFile = async () => {
      const submenu = await open();
      if (submenu) await click(submenu);
      await c.waitFor(() => items("New drawing").length === 1, "New drawing in actual file menu");
      check(activeMenu, "View options did not emit the file-menu event for its file");
      return !!submenu;
    };
    const dirty = async label => {
      const ea = p.ea.getAPI(view);
      try {
        ea.addText(0, 0, label);
        await ea.addElementsToView(false, false);
      } finally { ea.destroy(); }
      await c.waitFor(() => view.isDirty(), "dirty drawing before menu opens");
    };
    const disk = label => app.vault.read(file).then(text => text.includes(label));
    const close = async () => {
      await key("Escape", "Escape", 27);
      await c.waitFor(() => !menus().length, "view options dismissed");
    };
    await dirty("menu-close-durable");
    const hasFileSubmenu = !!await open();
    await close();
    await c.waitFor(() => disk("menu-close-durable"), "dirty drawing persisted after parent menu closes");
    await dirty("file-action-durable");
    await exposeFile();
    const markdownAction = () => items("Open as Markdown")[0];
    await click(markdownAction);
    await c.waitFor(() => leaf.view.getViewType() === "markdown" && leaf.view.file === file, "menu switches the original drawing to Markdown");
    check(await disk("file-action-durable"), "Switch to Markdown lost the latest drawing edit");
    await exposeFile();
    await c.waitFor(() => leaf.view.currentMode.getFoldInfo()?.folds?.some(({ from, to }) =>
      leaf.view.editor.getLine(from) === "# Excalidraw Data" && to > from
    ), "drawing data folds without editor errors");
    await click(() => items("Open as Excalidraw Drawing")[0]);
    await ready(leaf);
    check(leaf.view.file === file && await app.vault.read(other) === "MENU CONTROL",
      "Menu navigation or save changed another leaf's file");
    return { renderer: "DOM", hasFileSubmenu, assertions: ["parent-only close saves dirty drawing", "File menu has one New drawing action",
      "opens Markdown with drawing data folded", "switches back in the original leaf and leaves the second file unchanged"] };
  });
}

async function exerciseColorPicker(c, env) {
  const { p, doc, win, check, openDrawing, click, key } = env;
  await c.case("native:color-picker-owner-document", ["P08"], async () => {
    const view = await openDrawing("Popout palette");
    const mainDoc = app.workspace.containerEl.ownerDocument;
    const mainLeaf = app.workspace.getLeavesOfType("markdown").find(leaf => leaf.view.containerEl.ownerDocument === mainDoc);
    const anchor = view.containerEl.querySelector(".view-header");
    const ea = p.ea.getAPI(view);
    const overlay = document => document.querySelector(".excalidraw-colorpicker-overlay");
    c.defer(() => {
      for (const document of [doc, mainDoc]) overlay(document)?.click();
      ea.destroy();
    });
    const choose = () => ea.showColorPicker(anchor, "elementStroke");
    // A caller can retain a popout button while focus moves to the main window.
    mainDoc.defaultView.require("@electron/remote").getCurrentWindow().focus();
    if (mainLeaf) app.workspace.setActiveLeaf(mainLeaf, { focus: true });
    await c.waitFor(() => activeDocument === mainDoc && mainDoc.hasFocus(), "main document is active");
    const cancelled = choose();
    check(overlay(doc) && !overlay(mainDoc), "Palette mounted in the focused document instead of the anchor document");
    win.require("@electron/remote").getCurrentWindow().focus();
    await key("Escape", "Escape", 27);
    check(await cancelled === null && !overlay(doc), "Escape did not settle and remove the popout palette");
    const selected = choose();
    const swatch = overlay(doc)?.querySelector("button");
    check(swatch, "Popout color swatches are missing");
    await click(swatch);
    check(await selected === swatch.ariaLabel && !overlay(doc), "Selecting a swatch did not close the palette with its color");
    return { assertions: ["palette follows popout anchor even when main window has focus", "Escape and selection settle and remove the popup"] };
  });
}
