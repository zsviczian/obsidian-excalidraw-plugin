/** Real Obsidian picker callbacks and listener lifetimes in the coordinator-owned vault. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";

export const insertionPickerCaseIds = [
  "native:insertion-picker:main",
  "native:insertion-picker:popout",
  "native:insertion-picker:embeddable-migration",
  "native:insertion-picker:manager-readiness",
  "native:insertion-picker:explorer-tags",
];

export async function runInsertionPickers({ cli, drawingPath }) {
  assert.ok(drawingPath.startsWith("__excalidraw_cli_smoke_"));
  const prefix = drawingPath.replace(/\.(excalidraw\.md|excalidraw|md)$/, "") + "_pickers";
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const result = await runInAppTask({
    cli, execute: exercisePickers, args: [prefix, template], timeoutMs: 180_000, cleanupMs: 60_000,
  });
  return { id: "insertion-pickers", status: "passed", ...result };
}

async function exercisePickers(c, prefix, template) {
  const p = app.plugins.plugins["obsidian-excalidraw-plugin"], workspace = app.workspace;
  const previous = workspace.activeLeaf, main = workspace.containerEl.ownerDocument;
  const check = (condition, label) => { if (!condition) throw Error(label); };
  const waitTask = () => new Promise(resolve => window.setTimeout(resolve, 0));
  const key = (doc, value) => doc.dispatchEvent(new doc.defaultView.KeyboardEvent("keydown", {
    key: value, code: value, bubbles: true, cancelable: true,
  }));
  // A stale document capture listener can swallow Escape for every later
  // editor even if the destination embed itself responds correctly.
  const checkEscape = (doc, label) => {
    const target = doc.body.createEl("button");
    const event = new doc.defaultView.KeyboardEvent("keydown", {
      key: "Escape", code: "Escape", bubbles: true, cancelable: true,
    });
    let received = false, stopped;
    const stop = event.stopPropagation;
    event.stopPropagation = function () {
      stopped = new Error().stack;
      stop.call(this);
    };
    const observe = e => { if (e === event) received = true; };
    try {
      target.addEventListener("keydown", observe, true);
      target.dispatchEvent(event);
      check(received, label + " intercepted Escape before target " + (stopped || ""));
    } finally {
      target.removeEventListener("keydown", observe, true);
      target.remove();
    }
  };
  const owned = new Set();
  check(prefix.startsWith("__excalidraw_cli_smoke_") && !app.vault.getFolderByPath(prefix), "Unexpected picker folder");
  const folder = await app.vault.createFolder(prefix);
  const oldMode = p.settings.markdownNodeOneClickEditing;
  let popout;
  c.defer(async () => {
    p.settings.markdownNodeOneClickEditing = oldMode;
    for (const leaf of [...owned].reverse()) {
      if (!leaf.view?.containerEl?.isConnected) continue;
      const view = leaf.view;
      if (view.excalidrawAPI && view.isDirty()) {
        check((await view.saveWithOutcome()).status === "persisted", "Picker cleanup save failed");
      }
      if (view.containerEl.ownerDocument === main) await leaf.setViewState({ type: "empty", state: {} });
      leaf.detach();
    }
    if (popout && !popout.closed) popout.close();
    if (popout) await c.waitForCleanup(() => popout.closed, "picker popout teardown");
    if (previous?.view?.containerEl?.isConnected) workspace.setActiveLeaf(previous, { focus: true });
    check(app.vault.getFolderByPath(prefix) === folder, "Picker cleanup ownership changed");
    await app.vault.delete(folder, true);
  });
  const drawing = await app.vault.create(prefix + "/Picker.excalidraw.md", template);
  const note = await app.vault.create(prefix + "/Note.md", "Owned interactive note\n");
  await c.waitFor(() => p.isExcalidrawFile(drawing), "picker drawing metadata");
  const failures = [];
  // Preserve all independent pre-fix failures when running against a control.
  const independent = async (id, features, run) => {
    try { await c.case(id, features, run); }
    catch (error) { c.checkpoint(); failures.push(id + ": " + error.message); }
  };

  await independent("native:insertion-picker:manager-readiness", ["P01"], async () => {
    // Use fresh manager instances with a controllable wait. Never patch the live
    // plugin or wait on a real unload while an in-app task owns the editor.
    const registrations = [];
    const tracked = target => ({ on(name, callback) {
      const ref = target.on(name, callback);
      registrations.push(() => target.offref(ref));
      return ref;
    } });
    let ready;
    const pending = new Promise(resolve => { ready = resolve; });
    const owner = {
      awaitInit: () => pending,
      registerEvent() {},
      app: {
        workspace: { ...tracked(workspace), containerEl: workspace.containerEl },
        vault: { ...tracked(app.vault), getFileByPath: path => app.vault.getFileByPath(path) },
        metadataCache: {
          ...tracked(app.metadataCache), getCachedFiles: () => app.metadataCache.getCachedFiles(),
          getCache: path => app.metadataCache.getCache(path),
        },
      },
    };
    const events = new p.eventManager.constructor(owner), files = new p.fileManager.constructor(owner);
    const replacement = new p.fileManager.constructor(p);
    try {
      const waiting = [events.registerEvents(), files.initialize()];
      events.destroy();
      files.destroy();
      ready();
      await Promise.all(waiting);
      const late = [registrations.length, files.getExcalidrawFiles().size];
      events.destroy();
      for (const remove of registrations.splice(0)) remove();
      await replacement.initialize();
      check(replacement.getExcalidrawFiles().has(drawing), "Replacement missed the drawing");
      check(late.every(count => count === 0), "Retired subscriptions / cached files " + late.join("/"));
      return { assertions: ["delayed readiness left retired managers empty", "replacement indexed the real drawing"] };
    } finally {
      events.destroy();
      files.destroy();
      replacement.destroy();
      for (const remove of registrations) remove();
    }
  });

  await independent("native:insertion-picker:explorer-tags", ["P01"], async () => {
    const nav = main.body.createDiv({ cls: "nav-files-container" });
    nav.hide();
    const observer = new p.observerManager.constructor({
      app, settings: { experimentalFileTag: "Picker test" },
      isExcalidrawFile: file => file === drawing,
    });
    let firstObserver;
    try {
      const row = () => nav.createDiv({ cls: "nav-file-title", attr: { "data-path": drawing.path } });
      const tags = node => node.querySelectorAll(".excalidraw-filetype-tag").length;
      const first = row();
      observer.experimentalFileTypeDisplayToggle(true);
      firstObserver = observer.fileExplorerObserver;
      observer.experimentalFileTypeDisplayToggle(true);
      check(tags(first) === 1, "Duplicate or missing initial tag");
      const next = row();
      nav.setAttribute("aria-expanded", "true");
      await c.waitFor(() => tags(next) === 1, "expanded folder tag");
      observer.experimentalFileTypeDisplayToggle(false);
      const disabled = row();
      await waitTask();
      check(tags(disabled) === 0, "Disabled observer still tags files");
      observer.experimentalFileTypeDisplayToggle(true);
      check([first, next, disabled].every(el => tags(el) === 1), "Tags changed on re-enable");
      return { assertions: ["real MutationObserver tagged each owned row once", "disabled rows stayed untouched until re-enable"] };
    } finally {
      // The control build loses the first observer on repeated enable.
      firstObserver?.disconnect();
      observer.destroy();
      nav.remove();
    }
  });

  let anchor;
  workspace.iterateAllLeaves(item => {
    if (!anchor && item.getRoot() === workspace.rootSplit && item.view.containerEl.ownerDocument === main) anchor = item;
  });
  check(anchor, "Missing main anchor");
  workspace.setActiveLeaf(anchor, { focus: true });
  const leaf = workspace.getLeaf("tab");
  owned.add(leaf);
  const ready = async doc => {
    await c.waitFor(() => leaf.view.ownerDocument === doc && leaf.view.excalidrawAPI &&
      leaf.view.isLoaded && !leaf.view.semaphores.justLoaded && !leaf.view.excalidrawAPI.getAppState().isLoading &&
      !leaf.view.isClosingOrMigrating(), "live editor in destination");
    doc.defaultView.focus();
    workspace.setActiveLeaf(leaf, { focus: true });
    await waitTask();
  };
  p.settings.markdownNodeOneClickEditing = false;
  await leaf.openFile(drawing);
  await ready(main);
  const picker = p.commandManager.insertCommandDialog;
  const select = async (context, doc) => independent("native:insertion-picker:" + context, ["P01", "P03", "P08"], async () => {
    check(!doc.querySelector(".prompt") && !picker.inputEl.isConnected, "Another picker is open");
    try {
      for (const gesture of ["keyboard", "click"]) {
        const choices = [];
        picker.start(value => choices.push(["old", value]));
        picker.close();
        picker.start(value => choices.push(["current", value]));
        // Let the first close's stale timer run before selecting.
        await waitTask();
        const selected = () => picker.inputEl.closest(".prompt")?.querySelector(".suggestion-item.is-selected");
        await c.waitFor(() => picker.inputEl.ownerDocument === doc && selected(), "reopened " + context + " command picker");
        const row = selected(), command = picker.chooser.values[picker.chooser.selectedItem].item;
        check(row.textContent.includes(command.name), "Selected command differs from visible row");
        if (gesture === "keyboard") key(doc, "Enter");
        else row.click();
        await c.waitFor(() => !picker.inputEl.isConnected, "picker selection");
        await waitTask();
        check(choices.length === 1 && choices[0][0] === "current" &&
          choices[0][1].endsWith("[" + command.name + "](cmd://" + command.id + ")"), gesture + " chose wrong callback or command");
      }
      return { assertions: ["Enter and click each selected the visible command once", "only the latest picker callback ran"] };
    } finally {
      if (picker.inputEl.isConnected) picker.close();
    }
  });
  await select("main", main);

  await c.case("native:insertion-picker:embeddable-migration", ["P03", "P08"], async () => {
    const ea = p.ea.getAPI(leaf.view);
    let id;
    try {
      id = ea.addEmbeddable(0, 0, 500, 300, undefined, note);
      await ea.addElementsToView(false, true, true);
    } finally { ea.destroy(); }
    const edit = async (doc, oldDoc) => {
      const view = leaf.view, api = view.excalidrawAPI;
      const element = api.getSceneElements().find(item => item.id === id);
      check(element, "Owned embeddable lost on migration");
      api.zoomToFit([element], 1, 0.1);
      const root = () => doc.getElementById("embed-" + id);
      await c.waitFor(() => root()?.querySelector(".markdown-preview-view"), "editable Markdown preview");
      api.updateScene({
        appState: { selectedElementIds: { [id]: true }, activeEmbeddable: { element, state: "active" } },
        captureUpdate: "NEVER", forceFlushSync: true,
      });
      const active = () => api.getAppState().activeEmbeddable?.element?.id === id;
      const editing = () => root()?.hasClass("is-editing") || root()?.querySelector(".markdown-source-view")?.isShown();
      await c.waitFor(active, "active Markdown embed");
      await waitTask();
      if (oldDoc) {
        check(!oldDoc.defaultView.closed, "Source window did not survive migration");
        key(oldDoc, "Enter");
        checkEscape(oldDoc, "retired embed in surviving document");
        await waitTask();
        check(active() && !editing(), "Retired document keys reached the current embed");
      }
      key(doc, "Enter");
      await c.waitFor(editing, "Enter edits the active Markdown embed");
      key(doc, "Escape");
      await c.waitFor(() => !active() && !editing(), "Escape deactivates Markdown embed");
      if (view.isDirty()) check((await view.saveWithOutcome()).status === "persisted", "Embeddable did not save");
      await c.waitFor(() => !view.isDirty() && !view.isSaveInProgress(), "embeddable edits settled");
    };
    checkEscape(main, "original main document");
    await edit(main);
    const first = leaf.view;
    workspace.moveLeafToPopout(leaf);
    await c.waitFor(() => leaf.view !== first && leaf.view.containerEl.ownerDocument !== main &&
      leaf.view.excalidrawAPI, "migrated picker editor");
    const doc = leaf.view.ownerDocument;
    popout = doc.defaultView;
    await ready(doc);
    await select("popout", doc);
    await edit(doc, main);
    // Keep an empty sibling alive so old document events can be checked after migration.
    const sibling = workspace.createLeafInParent(leaf.parent, -1);
    owned.add(sibling);
    const destination = anchor.parent, second = leaf.view;
    check(sibling.view.containerEl.ownerDocument === doc && destination.containerEl.isConnected,
      "Cannot keep both picker windows alive");
    leaf.parent.removeChild(leaf);
    leaf.setDimension(null);
    destination.insertChild(-1, leaf);
    destination.selectTabIndex(destination.children.indexOf(leaf));
    workspace.requestResize();
    await c.waitFor(() => leaf.view !== second && leaf.view.ownerDocument === main, "main editor replacement");
    await ready(main);
    await edit(main, doc);
    check(!first.excalidrawAPI && !second.excalidrawAPI, "Retired editor API survived");
    return { assertions: ["Enter edits and Escape deactivates Markdown before and after each migration",
      "Escape still reaches controls in both retired editors' documents",
      "keys in the surviving source document never changed the destination embed", "retired editor APIs unmounted"] };
  });
  if (failures.length) throw Error(failures.join(" | "));
  return { tests: c.tests };
}
