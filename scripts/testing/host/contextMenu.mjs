/** Compare the host context-menu contract in the real main window and a popout. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver, collectBehaviorCases } from "./behaviorMatrix.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { runInAppTask } from "./inAppTask.mjs";

export async function runContextMenuScenario({ cli, drawingPath }) {
  const fixture = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const block = /```json\n([\s\S]*?)\n```/;
  const scene = JSON.parse(fixture.match(block)[1]);
  delete scene.appState.disableContextMenu;
  const base = { ...scene.elements[0], x: 0, y: 0, width: 100, height: 70, frameId: null, customData: undefined };
  scene.elements = [
    { ...base, id: "menu-back", type: "rectangle", index: "a0", backgroundColor: "#ffc9c9" },
    { ...base, id: "menu-front", type: "rectangle", index: "a1", x: 180, backgroundColor: "#a5d8ff" },
    { ...base, id: "menu-frame", type: "frame", index: "a2", x: 340, name: "Context frame" },
    { ...base, id: "menu-ellipse", type: "ellipse", index: "a3", x: 112, width: 52, height: 60, backgroundColor: "#96f2d7", customData: { legacyTextWrap: true } },
  ];
  const template = fixture.replace(block, "```json\n" + JSON.stringify(scene) + "\n```");
  const tests = [], errors = [], unsettled = [];
  for (const id of ["main", "popout"]) {
    const execute = new Function(`return async function(c, path, context, template) {
      const env = await (${behaviorEnvironment})(c, path, context, template, ${completeConsoleErrors}, ${settleBrowserDiagnostics});
      c.diagnostics = env.diagnostics;
      (${collectBehaviorCases})(c);
      await (${exercise})(c, env, context.id);
      return { tests: c.tests, consoleErrors: c.externalConsoleErrors || [], windowErrors: env.windowErrors, browserIdle: env.browserIdle };
    }`)();
    const result = await runInAppTask({
      cli, execute, args: [drawingPath, { id, input: "mouse" }, template],
      timeoutMs: 180000, cleanupMs: 60000, onRequest: behaviorInputDriver(cli),
    });
    errors.push(...result.consoleErrors, ...splitWindowErrors(result.windowErrors).unexpected);
    unsettled.push(...result.browserIdle.filter(item => item.status !== "passed"));
    tests.push(...result.tests);
  }
  const failed = tests.filter(test => test.status !== "passed");
  if (failed.length || errors.length || unsettled.length) {
    const error = Error("Context menu validation failed: " + failed.map(test => test.testId).join(", "));
    error.evidence = tests;
    error.observations = { errors, unsettled };
    throw error;
  }
  assert.equal(tests.length, 4);
  return { id: "context-menu", status: "passed", tests };
}

async function exercise(c, env, context) {
  const { p, doc, win, check, click, input, key } = env;
  const nativeWindow = win.require("@electron/remote").getCurrentWindow();
  const minimized = nativeWindow.isMinimized();
  nativeWindow.restore();
  nativeWindow.show();
  nativeWindow.focus();
  if (minimized) c.defer(() => { if (!nativeWindow.isDestroyed()) nativeWindow.minimize(); });

  p.settings.disableContextMenu = false;
  for (const mode of ["full", "tray"])
    await c.case(`native:context-menu:${context}:${mode}`, ["P07", "P08"], async () => {
      p.settings.desktopUIMode = mode;
      const checkTouchToggle = context === "main" && mode === "full";
      p.settings.disableContextMenu = checkTouchToggle;
      const view = await env.openDrawing("Context menu " + mode);
      const api = view.excalidrawAPI;
      const menu = () => doc.querySelector(".context-menu");
      const item = id => menu()?.querySelector(`[data-testid="${id}"]`);
      const button = id => {
        const target = item(id);
        return target?.matches("button, [role=menuitem]") ? target : target?.querySelector("button");
      };
      const close = method => c.waitFor(() => !menu() && !api.getAppState().contextMenu, "context menu closes after " + method);
      const mouse = async (point, button) => {
        for (const type of ["mousePressed", "mouseReleased"])
          await input("Input.dispatchMouseEvent", { type, ...point, button, buttons: type === "mouseReleased" ? 0 : button === "right" ? 2 : 1, clickCount: 1 });
      };
      const viewportPoint = (x, y) => {
        const state = api.getAppState();
        return {
          x: (x + state.scrollX) * state.zoom.value + state.offsetLeft,
          y: (y + state.scrollY) * state.zoom.value + state.offsetTop,
        };
      };
      const open = async (x, y, expected) => {
        const point = viewportPoint(x, y);
        check(view.contentEl.contains(doc.elementFromPoint(point.x, point.y)), "Fixture point outside editor");
        await mouse(point, "right");
        await c.waitFor(() => button(expected), "visible menu action " + expected);
        check(menu().ownerDocument === doc, "Menu belongs to the wrong window");
      };
      const selected = () => Object.keys(api.getAppState().selectedElementIds);

      view.setUIMode(mode);
      await c.waitFor(() => view.contentEl.querySelector(".excalidraw")?.classList.contains("excalidraw--tray") === (mode === "tray"), "actual editor layout " + mode);
      api.updateScene({ appState: { selectedElementIds: {} }, captureUpdate: "NEVER" });
      try {
        if (checkTouchToggle) {
          check(api.getAppState().disableContextMenu, "A drawing without an override did not inherit the disabled default");
          check(app.commands.executeCommandById("obsidian-excalidraw-plugin:toggle-enable-context-menu"), "Context menu command was unavailable");
          await c.waitFor(() => !api.getAppState().disableContextMenu, "command enables the current drawing's context menu");
          api.setActiveTool({ type: api.getAppState().preferredSelectionTool.type });
          const point = viewportPoint(140, 115);
          await input("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...point, id: 1 }] });
          try {
            await c.waitFor(() => button("copyDrawingLink"), "long press opens the menu immediately after the command");
            check(p.settings.disableContextMenu, "Command changed the vault default");
          } finally {
            await input("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          }
          await key("Escape", "Escape", 27);
          await close("touch toggle");
        }
        await open(140, 115, "copyDrawingLink");
        const canvas = ["copyDrawingLink", "insertMarkdownImage", "insertCard", "insertAnyFile", "pasteCodeblock", "toggleMarkerFrames"];
        check(canvas.every(id => button(id)), "Missing host canvas action");
        check(!item("copyElementLink") && !item("drawingThumbnail"), "Canvas menu offers selection actions");
        check(item("copyDrawingLink").compareDocumentPosition(item("selectAll")) & win.Node.DOCUMENT_POSITION_FOLLOWING, "Host entries must precede editor actions");
        await key("Tab", "Tab", 9);
        await c.waitFor(() => doc.activeElement === button("copyDrawingLink"), "Tab reaches the first host action");
        const markers = api.getAppState().frameRendering.markerEnabled;
        await click(() => button("toggleMarkerFrames"));
        await close("marker toggle");
        await c.waitFor(() => api.getAppState().frameRendering.markerEnabled !== markers, "host action toggles markers");

        await open(230, 35, "copyElementLink");
        check(selected().join() === "menu-front", "Element context click did not select its target");
        check(!item("copyDrawingLink"), "Selection menu offers the canvas drawing link");
        check(menu().querySelectorAll('[data-testid="copyElementLink"]').length === 1, "Duplicate host and editor copy-link actions");
        check(button("arrange"), "Arrange submenu is missing");
        await click(() => button("arrange"));
        const sendToBack = () => doc.querySelector('.context-menu-submenu [data-testid="sendToBack"]');
        await c.waitFor(sendToBack, "Arrange offers Send to back");
        await click(sendToBack);
        await close("Send to back");
        check(api.getSceneElements()[0].id === "menu-front", "Send to back did not reorder the scene");

        await open(390, 1, "drawingThumbnail");
        await click(() => button("drawingThumbnail"));
        await close("set thumbnail");
        await c.waitFor(() => app.metadataCache.getFileCache(view.file)?.frontmatter?.["excalidraw-thumbnail"] === "Context frame", "host action writes frame thumbnail");
        await open(390, 1, "drawingThumbnail");
        await click(() => button("drawingThumbnail"));
        await close("clear thumbnail");
        await c.waitFor(() => !app.metadataCache.getFileCache(view.file)?.frontmatter?.["excalidraw-thumbnail"], "host action clears frame thumbnail");

        await open(230, 35, "copyElementLink");
        await key("Escape", "Escape", 27);
        await close("Escape");
        await open(230, 35, "copyElementLink");
        const interactive = view.contentEl.querySelector("canvas.interactive");
        const bounds = interactive.getBoundingClientRect();
        const outside = [0.2, 0.4, 0.8].map(fraction => ({
          x: Math.round(bounds.left + bounds.width * fraction),
          y: Math.round(bounds.top + bounds.height * 0.7),
        })).find(point => doc.elementFromPoint(point.x, point.y) === interactive);
        check(outside, "No uncovered canvas point outside the context menu");
        await mouse(outside, "left");
        await close("outside canvas click");

        const ellipse = () => api.getSceneElements().find(element => element.id === "menu-ellipse");
        check(ellipse().arc == null, "Legacy ellipse gained a pie slice during restore");
        await open(138, 30, "convertToPieSlice");
        await click(() => button("convertToPieSlice"));
        await close("convert to pie slice");
        await c.waitFor(() => ellipse().arc?.sweep > 0, "converted scene contains a pie slice");
        check(ellipse().customData?.legacyTextWrap, "Pie conversion lost legacy drawing metadata");
        view.setDirty();
        await c.waitFor(() => !view.isSaveInProgress() && !view.isSynchronizing, "pie save readiness");
        check((await view.saveWithOutcome()).status === "persisted", "Pie save was not acknowledged");
        const saved = await p.ea.getSceneFromFile(view.file);
        const savedPie = saved.elements.find(element => element.id === "menu-ellipse");
        check(savedPie?.arc?.sweep === ellipse().arc.sweep, "Pie geometry did not reach the drawing file");

        await open(140, 115, "stats");
        await click(() => button("stats"));
        await close("Statistics");
        await c.waitFor(() => {
          const stats = view.contentEl.querySelector(".exc-stats");
          return stats && stats.getBoundingClientRect().width > 0;
        }, "visible Statistics panel");
        api.selectElements([ellipse()]);
        await c.waitFor(() => {
          const sweep = view.contentEl.querySelector('#elementStats [data-testid="Sweep"] input');
          const start = view.contentEl.querySelector('#elementStats [data-testid="Start"] input');
          return Number(sweep?.value) === 35 && start;
        }, "Statistics shows sweep and start for the saved wedge");

        const blank = viewportPoint(140, 115);
        await mouse(blank, "left");
        await c.waitFor(() => selected().length === 0, "selection clears on the canvas");
        api.updateScene({ appState: { disableContextMenu: true }, captureUpdate: "NEVER" });
        await c.waitFor(() => api.getAppState().disableContextMenu, "drawing disables pointer menus");
        await input("Input.dispatchMouseEvent", { type: "mouseMoved", ...blank });
        await mouse(blank, "right");
        check(!menu(), "Right-click ignored the drawing's menu preference");
        await key("m", "KeyM", 77);
        await c.waitFor(() => button("copyDrawingLink"), "M opens the canvas menu despite pointer suppression");
        await key("Escape", "Escape", 27);
        await close("Escape after M");
        return { canvas, assertions: ["native selection, host marker and thumbnail actions, Arrange, dismissal, saved pie conversion, Statistics, and the M shortcut"] };
      } finally {
        api.updateScene({ appState: { contextMenu: null }, captureUpdate: "NEVER" });
      }
    });
}
