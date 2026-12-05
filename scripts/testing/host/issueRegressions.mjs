/** Regression cases for Markdown embed preferences and reported native workflows. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseCLIJSON, runInAppTask } from "./inAppTask.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver, collectBehaviorCases } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { classifyCLIErrorText, settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";
import { waitForNativeReady } from "./hostReadiness.mjs";

export const issueRegressionCaseIds = [
  "native:embed-toolbar:main", "native:embed-toolbar-settings-reload",
  "native:embed-live-preview-double-click", "native:secondary-context-menu:main",
  "native:legacy-drawing-conversion:embedded",
  "native:latex-cross-drawing-paste", "native:latex-ink", "native:drawing-svg-autolink-escaping",
];
export const issueRegressionDeviceCaseIds = [
  "native:embed-toolbar:phone", "native:embed-toolbar:tablet",
  "native:secondary-context-menu:phone", "native:secondary-context-menu:tablet",
  "native:mobile-active-leaf-open-as-drawing", "native:mobile-active-leaf-restore:drawing",
  "native:mobile-active-leaf-restore:markdown", "native:mobile-active-leaf-reload:drawing",
  "native:mobile-active-leaf-reload:markdown",
];

export async function runIssueRegressionsScenario({
  cli, drawingPath, id = "main", viewportScale = 1, investigateTray = false,
}) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const fixture = id === "main" && process.env.EXCALIDRAW_LEGACY_REPORTER_FIXTURE
    ? resolve(process.env.EXCALIDRAW_LEGACY_REPORTER_FIXTURE) : null;
  const cases = id === "main"
    ? [exerciseEmbeds, exerciseContextMenu, ...(investigateTray ? [exerciseTray] : []), exerciseLatex, exerciseLatexInk, exerciseSVG, exerciseLegacy]
    : [exerciseEmbeds, exerciseContextMenu, ...(id === "phone" ? [exerciseMobileLeaf] : [])];
  const execute = new Function(
    "return async function(c, path, context, template, modifier, fixture) {" +
    "const env = await (" + behaviorEnvironment.toString() + ")(c, path, context, template," +
    completeConsoleErrors.toString() + "," + settleBrowserDiagnostics.toString() + ");" +
    "(" + collectBehaviorCases.toString() + ")(c); c.diagnostics = env.diagnostics;" +
    "const window = env.win.require('@electron/remote').getCurrentWindow();" +
    "if (window.isMinimized()) { window.restore(); c.defer(() => window.minimize()); }" +
    "window.show(); window.focus();" +
    cases.map(run => "await (" + run.toString() + ")(c, env, template, modifier, fixture);").join("") +
    "return { tests: c.tests, consoleErrors: c.externalConsoleErrors, windowErrors: env.windowErrors, browserIdle: env.browserIdle }; }",
  )();
  const result = await runInAppTask({
    cli, execute, args: [drawingPath, { id, input: id === "main" ? "mouse" : "touch" }, template, process.platform === "darwin" ? 4 : 2, fixture],
    timeoutMs: 300000, cleanupMs: 60000, onRequest: behaviorInputDriver(cli, viewportScale),
    onProgress: phase => { if (phase) process.stdout.write("Issue regressions: " + phase + "\n"); },
  });
  if (id === "main") {
    const reload = await runInAppTask({ cli, execute: exerciseToolbarSettingsReload, timeoutMs: 90000, cleanupMs: 60000 });
    result.tests.push(...reload.tests);
  }
  const errors = [...result.consoleErrors, ...splitWindowErrors(result.windowErrors).unexpected];
  const unsettled = result.browserIdle.filter(item => item.status !== "passed");
  const failures = result.tests.filter(test => test.status !== "passed");
  const failed = errors.length || failures.length || unsettled.length;
  if (id === "main" && failed) {
    const reasons = [
      ...failures.map(test => test.testId),
      ...unsettled.map(item => item.label + " cleanup did not settle"),
      ...(errors.length ? ["unexpected browser errors"] : []),
    ];
    const error = Error("Issue regressions failed: " + reasons.join(", "));
    error.evidence = result.tests;
    error.observations = { errors, unsettled };
    throw error;
  }
  return { id: "issue-regressions", status: failed ? "failed" : "passed", ...result };
}

/** Exercise startup restoration by reloading the owned mobile renderer. */
export async function runMobileWorkspaceReload({ cli, drawingPath }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const prefix = drawingPath.replace(/\.excalidraw\.md$/, "_reload");
  assert.match(prefix, /^__excalidraw_cli_smoke_devices_[a-f0-9-]+_reload$/);
  const evaluate = expression => parseCLIJSON(cli("eval", "code=JSON.stringify(" + expression + ")"));
  const baseline = evaluate("app.workspace.getLayout()");
  const tests = [];
  let created = false;
  try {
    await runInAppTask({
      cli, args: [prefix],
      execute: async (_c, root) => {
        if (!app.isMobile || app.vault.getFolderByPath(root)) throw Error("Mobile reload fixture ownership is not available");
        await app.vault.createFolder(root);
        return { created: true };
      },
    });
    created = true;
    await runInAppTask({
      cli, args: [prefix, template],
      execute: async (c, root, source) => {
        const first = await app.vault.create(root + "/First.md", "First tab anchor");
        const drawing = await app.vault.create(root + "/Drawing.excalidraw.md", source);
        const recent = await app.vault.create(root + "/Recent.md", "Previously active Markdown note");
        const plugin = app.plugins.plugins["obsidian-excalidraw-plugin"];
        await c.waitFor(() => plugin.isExcalidrawFile(drawing), "owned drawing metadata");
        return { files: [first.path, drawing.path, recent.path] };
      },
    });
    for (const [kind, name] of [["drawing", "Drawing.excalidraw.md"], ["markdown", "Recent.md"]]) {
      const testId = "native:mobile-active-leaf-reload:" + kind;
      try {
        const before = await runInAppTask({
          cli, args: [prefix, name, baseline],
          execute: async (c, root, name, baseline) => {
            const workspace = app.workspace, path = root + "/" + name;
            await workspace.changeLayout(baseline);
            const tabs = {};
            for (const name of ["First.md", "Drawing.excalidraw.md", "Recent.md"]) {
              const leaf = workspace.getLeaf("tab");
              await leaf.openFile(app.vault.getFileByPath(root + "/" + name));
              tabs[name] = leaf;
              workspace.setActiveLeaf(leaf, { focus: true });
            }
            const wanted = tabs[name], first = tabs["First.md"], drawing = tabs["Drawing.excalidraw.md"];
            if (wanted.parent !== first.parent || wanted.parent.children.indexOf(first) >= wanted.parent.children.indexOf(wanted))
              throw Error("Expected restoration target in a non-first tab");
            await c.waitFor(() => drawing.view.excalidrawAPI && !drawing.view.semaphores.justLoaded, "pre-reload drawing ready");
            workspace.setActiveLeaf(wanted, { focus: true });
            await workspace.requestSaveLayout().run();
            await c.waitFor(async () => {
              const saved = JSON.parse(await app.vault.adapter.read(app.vault.configDir + "/workspace-mobile.json"));
              return saved.active === wanted.id;
            }, "active leaf physically recorded in the mobile workspace file");
            return { leaf: wanted.id, path, timeOrigin: performance.timeOrigin };
          },
        });
        cli("dev:errors", "clear");
        // Using the supported emulation method again reloads the renderer and
        // reads the persisted workspace while retaining the mobile profile.
        evaluate("(()=>{ setTimeout(() => app.emulateMobile(true), 500); return true; })()");
        await new Promise(resolve => setTimeout(resolve, 750));
        const device = await waitForNativeReady(cli);
        assert.equal(device.mobile, true, "Renderer reload left Obsidian mobile mode");
        const result = await runInAppTask({
          cli, args: [prefix, before, kind],
          execute: async (c, root, before, kind) => {
            if (performance.timeOrigin === before.timeOrigin) throw Error("Obsidian did not reload its renderer");
            const workspace = app.workspace;
            let foundDrawing;
            await c.waitFor(() => {
              const leaves = [];
              workspace.iterateAllLeaves(leaf => {
                const state = leaf.getViewState();
                if (state.state?.file?.startsWith(root + "/")) {
                  leaves.push({ id: leaf.id, file: state.state.file, type: state.type });
                  if (state.state.file === root + "/Drawing.excalidraw.md") foundDrawing = leaf;
                }
              });
              c.observations = { active: workspace.activeLeaf?.getViewState(), restoredTestTabs: leaves };
              return leaves.length === 3 && foundDrawing && (kind === "markdown" ||
                foundDrawing.view.excalidrawAPI && !foundDrawing.view.semaphores.justLoaded);
            }, "saved test tabs reappear and the active drawing initializes");
            const active = workspace.activeLeaf;
            if (active?.id !== before.leaf || active.view.file?.path !== before.path) {
              throw Error("Obsidian restored " + active?.view.file?.path + " instead of " + before.path);
            }
            return { before: before.timeOrigin, after: performance.timeOrigin, activeLeaf: active.id, mobile: app.isMobile };
          },
        });
        const errors = classifyCLIErrorText(cli("dev:errors").trim()).unexpected;
        assert.deepEqual(errors, [], "Renderer reload emitted unexpected errors");
        tests.push({ testId, featureIds: ["P07"], status: "passed", actual: result,
          assertions: ["fresh Obsidian renderer in mobile mode", "saved non-first active tab restored",
            kind === "drawing" ? "active drawing initialization completed" : "inactive drawing tab restored alongside the Markdown note"] });
      } catch (error) {
        tests.push({ testId, featureIds: ["P07"], status: "failed", reason: error.message, actual: error.observations });
      }
    }
  } finally {
    await waitForNativeReady(cli);
    await runInAppTask({
      cli, args: [prefix, baseline, created],
      execute: async (_c, root, layout, created) => {
        await app.workspace.changeLayout(layout);
        const folder = app.vault.getFolderByPath(root);
        if (created && folder) await app.vault.delete(folder, true);
        await app.workspace.requestSaveLayout().run();
        return { restored: true };
      },
    });
  }
  return tests;
}

async function exerciseToolbarSettingsReload(c) {
  const id = "obsidian-excalidraw-plugin";
  const old = app.plugins.plugins[id];
  const original = old.settings.showDrawingEmbedToolbar;
  await c.case("native:embed-toolbar-settings-reload", ["P06"], async () => {
    const key = "__embedToolbarFutureSetting";
    const path = app.vault.configDir + "/plugins/" + id + "/data.json";
    c.defer(async () => {
      if (!app.plugins.plugins[id]) await app.plugins.enablePlugin(id);
      await c.waitForCleanup(() => app.plugins.plugins[id]?.isReady, "restored plugin readiness");
      const live = app.plugins.plugins[id];
      live.settings.showDrawingEmbedToolbar = original;
      live.drawingEmbedToolbar.setVisible(original);
      delete live.settings[key];
      await live.saveSettings();
    });
    old.settings.showDrawingEmbedToolbar = false;
    old.settings[key] = { preservedValue: 0 };
    await old.saveSettings();
    await app.plugins.disablePlugin(id);
    await app.plugins.enablePlugin(id);
    await c.waitFor(() => app.plugins.plugins[id]?.isReady, "plugin restarts with saved settings");
    const live = app.plugins.plugins[id], disk = JSON.parse(await app.vault.adapter.read(path));
    let visible;
    const unsubscribe = live.drawingEmbedToolbar.subscribe(value => { visible = value; });
    unsubscribe();
    if (live === old || live.settings.showDrawingEmbedToolbar !== false || visible !== false ||
        disk.showDrawingEmbedToolbar !== false || live.settings[key]?.preservedValue !== 0 || disk[key]?.preservedValue !== 0) {
      throw Error("The new plugin instance lost the disabled toolbar or the unknown setting");
    }
    return { assertions: ["fresh plugin after unload/reload starts with the persisted toolbar disabled", "unknown setting remains on disk and in memory"] };
  });
  return { tests: c.tests };
}

async function exerciseEmbeds(c, env, template) {
  const { p, leaf, doc, create, check, click, input, key } = env;
  const context = env.geometry().requested.id;
  const mobile = context !== "main";
  const original = p.settings.showDrawingEmbedToolbar;
  const originalType = p.settings.previewImageType;
  const drawing = await create("Toolbar.excalidraw.md", template);
  const bytes = await app.vault.read(drawing);
  const token = "![[" + drawing.path + "|180]]";
  const note = await create("Toolbar.md", token + "\n\nEnd\n");
  const root = () => leaf.view.contentEl.querySelector(leaf.view.getMode?.() === "preview" ? ".markdown-preview-view" : ".markdown-source-view");
  const image = () => root()?.querySelector(".excalidraw-embedded-img");
  const toolbar = () => root()?.querySelector(".excalidraw-embed-toolbar");
  const resize = () => root()?.querySelector(".excalidraw-embed-resize-handle");
  const open = async mode => {
    await leaf.setViewState({ type: "markdown", state: { file: note.path, mode, source: false } });
    app.workspace.setActiveLeaf(leaf, { focus: true });
    if (mode === "source") leaf.view.editor.setCursor({ line: leaf.view.editor.lastLine(), ch: 0 });
    await c.waitFor(() => {
      const current = image();
      return current?.getBoundingClientRect().height > 0 &&
        (current.tagName !== "IMG" || current.complete && current.naturalWidth > 0);
    }, "drawing embed decoded");
  };
  const set = async value => {
    const spec = p.settingsTab.getEmbedPreviewSpecs().find(spec => spec.control?.key === "showDrawingEmbedToolbar");
    check(spec, "Drawing embed toolbar setting is missing");
    await p.settingsTab.settingBindings.setSpecValue(spec, value);
  };
  try {
    p.settings.previewImageType = "SVG";
    await c.case("native:embed-toolbar:" + context, ["P02", "P05"], async () => {
      if (!mobile) {
        const disk = await p.loadData();
        const legacy = { ...disk, __behaviorFutureSetting: "keep me" };
        delete legacy.showDrawingEmbedToolbar;
        try {
          await p.saveData(legacy);
          await p.loadSettings();
          check(p.settings.showDrawingEmbedToolbar === true, "Missing settings key did not default on");
          check(p.settings.__behaviorFutureSetting === "keep me", "Unknown setting lost in migration");
        } finally {
          await p.saveData(disk);
          await p.loadSettings();
        }
      }
      await set(true);
      for (const mode of ["source", "preview"]) {
        await open(mode);
        await c.waitFor(toolbar, "visible toolbar in " + mode);
        const existingImage = image(), handle = resize(), oldToolbar = toolbar();
        if (mode === "source") check(handle, "Live Preview resize handle is missing");
        if (!mobile && mode === "source") {
          const rect = existingImage.getBoundingClientRect();
          await input("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
          await click(() => toolbar()?.querySelector('[data-excalidraw-embed-action="preview"]'));
          await c.waitFor(() => doc.querySelector(".excalidraw-embed-preview-modal"), "fullscreen preview opened");
        }
        await set(false);
        await c.waitFor(() => !toolbar(), "toolbar removed from the open note");
        check(image() === existingImage && resize() === handle && !oldToolbar.isConnected, "Preference remounted the image or resize handle");
        check(!doc.querySelector(".excalidraw-embed-preview-modal"), "Hidden toolbar left a fullscreen preview open");
        check((await p.loadData()).showDrawingEmbedToolbar === false, "Disabled preference was not persisted");
        await p.loadSettings();
        check(p.settings.showDrawingEmbedToolbar === false && !toolbar(), "Settings reload lost disabled preference");
        if (mode === "source" && !mobile) {
          handle.focus();
          await key("ArrowRight", "ArrowRight", 39);
          await c.waitFor(() => leaf.view.editor.getValue().includes("|188]]"), "trusted keyboard resize with hidden toolbar");
          leaf.view.editor.setValue(token + "\n\nEnd\n");
          leaf.view.editor.setCursor({ line: leaf.view.editor.lastLine(), ch: 0 });
          await leaf.view.save();
        }
        await set(true);
        await c.waitFor(toolbar, "restored toolbar in " + mode);
        check(root().querySelectorAll(".excalidraw-embed-toolbar").length === 1, "Duplicate toolbars after restoring preference");
      }
      return { assertions: ["Reading and Live Preview update in place", "persisted off survives settings reload", "independent resize handle survives", "toolbar fullscreen closes when hidden"] };
    });
    if (!mobile) {
      await c.case("native:embed-live-preview-double-click", ["P05"], async () => {
        for (const visible of [true, false]) {
          await set(visible);
          await open("source");
          const target = image();
          target.scrollIntoView({ block: "center" });
          let x, y;
          await c.waitFor(() => {
            const rect = image()?.getBoundingClientRect();
            if (!rect) return false;
            x = rect.x + rect.width / 2;
            y = rect.y + rect.height / 2;
            return image().contains(doc.elementFromPoint(x, y));
          }, "double-click reaches the SVG embed");
          const before = new Set(app.workspace.getLeavesOfType("excalidraw"));
          try {
            for (const count of [1, 2]) {
              await input("Input.dispatchMouseEvent", [
                { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: count },
                { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: count },
              ]);
            }
            await c.waitFor(() => app.workspace.activeLeaf?.view.file?.path === drawing.path &&
              !!app.workspace.activeLeaf.view.excalidrawAPI, "double-click opened the exact drawing in Excalidraw");
          } finally {
            for (const opened of app.workspace.getLeavesOfType("excalidraw")) {
              if (opened !== leaf && !before.has(opened) && opened.view.file?.path === drawing.path) env.owned.add(opened);
            }
          }
        }
        check(await app.vault.read(drawing) === bytes, "Opening via the drawing embed mutated the drawing");
        return { assertions: ["Trusted double-click opens the actual SVG drawing in Live Preview with toolbar on and off"] };
      });
    }
  } finally {
    p.settings.previewImageType = originalType;
    if (typeof original === "boolean") {
      p.settings.showDrawingEmbedToolbar = original;
      p.drawingEmbedToolbar.setVisible(original);
      await p.saveSettings();
    }
  }
}

async function exerciseContextMenu(c, env) {
  const { p, doc, win, check, input, click, openDrawing } = env;
  const context = env.geometry().requested.id, touch = context !== "main";
  await c.case("native:secondary-context-menu:" + context, ["P07"], async () => {
    const original = p.settings.disableContextMenu;
    const legacy = p.settings.panWithRightMouseButton;
    p.settings.panWithRightMouseButton = true;
    const menu = () => doc.querySelector(".context-menu");
    const view = await openDrawing("ContextMenu");
    const api = view.excalidrawAPI;
    const canvas = () => view.contentEl.querySelector("canvas.interactive");
    let x, y;
    const dismiss = async () => {
      if (!menu()) return;
      const bounds = canvas().getBoundingClientRect();
      const far = [0.2, 0.4, 0.8].map(fraction => ({
        x: bounds.left + bounds.width * fraction,
        y: bounds.top + bounds.height * 0.35,
      })).find(point => {
        const hit = doc.elementFromPoint(point.x, point.y);
        return hit && view.contentEl.contains(hit) && !hit.closest(".context-menu-popover");
      });
      check(far, "No interaction target outside the context menu");
      if (touch) {
        await input("Input.dispatchTouchEvent", [
          { type: "touchStart", touchPoints: [{ ...far, id: 1 }] },
          { type: "touchEnd", touchPoints: [] },
        ]);
      } else {
        await input("Input.dispatchMouseEvent", [
          { type: "mousePressed", ...far, button: "left", buttons: 1, clickCount: 1 },
          { type: "mouseReleased", ...far, button: "left", buttons: 0, clickCount: 1 },
        ]);
      }
      await c.waitFor(() => !menu(), "context menu dismissed");
    };
    const set = async disabled => {
      p.settings.disableContextMenu = disabled;
      api.updateScene({ appState: { disableContextMenu: disabled }, captureUpdate: "NEVER" });
      await c.waitFor(() => api.getAppState().disableContextMenu === disabled, "context menu setting applied");
    };
    try {
      await c.waitFor(() => {
        const rect = canvas()?.getBoundingClientRect();
        if (!rect) return false;
        x = Math.round(rect.left + rect.width * 0.62);
        y = Math.round(rect.top + rect.height * 0.65);
        return doc.elementFromPoint(x, y) === canvas();
      }, "uncovered interactive canvas");
      for (const disabled of [false, true]) {
        await set(disabled);
        if (touch) {
          await input("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
          try {
            if (disabled) {
              await new Promise(resolve => win.setTimeout(resolve, 750));
              check(!menu(), "Touch context menu ignored the disabled preference");
            } else {
              await c.waitFor(() => menu()?.querySelector('[role="menuitem"], button'), "stationary trusted touch opens the context menu");
            }
          } finally {
            await input("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          }
        } else {
          await click(canvas(), "right");
          if (disabled) check(!menu(), "Right-click ignored disabled context menus");
          else await c.waitFor(menu, "stationary right-click opens context menu");
        }
        await dismiss();
      }
      if (!touch) {
        await set(false);
        const before = api.getAppState().scrollX;
        await input("Input.dispatchMouseEvent", [
          { type: "mousePressed", x, y, button: "right", buttons: 2, clickCount: 1 },
          { type: "mouseMoved", x: x + 24, y, button: "right", buttons: 2 },
          { type: "mouseMoved", x: x + 65, y, button: "right", buttons: 2 },
          { type: "mouseReleased", x: x + 65, y, button: "right", buttons: 0, clickCount: 1 },
        ]);
        await c.waitFor(() => Math.abs(api.getAppState().scrollX - before) > 10, "right-drag pans the canvas");
        check(!menu(), "right-drag opened a context menu");
      }
      return { assertions: touch ? ["stationary trusted touch opens the canvas context menu", "disabled context menus suppress stationary touch"] : ["right-click opens the context menu", "right-drag pans without a menu", "disabled menu is respected"] };
    } finally {
      if (menu()) api.updateScene({ appState: { contextMenu: null }, captureUpdate: "NEVER" });
      if (legacy === undefined) delete p.settings.panWithRightMouseButton;
      else p.settings.panWithRightMouseButton = legacy;
      await set(original);
      view.exitFullscreen?.();
    }
  });
}

async function exerciseTray(c, env, template) {
  const { p, leaf, doc, create, check, click, key } = env;
  await c.case("native:tray-vertical-panes", ["P08"], async () => {
    const drawing = await create("Tray.excalidraw.md", template);
    await c.waitFor(() => p.isExcalidrawFile(drawing), "tray drawing metadata");
    await leaf.openFile(drawing);
    await env.ready(leaf);
    app.workspace.setActiveLeaf(leaf, { focus: true });
    const lowerPane = app.workspace.getLeaf("split", "horizontal");
    env.owned.add(lowerPane);
    try {
      const note = await create("Lower pane.md", "Lower pane under the drawing");
      await lowerPane.openFile(note);
      app.workspace.setActiveLeaf(leaf, { focus: true });
      const view = leaf.view;
      const originalMode = view.excalidrawAPI.getEditorInterface().desktopUIMode;
      view.setUIMode("tray");
      const trigger = () => view.contentEl.querySelector(".App-bottom-bar .dropdown-menu-button--tray");
      const panel = () => doc.querySelector(".dropdown-menu-container");
      try {
        await c.waitFor(() => view.excalidrawAPI.getEditorInterface().desktopUIMode === "tray" && trigger(), "tray layout mounted in the constrained pane");
        const upper = leaf.view.containerEl.getBoundingClientRect();
        const lower = lowerPane.view.containerEl.getBoundingClientRect();
        check(lower.top >= upper.bottom - 2 && upper.height < doc.defaultView.innerHeight * 0.8, "Expected two stacked, height-constrained panes");
        await click(trigger);
        await c.waitFor(() => panel()?.getBoundingClientRect().height > 0, "tray hamburger opens");
        const button = trigger().getBoundingClientRect(), shown = panel().getBoundingClientRect();
        c.caseTrace = { button: button.toJSON(), panel: shown.toJSON(), pane: upper.toJSON(), side: panel().closest(".dropdown-menu")?.dataset.side };
        check(shown.top >= upper.top - 2 && shown.bottom <= upper.bottom + 2, "Tray menu overflows its drawing pane");
        check(shown.bottom <= button.bottom + 8, "Height-constrained tray did not open upward");
        const items = [...panel().querySelectorAll('button, [role="menuitem"]')];
        check(items.length > 0 && items.some(item => {
          const rect = item.getBoundingClientRect();
          return item.contains(doc.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
        }), "Tray has no reachable items");
      } finally {
        if (panel()) await key("Escape", "Escape", 27);
        view.setUIMode(originalMode);
      }
    } finally {
      await lowerPane.setViewState({ type: "empty", state: {} });
      lowerPane.detach();
      env.owned.delete(lowerPane);
    }
    return { assertions: ["stacked short panes", "hamburger menu opens upward with reachable items within the active pane"] };
  });
}

async function exerciseLatexInk(c, env, template, modifier) {
  const { p, leaf, doc, check, openDrawing, input, click, key } = env;
  await c.case("native:latex-ink", ["P02", "P05"], async () => {
    check(await p.extrasGateway.getMathJax(), "The owned Extras MathJax renderer is unavailable");
    let view = await openDrawing("Formula Ink", {}, template);
    let api = view.excalidrawAPI;
    api.updateScene({ appState: { theme: "light", currentItemStrokeColor: "royalblue" }, captureUpdate: "NEVER" });
    await c.waitFor(() => api.getAppState().currentItemStrokeColor === "royalblue", "initial named stroke preference");
    app.commands.executeCommandById("obsidian-excalidraw-plugin:insert-LaTeX-symbol");
    const formula = () => doc.querySelector(".excalidraw-LatexPrompt .cm-content");
    await click(formula);
    await key("a", "KeyA", 65, modifier);
    await input("Input.insertText", { text: "A" });
    await click(() => doc.querySelector(".excalidraw-LatexPrompt button.mod-cta"));
    const images = () => api.getSceneElements().filter(element => element.type === "image");
    const dataURL = element => api.getFiles()[element.fileId]?.dataURL;
    let id;
    await c.waitFor(() => {
      const image = images().find(element => element.customData?.latex === "A");
      if (!image || !dataURL(image)) return false;
      id = image.id;
      return true;
    }, "new LaTeX asset ready");
    const selected = () => images().find(element => element.id === id);
    const ink = element => {
      const url = dataURL(element);
      if (!url) return null;
      const bytes = Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), char => char.charCodeAt(0));
      return new DOMParser().parseFromString(new TextDecoder().decode(bytes), "image/svg+xml").documentElement.getAttribute("color");
    };
    check(selected().strokeColor === "royalblue" && ink(selected()) === "#4169e1", "New equation missed the named current stroke color");
    check((await env.decode(dataURL(selected()))).dominantOpaque?.join() === "65,105,225", "SVG did not paint named initial ink");
    api.zoomToFit([selected()], 1, 0.1);
    const pencil = () => view.contentEl.querySelector('[data-excalidraw-element-action="edit-latex-formula"]');
    await click(pencil);
    await click(formula);
    await key("a", "KeyA", 65, modifier);
    await input("Input.insertText", { text: "A {\\color{blue} B}" });
    await click(() => doc.querySelector(".excalidraw-LatexPrompt button.mod-cta"));
    await c.waitFor(async () => selected()?.customData?.latex?.includes("color{blue}") && (await env.decode(dataURL(selected()))).blue > 0, "explicit TeX blue after pencil edit");
    api.updateScene({ appState: { selectedElementIds: { [id]: true } }, captureUpdate: "NEVER" });
    const stroke = () => [...view.contentEl.querySelectorAll('.color-picker-container')].find(panel => panel.querySelector('button[aria-label="Stroke"]') && panel.getBoundingClientRect().width > 0);
    if (api.getEditorInterface().desktopUIMode === "tray" && !stroke()) {
      await click(() => view.contentEl.querySelector('.App-toolbar-content button[aria-label="Edit"]'));
    }
    await c.waitFor(() => {
      const panel = stroke();
      c.caseTrace = { ...c.caseTrace, strokeControls: [...view.contentEl.querySelectorAll('.color-picker__button')].map(button => button.getAttribute('aria-label')), selected: api.getAppState().selectedElementIds };
      return panel;
    }, "stroke picker in the active properties panel");
    await click(() => stroke()?.querySelector('button[aria-label="Stroke"]'));
    await click(() => doc.querySelector(".color-picker-input"));
    await key("a", "KeyA", 65, modifier);
    await input("Input.insertText", { text: "red" });
    await c.waitFor(() => selected().strokeColor === "red" && ink(selected()) === "#ff0000", "trusted named stroke input rewrites live formula ink");
    api.updateScene({ appState: { openPopup: null }, captureUpdate: "NEVER" });
    const rendered = await env.decode(dataURL(selected()));
    check(rendered.red > 0 && rendered.blue > 0, "Explicit TeX color was overwritten or uncolored formula content did not repaint");
    view.excalidrawContainer.focus();
    await key("z", "KeyZ", 90, modifier);
    await c.waitFor(() => selected().strokeColor === "royalblue" && ink(selected()) === "#4169e1", "undo restores the earlier ink and SVG");
    await key("z", "KeyZ", 90, modifier | 8);
    await c.waitFor(() => selected().strokeColor === "red" && ink(selected()) === "#ff0000", "redo restores the new ink and SVG");
    api.updateScene({ appState: { selectedElementIds: { [id]: true } }, captureUpdate: "NEVER" });
    await click(() => view.contentEl.querySelector('button[aria-label="Duplicate"]'));
    await c.waitFor(() => images().length === 2, "trusted duplicate creates a separate formula element");
    const duplicateId = images().find(element => element.id !== id).id;
    api.updateScene({ appState: { selectedElementIds: { [duplicateId]: true } }, captureUpdate: "NEVER" });
    await c.waitFor(() => api.getAppState().selectedElementIds[duplicateId], "duplicate selected for recoloring");
    if (api.getEditorInterface().desktopUIMode === "tray" && !stroke()) {
      await click(() => view.contentEl.querySelector('.App-toolbar-content button[aria-label="Edit"]'));
    }
    await click(() => stroke()?.querySelector('[data-testid="color-top-pick-#2f9e44"]'));
    const duplicate = () => images().find(element => element.id === duplicateId);
    await c.waitFor(() => duplicate().strokeColor === "#2f9e44" && ink(duplicate()) === "#2f9e44", "duplicate recolored independently");
    check(duplicate().fileId !== selected().fileId && ink(selected()) === "#ff0000", "Changing a duplicate's stroke repainted its source too");
    view = await env.saveReopen(view);
    api = view.excalidrawAPI;
    await c.waitFor(() => selected()?.strokeColor === "red" && ink(selected()) === "#ff0000", "LaTeX ink survives physical save and reopen");
    await c.waitFor(() => duplicate()?.strokeColor === "#2f9e44" && ink(duplicate()) === "#2f9e44", "duplicate ink survives save and reopen");
    const reopened = await env.decode(dataURL(selected()));
    check(reopened.red > 0 && reopened.blue > 0, "Reopened equation lost default or explicit ink");
    await leaf.openFile(app.vault.getFileByPath("Drawings/Uncompressed.excalidraw.md"));
    await env.ready(leaf);
    return { assertions: ["new equation decodes the current named stroke", "selection pencil opens the trusted LaTeX editor", "named stroke input and undo/redo repaint default ink while TeX overrides remain", "duplicates can use separate ink across physical save and reopen"] };
  });
}

async function exerciseLatex(c, env, template, modifier) {
  const { p, leaf, doc, win, check, create, openDrawing, input, click, key } = env;
  let target;
  await c.case("native:latex-cross-drawing-paste", ["P02", "P05"], async () => {
    check(await p.extrasGateway.getMathJax(), "The owned Extras MathJax renderer is unavailable");
    const clip = win.require("@electron/remote").clipboard;
    const previousClipboard = { text: clip.readText(), html: clip.readHTML(), rtf: clip.readRTF(), image: clip.readImage(), bookmark: clip.readBookmark() };
    c.defer(() => {
      const { image, bookmark, ...text } = previousClipboard;
      clip.write({ ...text, ...(image.isEmpty() ? {} : { image }), ...(bookmark.title ? { bookmark: bookmark.title } : {}) });
    });
    let a = await openDrawing("Formula A", {}, template);
    const fileA = a.file;
    const fileB = await create("Formula B.excalidraw.md", template);
    await c.waitFor(() => p.isExcalidrawFile(fileB), "second drawing metadata");
    target = app.workspace.getLeaf("tab");
    env.owned.add(target);
    await target.openFile(fileB);
    await env.ready(target);
    let b = target.view;
    const formula1 = "V", formula2 = "V \\in \\mathbb R^{n \\times d}";
    const ea = p.ea.getAPI(a);
    let id;
    try {
      id = await ea.addLaTex(100, 100, formula1);
      await ea.addElementsToView(false, true);
    } finally { ea.destroy(); }
    const focus = view => {
      app.workspace.setActiveLeaf(view.leaf, { focus: true });
      view.excalidrawContainer.focus();
    };
    const pictures = view => view.excalidrawAPI.getSceneElements().filter(el => el.type === "image");
    const snapshot = view => pictures(view).map(el => ({
      id: el.id, fileId: el.fileId, width: el.width, height: el.height,
      latex: view.excalidrawData.getEquation(el.fileId)?.latex,
      dataURL: view.excalidrawAPI.getFiles()[el.fileId]?.dataURL,
    }));
    const transfer = async count => {
      focus(a);
      a.excalidrawAPI.updateScene({ appState: { selectedElementIds: { [id]: true } }, captureUpdate: "NEVER" });
      await c.waitFor(() => a.excalidrawAPI.getAppState().selectedElementIds[id], "source formula selection");
      await key("c", "KeyC", 67, modifier);
      await c.waitFor(() => {
        try { return JSON.parse(clip.readText()).elements?.some(el => el.id === id); }
        catch { return false; }
      }, "trusted copy wrote Excalidraw scene clipboard");
      focus(b);
      const rect = b.contentEl.querySelector("canvas.interactive").getBoundingClientRect();
      const x = rect.x + rect.width * (count % 2 ? 0.35 : 0.65);
      const y = rect.y + rect.height * 0.55;
      check(doc.elementFromPoint(x, y)?.matches("canvas.interactive"), "Pasting does not target the destination drawing canvas");
      await input("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await key("v", "KeyV", 86, modifier);
      await c.waitFor(() => {
        const images = snapshot(b).map(({ dataURL, ...el }) => ({ ...el, rendered: !!dataURL }));
        c.caseTrace = { ...c.caseTrace, destinationImages: images, active: app.workspace.activeLeaf?.view.file?.path, focus: doc.activeElement?.className };
        return images.length === count && images.every(el => el.latex && el.rendered);
      }, "trusted paste materialized image and equation metadata");
    };
    await transfer(1);
    const first = snapshot(b)[0];
    focus(a);
    await click(() => a.contentEl.querySelector('[data-excalidraw-element-action="edit-latex-formula"]'));
    const editor = () => doc.querySelector(".excalidraw-LatexPrompt .cm-content");
    await click(editor);
    await key("a", "KeyA", 65, modifier);
    await input("Input.insertText", { text: formula2 });
    await click(() => doc.querySelector(".excalidraw-LatexPrompt button.mod-cta"));
    await c.waitFor(() => snapshot(a)[0]?.latex === formula2 && snapshot(a)[0]?.dataURL !== first.dataURL, "edited source formula regenerated");
    await transfer(2);
    const two = snapshot(b);
    const second = two.find(el => el.id !== first.id);
    c.caseTrace = { equations: two.map(({ dataURL, ...el }) => ({ ...el, rendered: !!dataURL })) };
    check(two[0].latex === formula1 && second.latex === formula2, "Second paste overwrote the first equation");
    check(first.fileId !== second.fileId && first.dataURL !== second.dataURL && first.dataURL === two[0].dataURL, "Distinct formulas share rendered file data");
    check((await env.decode(first.dataURL)).width > 0 && (await env.decode(second.dataURL)).width > 0, "Pasted formulas did not render");
    const current = pictures(b).find(el => el.id === second.id);
    const api = b.excalidrawAPI;
    const position = (element, fraction) => {
      const state = b.excalidrawAPI.getAppState();
      return {
        x: (element.x + element.width * fraction + state.scrollX) * state.zoom.value + state.offsetLeft,
        y: (element.y + element.height * fraction + state.scrollY) * state.zoom.value + state.offsetTop,
      };
    };
    const altDrag = async point => {
      check(doc.elementFromPoint(point.x, point.y)?.matches("canvas.interactive"), "Formula drag target is outside the visible canvas");
      const to = { x: point.x + 42, y: point.y + 25 };
      const events = [];
      const observe = event => events.push({ type: event.type, alt: event.altKey, trusted: event.isTrusted, x: event.clientX, y: event.clientY, buttons: event.buttons });
      for (const type of ["pointerdown", "pointermove", "pointerup"]) doc.addEventListener(type, observe, true);
      try {
        await input("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
        await input("Input.dispatchMouseEvent", { type: "mousePressed", ...point, button: "left", buttons: 1, clickCount: 1 });
        await input("Input.dispatchMouseEvent", { type: "mouseMoved", x: point.x + 12, y: point.y + 6, buttons: 1 });
        await c.waitFor(() => b.excalidrawAPI.getAppState().selectedElementsAreBeingDragged, "trusted drag engages the selected LaTeX image");
        await input("Input.dispatchMouseEvent", { type: "mouseMoved", ...to, buttons: 1, modifiers: 1 });
        await c.waitFor(() => pictures(b).length === 5, "holding Alt during the drag creates a LaTeX duplicate");
      } finally {
        try {
          await input("Input.dispatchMouseEvent", { type: "mouseReleased", ...to, button: "left", buttons: 0, modifiers: 1, clickCount: 1 });
        } finally {
          for (const type of ["pointerdown", "pointermove", "pointerup"]) doc.removeEventListener(type, observe, true);
          c.caseTrace = { ...c.caseTrace, altDrag: { point, to, events, pictureCount: pictures(b).length } };
        }
      }
    };
    api.selectElements([current]);
    await c.waitFor(() => api.getAppState().selectedElementIds[current.id], "second pasted formula selected for resize");
    const stats = api.getAppState().stats;
    api.updateScene({ appState: { stats: { ...stats, open: true } }, captureUpdate: "NEVER" });
    try {
      await click(() => b.contentEl.querySelector('#elementStats [data-testid="W"] .drag-input'));
      const width = Math.round(second.width * 1.5);
      await key("a", "KeyA", 65, modifier);
      await input("Input.insertText", { text: String(width) });
      await key("Enter", "Enter", 13);
      await c.waitFor(() => Math.abs(snapshot(b).find(el => el.id === second.id).width - width) < 0.1, "trusted width edit resized second formula");
    } finally { api.updateScene({ appState: { stats }, captureUpdate: "NEVER" }); }
    const expectedB = snapshot(b).map(({ dataURL, ...el }) => el);
    const expectedA = snapshot(a).map(({ dataURL, ...el }) => el);
    a = await env.saveReopen(a);
    const saving = await b.saveWithOutcome();
    check(saving.status === "persisted", "Destination formula drawing did not persist");
    await target.setViewState({ type: "empty", state: {} });
    await target.openFile(fileB);
    await env.ready(target);
    b = target.view;
    const verify = (view, expected) => {
      const observed = snapshot(view).map(({ dataURL, ...el }) => el);
      check(observed.length === expected.length && expected.every(el => observed.some(actual =>
        actual.id === el.id && actual.fileId === el.fileId && actual.latex === el.latex &&
        Math.abs(actual.width - el.width) < 0.01 && Math.abs(actual.height - el.height) < 0.01
      )), "Equation identity, metadata or geometry changed after reopening " + view.file.path);
    };
    verify(a, expectedA);
    verify(b, expectedB);
    await transfer(3);
    const selected = pictures(b).find(el => !expectedB.some(known => known.id === el.id));
    focus(b);
    b.excalidrawAPI.updateScene({ appState: { selectedElementIds: { [selected.id]: true } }, captureUpdate: "NEVER" });
    await c.waitFor(() => b.excalidrawAPI.getAppState().selectedElementIds[selected.id], "ready to duplicate pasted formula");
    await click(() => b.contentEl.querySelector('button[aria-label="Duplicate"]'));
    await c.waitFor(() => pictures(b).length === 4, "trusted duplicate creates a formula copy");
    await click(() => b.contentEl.querySelector('[data-testid="button-undo"]'));
    await c.waitFor(() => pictures(b).length === 3, "undo removes the duplicate");
    await click(() => b.contentEl.querySelector('[data-testid="button-redo"]'));
    await c.waitFor(() => pictures(b).length === 4, "redo restores the duplicate");
    const restored = pictures(b).at(-1);
    focus(b);
    b.excalidrawAPI.selectElements([restored]);
    b.excalidrawAPI.setViewport({ target: [restored], animation: false });
    let point, stable, stableSince;
    await c.waitFor(() => {
      point = position(restored, 0.5);
      const signature = JSON.stringify(point);
      if (stable !== signature) { stable = signature; stableSince = Date.now(); }
      return b.excalidrawAPI.getAppState().selectedElementIds[restored.id] &&
        doc.elementFromPoint(point.x, point.y)?.matches("canvas.interactive") && Date.now() - stableSince >= 120;
    }, "ready to Alt-drag the existing equation");
    await altDrag(point);
    await c.waitFor(() => pictures(b).length === 5, "Alt-drag duplicates instead of replacing the formula");
    verify(b, [...expectedB, ...snapshot(b).filter(el => !expectedB.some(known => known.id === el.id))]);
    check(snapshot(b).filter(el => !expectedB.some(known => known.id === el.id)).every(el => el.latex === formula2 && el.dataURL), "Repeated paste or duplicate lost modified formula");
    check(a.file === fileA && b.file === fileB && leaf === a.leaf, "Fixture identities changed");
    return { assertions: ["trusted cross-drawing copy and paste before and after editing with real MathJax", "independent formula data and decoded render", "resized formula and both drawings survive save/reopen", "repeated paste, duplicate, Alt-drag and undo/redo retain equation data"] };
  }).finally(async () => {
    const view = target?.view;
    if (!view?.containerEl.isConnected) return;
    if (view.excalidrawAPI && view.isDirty()) {
      await c.waitForCleanup(() => !view.isSaveInProgress() && !view.isSynchronizing, "LaTeX destination save readiness");
      const saved = await view.saveWithOutcome();
      check(saved.status === "persisted", "LaTeX destination cleanup failed to persist");
    }
    await target.setViewState({ type: "empty", state: {} });
    target.detach();
    env.owned.delete(target);
  });
}

async function exerciseSVG(c, env, _template, modifier) {
  const { p, win, doc, check, openDrawing, key, decode } = env;
  await c.case("native:drawing-svg-autolink-escaping", ["P04"], async () => {
    const syncTextLinks = p.settings.syncElementLinkWithText;
    p.settings.syncElementLinkWithText = true;
    c.defer(() => { p.settings.syncElementLinkWithText = syncTextLinks; });
    const view = await openDrawing("SVG autolink", { "excalidraw-export-internal-links": true });
    const api = view.excalidrawAPI;
    const seed = p.ea.getAPI(view);
    let placeholder;
    try {
      placeholder = seed.addText(25, 30, "Paste the URL here");
      await seed.addElementsToView(false, false);
    } finally { seed.destroy(); }
    await c.waitFor(() => api.getSceneElements().some(element => element.id === placeholder), "editable text fixture mounted");
    const element = api.getSceneElements().find(element => element.id === placeholder);
    api.selectElements([element]);
    view.excalidrawContainer.focus();
    await c.waitFor(() => api.getAppState().selectedElementIds[element.id], "drawing text selected");
    await key("Enter", "Enter", 13);
    await c.waitFor(() => doc.activeElement?.matches("textarea.excalidraw-wysiwyg"), "drawing text editor opens");
    const url = "http://google.com/search?q=<p>hello</p>";
    const clip = win.require("@electron/remote").clipboard;
    const previousClipboard = { text: clip.readText(), html: clip.readHTML(), rtf: clip.readRTF(), image: clip.readImage(), bookmark: clip.readBookmark() };
    c.defer(() => {
      const { image, bookmark, ...text } = previousClipboard;
      clip.write({ ...text, ...(image.isEmpty() ? {} : { image }), ...(bookmark.title ? { bookmark: bookmark.title } : {}) });
    });
    clip.writeText(url);
    await key("a", "KeyA", 65, modifier);
    await key("v", "KeyV", 86, modifier);
    await c.waitFor(() => doc.activeElement?.value === url, "the exact URL was pasted into drawing text");
    await key("Enter", "Enter", 13, modifier);
    await c.waitFor(() => {
      const elements = view.excalidrawAPI.getSceneElements().filter(el => el.type === "text");
      c.caseTrace = { elements: elements.map(({ link, text, rawText }) => ({ link, text, rawText })) };
      return elements.some(el => el.link === url);
    }, "raw angle-bracket URL automatically becomes a hyperlink");
    const other = ["https://example.com/?a=&b=%26%3C", 'https://example.com/?q="quoted"#hash'];
    const ea = p.ea.getAPI(view);
    try {
      for (const [index, href] of other.entries()) {
        ea.getElement(ea.addText(0, -100 + 35 * index, "XML characters " + index)).link = href;
      }
      await ea.addElementsToView(false, false);
      await view.saveSVG({});
      const svgFile = app.vault.getFileByPath(view.file.path.replace(/\.md$/, ".svg"));
      check(svgFile, "Original export-to-vault route did not save an SVG");
      const markup = await app.vault.read(svgFile);
      const parsed = new win.DOMParser().parseFromString(markup, "image/svg+xml");
      const hrefs = [...parsed.querySelectorAll("a")].map(link => link.getAttribute("href"));
      check(!parsed.querySelector("parsererror") && [url, ...other].every(href => hrefs.includes(href.replaceAll('"', "&quot;"))),
        "SVG export changed hyperlink destinations or emitted invalid XML: " + JSON.stringify(hrefs));
      const image = await decode(new win.Blob([markup], { type: "image/svg+xml" }));
      check(image.width > 0 && image.height > 0 && image.transparent !== image.width * image.height, "Browser did not render the saved SVG");
      return { assertions: ["raw angle brackets automatically link in the drawing", "saved SVG parses and renders in Chromium", "href destinations survive XML serialization"], hrefs };
    } finally { ea.destroy(); }
  });
}

async function exerciseLegacy(c, env, template, _modifier, fixture) {
  const { p, leaf, win, create, check, ready } = env;
  const paths = fixture ? ["reporter", "embedded"] : ["embedded"];
  for (const kind of paths) {
    await c.case("native:legacy-drawing-conversion:" + kind, ["P03"], async () => {
      const get = name => win.require("node:fs").readFileSync(win.require("node:path").join(fixture, name), "utf8");
      let source;
      if (kind === "reporter") {
        source = get("original.excalidraw");
        const malformed = get("reported.excalidraw.md");
        const reference = get("working.excalidraw.md");
        check(JSON.parse(source).elements.length === 515 && !/^\uFEFF?---/.test(malformed) && /excalidraw-plugin:/.test(reference),
          "Reporter artifacts do not have the expected scene/Markdown structure");
        const reported = await create("Reported.excalidraw.md", malformed);
        const working = await create("Reference.excalidraw.md", reference);
        await c.waitFor(() => app.metadataCache.getFileCache(reported) && p.isExcalidrawFile(working), "original Markdown fixture metadata");
        check(!p.isExcalidrawFile(reported), "Malformed Markdown unexpectedly classified as a drawing");
      } else {
        const view = await env.openDrawing("Legacy fixture", {}, template);
        const ea = p.ea.getAPI(view);
        try {
          const pixel = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL1sAAAAASUVORK5CYII=";
          await ea.addImage(30, 30, pixel, true);
          const text = ea.getElement(ea.addText(120, 35, "Keep literal caption-legacy"));
          text.id = "caption-legacy";
          text.link = "https://example.com/caption-legacy";
          text.customData = { value: "caption-legacy" };
          source = JSON.stringify({ type: "excalidraw", version: 2, elements: ea.getElements(), files: ea.imagesDict, appState: {} });
          check(Object.keys(JSON.parse(source).files).length > 0, "Embedded image fixture has no binary file");
        } finally { ea.destroy(); }
      }
      const original = JSON.parse(source);
      const legacy = await create("Legacy " + kind + ".excalidraw", source);
      const converted = await p.convertSingleExcalidrawToMD(legacy, false, true);
      check(converted.path.endsWith(".excalidraw.md") && await app.vault.read(legacy) === source, "Conversion changed the source file or output extension");
      await c.waitFor(() => p.isExcalidrawFile(converted), "converted Markdown recognized as drawing");
      await leaf.setViewState({ type: "excalidraw", state: { file: converted.path } });
      await ready(leaf);
      const prepared = leaf.view.excalidrawAPI.getSceneElements();
      check(prepared.length === original.elements.filter(el => !el.isDeleted).length, "Converted canvas lost visible elements");
      if (kind === "embedded") {
        const image = prepared.find(el => el.type === "image");
        const text = prepared.find(el => el.type === "text");
        check(text.id !== "caption-legacy" && text.link === "https://example.com/caption-legacy" &&
          text.customData.value === "caption-legacy" && text.originalText === "Keep literal caption-legacy", "Converted text or link did not preserve the old ID literal");
        await c.waitFor(() => leaf.view.excalidrawAPI.getFiles()[image.fileId]?.dataURL, "converted attachment image loaded");
        check((await env.decode(leaf.view.excalidrawAPI.getFiles()[image.fileId].dataURL)).width > 0, "Converted attachment did not render");
        check(/## Embedded Files/.test(await app.vault.read(converted)), "Converted drawing lost the durable attachment link");
      }
      for (const compress of [true, false]) {
        p.settings.compress = compress;
        await env.saveReopen(leaf.view);
        const markdown = await app.vault.read(converted);
        check(markdown.includes(compress ? "\x60\x60\x60compressed-json" : "\x60\x60\x60json"), "Converted drawing did not save in the selected compression mode");
        if (kind === "embedded") {
          const image = leaf.view.excalidrawAPI.getSceneElements().find(el => el.type === "image");
          await c.waitFor(() => leaf.view.excalidrawAPI.getFiles()[image.fileId]?.dataURL, "attachment loads after reopening converted drawing");
        }
      }
      return { assertions: ["legacy conversion retains source data, recognizes the Markdown and mounts the full scene", "compressed and uncompressed save/reopen"],
        elementCount: prepared.length, ...(kind === "reporter" ? { fixture: "reporter original and both Markdown attachments" } : { attachment: "embedded image decoded after conversion" }) };
    });
  }
}

async function exerciseMobileLeaf(c, env, template) {
  const { p, leaf, doc, create, check, click, ready } = env;
  const note = await create("First tab.md", "First tab anchor");
  const drawing = await create("Current drawing.excalidraw.md", template);
  const recent = await create("Most recent.md", "Previously active Markdown note");
  await leaf.openFile(note);
  app.workspace.setActiveLeaf(leaf, { focus: true });
  const target = app.workspace.getLeaf("tab"), last = app.workspace.getLeaf("tab");
  env.owned.add(target);
  env.owned.add(last);
  await last.openFile(recent);
  await c.waitFor(() => p.isExcalidrawFile(drawing), "mobile drawing metadata");
  await c.case("native:mobile-active-leaf-open-as-drawing", ["P07"], async () => {
    check(target.parent === leaf.parent && leaf.parent.children.indexOf(target) > leaf.parent.children.indexOf(leaf), "Drawing is not in a non-first tab");
    p.excalidrawFileModes[target.id] = "markdown";
    await target.setViewState({ type: "markdown", state: { file: drawing.path, mode: "source", source: false } });
    app.workspace.setActiveLeaf(target, { focus: true });
    const menu = new p.ea.obsidian.Menu();
    menu.setUseNativeMenu(false);
    app.workspace.trigger("file-menu", menu, drawing, "more-options", target);
    menu.showAtPosition({ x: Math.round(doc.defaultView.innerWidth / 2), y: 120 }, doc);
    try {
      await click(() => [...doc.querySelectorAll(".menu-item")].find(item => item.textContent.includes("Open as Excalidraw Drawing")));
      await ready(target);
      check(app.workspace.activeLeaf === target && target.view.file === drawing, "Converting the active non-first tab changed the active leaf");
    } finally { menu.hide(); }
    return { assertions: ["real mobile workspace with non-first drawing tab", "trusted menu selection changes the drawing view and keeps the original leaf active"] };
  });
  for (const [kind, expectedId] of [["drawing", target.id], ["markdown", last.id]]) {
    await c.case("native:mobile-active-leaf-restore:" + kind, ["P07"], async () => {
      const workspace = app.workspace;
      const expected = workspace.getLeafById(expectedId);
      const currentDrawing = workspace.getLeafById(target.id);
      await ready(currentDrawing);
      workspace.setActiveLeaf(expected, { focus: true });
      const layout = workspace.getLayout();
      const file = expected.view.file.path;
      const activeId = expected.id;
      const changes = [];
      const event = workspace.on("active-leaf-change", next => changes.push(next?.id));
      try {
        await workspace.changeLayout(layout);
        let restoredDrawing;
        await c.waitFor(() => {
          restoredDrawing = workspace.getLeafById(target.id);
          for (const id of [leaf.id, target.id, last.id]) {
            const restored = workspace.getLeafById(id);
            if (restored) env.owned.add(restored);
          }
          c.caseTrace = { file, activeId, active: workspace.activeLeaf?.id, changes };
          return workspace.activeLeaf?.view.file?.path === file && !!restoredDrawing?.view.excalidrawAPI;
        }, "workspace restore retains the requested non-first active tab");
        await ready(restoredDrawing);
        check(workspace.activeLeaf.id === activeId && workspace.activeLeaf.view.file.path === file, "Drawing initialization stole activity during workspace restoration");
        return { assertions: ["Obsidian layout restoration retains the non-first " + kind + " tab while drawing initializes"], activeLeafChanges: changes };
      } finally { workspace.offref(event); }
    });
  }
}
