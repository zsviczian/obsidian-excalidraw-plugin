/** Registered commands in the owned native vault, with independent main/popout fixtures. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { collectBehaviorCases } from "./behaviorMatrix.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { runInAppTask } from "./inAppTask.mjs";

const contexts = ["main", "popout"];
export const commandOptimizationCaseIds = contexts.flatMap(context =>
  ["links", "markdown"].map(name => `native:command-optimization:${context}:${name}`));

export async function runCommandOptimizationScenario({ cli, drawingPath }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const execute = new Function(`return async function(c, path, context, template) {
    const env = await (${behaviorEnvironment.toString()})(c, path, context, template, ${completeConsoleErrors.toString()}, ${settleBrowserDiagnostics.toString()});
    (${collectBehaviorCases.toString()})(c);
    await (${exerciseCommands.toString()})(c, env, context.id);
    return { tests: c.tests, consoleErrors: c.externalConsoleErrors, windowErrors: env.windowErrors, browserIdle: env.browserIdle };
  }`)();
  const tests = [], consoleErrors = [], windowErrors = [], browserIdle = [];
  for (const id of contexts) {
    const result = await runInAppTask({ cli, execute, args: [drawingPath, { id, input: "mouse" }, template],
      timeoutMs: 120000, cleanupMs: 60000,
      onProgress: phase => { if (phase) process.stdout.write("Command checks: " + phase + "\n"); },
    });
    tests.push(...result.tests);
    consoleErrors.push(...result.consoleErrors);
    windowErrors.push(...result.windowErrors);
    browserIdle.push(...result.browserIdle);
  }
  assert.deepEqual(tests.map(test => test.testId), commandOptimizationCaseIds);
  const failed = tests.filter(test => test.status === "failed");
  if (failed.length) {
    const error = Error(failed.map(test => test.testId + " " + test.reason).join("\n"));
    error.evidence = tests;
    // All contexts returned through runInAppTask's verified cleanup.
    error.cleanupVerified = true;
    throw error;
  }
  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(splitWindowErrors(windowErrors).unexpected, []);
  assert.ok(browserIdle.length >= contexts.length && browserIdle.every(item => item.status === "passed"));
  return { id: "command-optimization", status: "passed", tests, consoleErrors, windowErrors, browserIdle };
}

async function exerciseCommands(c, env, context) {
  const { p, leaf, doc, win, check, prefix } = env;
  c.diagnostics = env.diagnostics;
  const focus = async () => {
    app.workspace.setActiveLeaf(leaf, { focus: true });
    win.focus();
    await c.waitFor(() => app.workspace.activeLeaf === leaf && leaf.view.containerEl.ownerDocument === doc, "active command owner");
  };
  const execute = id => app.commands.executeCommandById("obsidian-excalidraw-plugin:" + id);
  await c.case(`native:command-optimization:${context}:links`, ["P05"], async () => {
    p.settings.copyImageReference = {};
    const view = await env.openDrawing("Reference");
    const shape = view.getViewElements().find(element => element.type === "rectangle");
    check(shape, "Reference rectangle missing");
    const form = () => [...doc.querySelectorAll(".excalidraw-copy-image-reference")]
      .find(node => node.querySelector("code")?.textContent.includes(view.file.name));
    const cancel = () => [...form()?.querySelectorAll(".modal-button-container button") ?? []]
      .find(button => button.textContent === "Cancel")?.click();
    c.defer(cancel);
    for (const [command, kind] of [["insert-link-to-element-area", "area"], ["insert-link-to-element-area-clipped", "clippedarea"]]) {
      await focus();
      view.excalidrawAPI.updateScene({ appState: { selectedElementIds: { [shape.id]: true } }, captureUpdate: "NEVER", forceFlushSync: true });
      await c.waitFor(() => view.getViewSelectedElements(false).some(element => element.id === shape.id), "shape selection");
      check(execute(command), "Unavailable command " + command);
      await c.waitFor(() => form()?.querySelector("img")?.naturalWidth > 0, "live command preview");
      check(form().querySelector("code").textContent.includes(`#^${kind}=${shape.id}`), "Wrong area reference");
      cancel();
      await c.waitFor(() => !form(), "dismiss owned reference preview");
    }
    return { assertions: ["registered area and clipped-area commands rendered the selected shape in the originating window"] };
  });
  await c.case(`native:command-optimization:${context}:markdown`, ["P05"], async () => {
    Object.assign(p.settings, {
      openInAdjacentPane: context === "popout", openInMainWorkspace: false, compatibilityMode: false,
      templateFilePath: "", cropFolder: prefix, annotateFolder: prefix, annotatePreserveSize: true,
      cropPrefix: "cropped_", annotatePrefix: "annotated_", cropSuffix: "", annotateSuffix: "",
    });
    const source = app.vault.getFileByPath("Assets/Transparency.png");
    check(source, "Missing local PNG fixture");
    const paths = new Set();
    const claimDrawings = () => app.workspace.iterateAllLeaves(candidate => {
      if (paths.has(candidate.view?.file?.path)) env.owned.add(candidate);
    });
    c.defer(async () => {
      claimDrawings();
      await c.waitForCleanup(() => [...env.owned].every(({ view }) =>
        !view?.excalidrawAPI || !view.isPersistenceBusy()), "command output persistence before cleanup");
    });
    let adjacent, anchor;
    for (const crop of [true, false]) {
      const command = crop ? "crop-image" : "annotate-image";
      const path = prefix + "/" + (crop ? "cropped_" : "annotated_") + source.basename + ".md";
      paths.add(path);
      const text = `Before ![[${source.path}|sample]] after`;
      const note = await env.create(command + ".md", text);
      await leaf.setViewState({ type: "markdown", state: { file: note.path, mode: "source", source: true } });
      // Let Obsidian migrate the empty split before opening a drawing in it.
      // The command can then use its normal adjacent-pane route in this popout.
      if (context === "popout" && !adjacent) {
        adjacent = app.workspace.createLeafBySplit(leaf);
        env.owned.add(adjacent);
        await c.waitFor(() => adjacent.view?.containerEl.isConnected && adjacent.view.containerEl.ownerDocument === doc,
          "owned empty split in the source popout");
        anchor = await env.create("Destination.md", "Owned command destination");
      }
      if (adjacent) {
        await adjacent.openFile(anchor);
        check(adjacent.view.navigation && adjacent.view.containerEl.ownerDocument === doc, "Unavailable popout destination");
      }
      await focus();
      const markdown = leaf.view;
      check(markdown.file === note && markdown.getViewType() === "markdown", "Wrong command source");
      markdown.editor.setCursor({ line: 0, ch: 0 });
      check(markdown.editor.getValue() === text && !app.vault.getFileByPath(path), "Unexpected starting note or output");
      // These commands return void after scheduling creation. Await the actual write.
      execute(command);
      await c.waitFor(() => app.vault.getFileByPath(path) && markdown.editor.getValue() !== text, command + " note replacement");
      const file = app.vault.getFileByPath(path);
      const link = app.metadataCache.fileToLinktext(file, note.path, true);
      const expected = `Before ![[${link}|sample${crop ? "" : "|4"}]] after`;
      check(markdown.editor.getValue() === expected, "Wrong replacement for " + command + ": " + markdown.editor.getValue());
      await markdown.save();
      check(await app.vault.read(note) === expected, "Saved source differs from editor");
      let output;
      await c.waitFor(() => {
        claimDrawings();
        output = [...env.owned].find(candidate => candidate.view?.file === file);
        return output;
      }, "created drawing pane");
      check(output !== leaf && (!adjacent || output === adjacent), "Unexpected command destination");
      try {
        await env.ready(output);
      } catch (error) {
        const view = output.view;
        c.caseTrace = { command, file: view?.file?.path, owner: view?.containerEl?.ownerDocument === doc,
          loaded: view?.isLoaded, justLoaded: view?.semaphores?.justLoaded, unloading: view?.semaphores?.viewunload,
          migrating: view?.semaphores?.windowMigrating, busy: view?.isPersistenceBusy?.() };
        throw error;
      }
      const view = output.view;
      check(view.file === file && view.ownerDocument === doc && view.containerEl.ownerDocument === doc,
        "Generated drawing opened outside the source window");
      const scene = await p.ea.getSceneFromFile(file);
      const images = scene.elements.filter(element => element.type === "image" && !element.isDeleted);
      check(images.length === 1 && images[0].locked, "Expected one locked image");
      check((await app.vault.read(file)).includes(images[0].fileId + ": [[" + source.path + "]]"), "Wrong image source on disk");
      const frame = scene.elements.find(element => element.type === "frame");
      check(crop ? frame && images[0].frameId === frame.id : !frame, "Unexpected crop frame");
      check(!!app.metadataCache.getFileCache(file)?.frontmatter?.["excalidraw-mask"] === crop, "Unexpected mask flag");
      // The next command reuses this popout pane. Finish any pending write
      // while the first drawing is still mounted and owns its file.
      await c.waitFor(() => !view.isPersistenceBusy(), "command output persistence");
      check(output.view === view && view.file === file && !view.isClosingOrMigrating(), "Drawing owner changed");
      if (view.isDirty()) check((await view.saveWithOutcome()).status === "persisted", "Command output save failed");
    }
    return { assertions: ["registered crop and annotation commands generated the intended drawing and persisted the exact source line",
      "mask frame, locked image, source reference and preserved PNG width matched on disk"] };
  });
}
