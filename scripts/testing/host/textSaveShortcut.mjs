/** Native #2941 regression: actual text editing, trusted shortcuts and physical persistence. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";

export const textSaveShortcutCaseIds = ["main", "popout"].map(context => "native:workflow-text-save-2941:" + context);

export async function runTextSaveShortcutScenario({ cli, drawingPath }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const tests = [], consoleErrors = [], windowErrors = [], browserIdle = [];
  for (const id of ["main", "popout"]) {
    const execute = new Function(`return async function(c,path,context,template,modifier){
      const env=await (${behaviorEnvironment.toString()})(c,path,context,template,${completeConsoleErrors.toString()},${settleBrowserDiagnostics.toString()});
      await (${exerciseTextSave.toString()})(c,env,modifier);
      return {tests:c.tests,consoleErrors:c.externalConsoleErrors||[],windowErrors:env.windowErrors,browserIdle:env.browserIdle};
    }`)();
    const result = await runInAppTask({ cli, execute,
      args: [drawingPath, { id, input: "mouse" }, template, process.platform === "darwin" ? 4 : 2],
      timeoutMs: 180000, cleanupMs: 60000, onRequest: behaviorInputDriver(cli),
    }).catch(error => { error.evidence = [...tests, ...(error.evidence || [])]; throw error; });
    tests.push(...result.tests); consoleErrors.push(...result.consoleErrors); windowErrors.push(...result.windowErrors); browserIdle.push(...result.browserIdle);
  }
  assert.equal(consoleErrors.length, 0, "Text save emitted console errors");
  assert.equal(splitWindowErrors(windowErrors).unexpected.length, 0, "Text save emitted window errors");
  assert.ok(browserIdle.every(result => result.status === "passed"), "Text save did not settle");
  return { id: "workflow-text-save-2941", status: "passed", tests, consoleErrors, windowErrors, browserIdle };
}

async function exerciseTextSave(c, env, modifier) {
  const { p, doc, win, check, openDrawing, saveReopen, key, input, geometry } = env;
  const autosave = p.autosaveEnabled;
  c.defer(() => { p.autosaveEnabled = autosave; });
  const exports = [], restorers = [];
  // Exercise the real standalone route without allowing the negative control to
  // open an OS dialog or create a file outside this test's owned vault.
  for (const owner of new Set([win, app.workspace.containerEl.ownerDocument.defaultView])) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, "showSaveFilePicker");
    Object.defineProperty(owner, "showSaveFilePicker", { configurable: true, value: async () => {
      exports.push("picker");
      return { name: "negative-control.excalidraw", kind: "file", createWritable: async () => ({ write: async () => { exports.push("write"); }, close: async () => { exports.push("closed"); } }) };
    } });
    restorers.push(() => descriptor ? Object.defineProperty(owner, "showSaveFilePicker", descriptor) : delete owner.showSaveFilePicker);
    const prototype = owner.HTMLAnchorElement.prototype, click = prototype.click;
    prototype.click = function () {
      if (this.download.endsWith(".excalidraw") && this.href.startsWith("blob:")) { exports.push("download"); return; }
      return click.call(this);
    };
    restorers.push(() => { prototype.click = click; });
  }
  c.defer(() => { for (const restore of restorers.reverse()) restore(); });
  await c.case("native:workflow-text-save-2941:" + geometry().requested.id, ["P02", "P03"], async () => {
    const variants = [];
    for (const mode of ["raw", "parsed"]) for (const bound of [false, true]) for (const autosaveEnabled of [false, true]) {
      p.autosaveEnabled = autosaveEnabled;
      let view = await openDrawing("text-save-" + mode + "-" + bound + "-" + autosaveEnabled);
      await view.changeTextMode(mode);
      const api = view.excalidrawAPI;
      api.updateScene({ elements: [], appState: { viewModeEnabled: false }, captureUpdate: "NEVER" });
      const ea = p.ea.getAPI(view);
      try {
        ea.addText(0, 0, "Before", bound ? { box: "box" } : undefined);
        await ea.addElementsToView(true, false, true);
      } finally { ea.destroy(); }
      await view.forceSave(true, true);
      const text = api.getSceneElements().find(element => element.type === "text");
      check(text && Boolean(text.containerId) === bound, "Text save fixture binding differs");
      api.history.clear();
      const enter = async () => {
        api.selectElements([api.getSceneElements().find(element => element.id === text.id)]);
        view.containerEl.querySelector(".excalidraw").focus();
        await c.waitFor(() => api.getAppState().selectedElementIds[text.id], "text-save selection");
        await key("Enter", "Enter", 13);
        await c.waitFor(() => doc.activeElement?.matches("textarea.excalidraw-wysiwyg"), "trusted text editor opens");
      };
      await enter();
      await key("a", "KeyA", 65, modifier);
      const source = "After [[Target|label]] " + mode + " " + bound;
      await input("Input.insertText", { text: source });
      await c.waitFor(() => doc.activeElement?.value === source, "pending text source");
      const beforeExports = exports.length;
      const saveFeedback = { requests: [], completed: 0, writes: 0, notices: [] };
      const seenNotices = new Set();
      const monitoredView = view;
      const monitoredFile = view.file;
      const forceSave = view.forceSave;
      monitoredView.forceSave = async function (...args) {
        saveFeedback.requests.push(args);
        try { return await forceSave.apply(this, args); }
        finally { saveFeedback.completed++; }
      };
      const adapter = app.vault.adapter;
      const write = adapter.write;
      adapter.write = async function (path, ...args) {
        const result = await write.call(this, path, ...args);
        if (path === monitoredFile.path) saveFeedback.writes++;
        return result;
      };
      const observers = [...new Set([doc, app.workspace.containerEl.ownerDocument])].map(owner => {
        const observer = new owner.defaultView.MutationObserver(records => {
          for (const record of records) for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            const notices = node.matches(".notice") ? [node] : [...node.querySelectorAll(".notice")];
            for (const notice of notices) if (!seenNotices.has(notice)) {
              seenNotices.add(notice);
              saveFeedback.notices.push(notice.textContent);
            }
          }
        });
        observer.observe(owner.body, { childList: true, subtree: true });
        return observer;
      });
      let monitoring = true;
      const stopMonitoringSave = () => {
        if (!monitoring) return;
        monitoring = false;
        adapter.write = write;
        delete monitoredView.forceSave;
        for (const observer of observers) observer.disconnect();
      };
      c.defer(stopMonitoringSave);
      await key("s", "KeyS", 83, modifier);
      await c.waitFor(() => !view.containerEl.querySelector("textarea.excalidraw-wysiwyg"), "save submits text editor");
      // Wait for a physical file read, not merely a clean flag or autosave.
      await c.waitFor(async () => {
        c.observations = { ...c.observations, textSave: { mode, bound, autosaveEnabled, exports: [...exports], dirty: view.isDirty(), saveFeedback } };
        if (exports.length !== beforeExports) throw Error("Ctrl/Cmd+S invoked standalone Excalidraw save: " + exports.join(","));
        const saved = (await p.ea.getSceneFromFile(view.file)).elements.find(element => element.id === text.id);
        return saved?.rawText === source && !view.isSaveInProgress() && !view.isDirty() &&
          saveFeedback.completed === saveFeedback.requests.length;
      }, "shortcut forces pending source to the current drawing and releases save ownership");
      await c.waitFor(() => saveFeedback.notices.some(text => text.includes("Save successful")), "successful save notice");
      stopMonitoringSave();
      check(saveFeedback.requests.length === 1 && saveFeedback.writes === 1 &&
        saveFeedback.notices.filter(text => text.includes("Save successful")).length === 1 &&
        !saveFeedback.notices.some(text => text.includes("Force Save aborted")),
      "One text shortcut must request, write and acknowledge exactly one save: " + JSON.stringify(saveFeedback));
      check(api.getSceneElements().find(element => element.id === text.id).rawText === source, "text source differs after save");
      view.containerEl.querySelector(".excalidraw").focus();
      await key("z", "KeyZ", 90, modifier);
      await c.waitFor(() => {
        const current = api.getSceneElements().find(element => element.id === text.id);
        c.observations.history = { current: current && { text: current.text, rawText: current.rawText, originalText: current.originalText }, exports: [...exports], editing: api.getAppState().editingTextElement?.id, active: doc.activeElement?.outerHTML.slice(0, 500), undoDisabled: view.containerEl.querySelector('[data-testid="button-undo"]')?.disabled, redoDisabled: view.containerEl.querySelector('[data-testid="button-redo"]')?.disabled };
        return current?.rawText === "Before";
      }, "text save preserves undo");
      await key("z", "KeyZ", 90, modifier | 8);
      await c.waitFor(() => api.getSceneElements().find(element => element.id === text.id)?.rawText === source, "text save preserves redo");
      // Test this separate editor session after the Ctrl+S history assertion;
      // entering it can create its own selection/history checkpoint.
      if (mode === "raw" && !bound && !autosaveEnabled) {
        await enter();
        const beforeShift = exports.length;
        await key("s", "KeyS", 83, modifier | 8);
        check(exports.length === beforeShift && doc.activeElement?.matches("textarea.excalidraw-wysiwyg"), "Shift+S must leave text editing intact without standalone Save As");
        await key("Escape", "Escape", 27);
      }
      await key("s", "KeyS", 83, modifier);
      await c.waitFor(async () => !view.isDirty() && !view.isSaveInProgress() &&
        (await p.ea.getSceneFromFile(view.file)).elements.find(element => element.id === text.id)?.rawText === source, "canvas save persists redo");
      view = await saveReopen(view);
      const restored = view.excalidrawAPI.getSceneElements().find(element => element.id === text.id);
      check(restored?.rawText === source && Boolean(restored.containerId) === bound, "saved text/binding lost on reopen");
      variants.push({ mode, bound, autosaveEnabled, saveFeedback, undoRedo: true, reopened: true });
    }
    return { assertions: ["trusted Ctrl/Cmd+S submits pending raw/parsed and bound/plain text", "one forced request, physical write and success notice with autosave on or off", "no standalone dialog or download", "Shift+S is blocked without ending text editing", "undo/redo and canvas save", "source and binding survive reopen"], variants };
  });
}
