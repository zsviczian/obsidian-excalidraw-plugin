/** Focused #3042 metadata, thumbnail rendering, source controls and navigation. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";
import { exerciseDrawingImagePreview } from "./drawingImagePreview.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver, collectBehaviorCases } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";

const kinds = ["metadata", "navigation", "previews", "controls", "outer-padding", "scene-images"];
export const frameSemanticsCaseIds = ["main", "popout"].flatMap(context => kinds.map(kind => `native:frames:${context}:${kind}`)).concat("native:frames:settings-reload");
export const frameSemanticsDeviceCaseIds = ["phone", "tablet"].flatMap(context => kinds.map(kind => `native:frames:${context}:${kind}`));

export async function runFrameSemanticsScenario({ cli, drawingPath, contexts = ["main", "popout"], inputMode = "mouse", viewportScale = 1 }) {
  let template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const scene = JSON.parse(template.match(/```json\n([\s\S]*?)\n```/)[1]), base = scene.elements[0];
  scene.elements = [
    { ...base, id: "frame-main", type: "frame", name: "Main, α", width: 200, height: 120, index: "a0", customData: undefined },
    { ...base, id: "inside", x: 20, y: 20, width: 60, height: 40, frameId: "frame-main", index: "a1", backgroundColor: "#00ff00" },
    { ...base, id: "frame-marker", type: "frame", frameRole: "marker", name: "Marker,padding=50", x: 300, width: 100, height: 160, index: "a2" },
    { ...base, id: "marker-ink", x: 301, y: 1, width: 35, height: 30, backgroundColor: "#1971c2", fillStyle: "solid", index: "a2V" },
    { ...base, id: "frame-unnamed", type: "frame", name: null, x: 500, index: "a3" },
    { ...base, id: "frame-literal", type: "frame", name: "Frame", x: 650, index: "a4" },
    { ...base, id: "outside-crop", x: 210, y: 20, width: 10, height: 10, backgroundColor: "#ff0000", index: "a4V" },
    { ...base, id: "outside", x: 900, y: 300, index: "a5" },
  ];
  template = template.replace(/```json\n[\s\S]*?\n```/, "```json\n" + JSON.stringify(scene, null, 2) + "\n```");
  const tests = [], consoleErrors = [], windowErrors = [], browserIdle = [];
  for (const id of contexts) {
    const execute = new Function(`return async function(c,path,context,template,modifier){
      const env=await (${behaviorEnvironment.toString()})(c,path,context,template,${completeConsoleErrors.toString()},${settleBrowserDiagnostics.toString()});
      c.diagnostics=env.diagnostics;
      (${collectBehaviorCases.toString()})(c);
      await (${exercise.toString()})(c,env,template,modifier,context.id,(${exerciseDrawingImagePreview.toString()}));
      return {tests:c.tests,consoleErrors:c.externalConsoleErrors||[],windowErrors:env.windowErrors,browserIdle:env.browserIdle};
    }`)();
    const result = await runInAppTask({ cli, execute, args: [drawingPath, { id, input: inputMode }, template, process.platform === "darwin" ? 4 : 2],
      timeoutMs: 240000, cleanupMs: 60000, onRequest: behaviorInputDriver(cli, viewportScale),
      onProgress: phase => { if (phase) process.stdout.write("Frames: " + phase + "\n"); },
    });
    tests.push(...result.tests); consoleErrors.push(...result.consoleErrors); windowErrors.push(...result.windowErrors); browserIdle.push(...result.browserIdle);
  }
  if (contexts.includes("main")) {
    const result = await runInAppTask({ cli, execute: reloadSettings, args: [], timeoutMs: 90000, cleanupMs: 60000 });
    tests.push(...result.tests);
  }
  assert.equal(consoleErrors.length, 0); assert.equal(splitWindowErrors(windowErrors).unexpected.length, 0);
  assert.ok(browserIdle.every(item => item.status === "passed"));
  if (tests.some(test => test.status !== "passed")) {
    const error = Error("Focused frame cases failed: " + tests.filter(test => test.status !== "passed").map(test => test.testId).join(", "));
    error.evidence = tests; throw error;
  }
  return { id: "frame-semantics", status: "passed", tests, consoleErrors, windowErrors, browserIdle };
}

async function reloadSettings(c) {
  await c.case("native:frames:settings-reload", ["P01", "P02"], async () => {
    const id = "obsidian-excalidraw-plugin", old = app.plugins.plugins[id], key = "__framePolicyFutureSetting";
    const original = old.settings.thumbnailRenamePolicy;
    const settingsPath = app.vault.configDir + "/plugins/" + id + "/data.json";
    c.defer(async () => {
      if (!app.plugins.plugins[id]) await app.plugins.enablePlugin(id);
      await c.waitForCleanup(() => app.plugins.plugins[id]?.isReady, "restored plugin readiness");
      const live = app.plugins.plugins[id]; live.settings.thumbnailRenamePolicy = original; delete live.settings[key]; await live.saveSettings();
    });
    old.settings.thumbnailRenamePolicy = "ask"; old.settings[key] = { zero: 0, enabled: false };
    await old.saveSettings();
    const before = JSON.parse(await app.vault.adapter.read(settingsPath));
    if (before.thumbnailRenamePolicy !== "ask" || before[key]?.enabled !== false) throw Error("policy not persisted before unload");
    await app.plugins.disablePlugin(id); await app.plugins.enablePlugin(id);
    await c.waitFor(() => app.plugins.plugins[id]?.isReady, "replacement plugin readiness");
    const live = app.plugins.plugins[id], after = JSON.parse(await app.vault.adapter.read(settingsPath));
    if (live === old || live.settings.thumbnailRenamePolicy !== "ask" || live.settings[key]?.zero !== 0 || live.settings[key]?.enabled !== false || after.thumbnailRenamePolicy !== "ask") throw Error("reload lost non-default policy or unknown settings");
    return { assertions: ["non-default rename policy saved on disk", "actual unload/startup creates new plugin instance", "new policy and unknown zero/false settings survive on disk and in memory"] };
  });
  return { tests: c.tests };
}

async function exercise(c, env, template, modifier, context, sceneExercise) {
  const { p, leaf, doc, win, check, click, key } = env;
  const nativeWindow = win.require("@electron/remote").getCurrentWindow();
  const minimized = nativeWindow.isMinimized(); nativeWindow.restore(); nativeWindow.show(); nativeWindow.focus();
  if (minimized) c.defer(() => { if (!nativeWindow.isDestroyed()) nativeWindow.minimize(); });
  let view = await env.openDrawing("Frames", { "excalidraw-thumbnail": "Main, α", "excalidraw-export-padding": 0, "retained-property": "untouched" });
  const drawing = view.file;
  const customData = () => JSON.stringify(view.getViewElements().filter(element => element.type === "frame").map(element => [element.id, element.customData]).sort((a, b) => a[0].localeCompare(b[0])));
  const yaml = async () => p.ea.obsidian.parseYaml((await app.vault.read(drawing)).match(/^---\n([\s\S]*?)\n---/)[1]);
  const thumbnailIs = async name => {
    const property = (await yaml())["excalidraw-thumbnail"];
    c.caseTrace = { ...c.caseTrace, thumbnail: { property, tracked: view.frameThumbnail.tracked, patch: !!view.frameThumbnail.patch, running: view.frameThumbnail.running, scene: view.getViewElements().filter(element => element.type === "frame").map(element => [element.id, element.name]) } };
    return property === name;
  };
  const rename = name => {
    const api = view.excalidrawAPI;
    api.updateScene({ elements: api.getSceneElements().map(element => element.id === "frame-main" ? { ...element, name, version: element.version + 1, versionNonce: element.versionNonce + 1 } : element), captureUpdate: "IMMEDIATELY" });
  };
  await c.case(`native:frames:${context}:metadata`, ["P02", "P05"], async () => {
    view.setDirty(); await view.forceSave(true, true);
    const originalCustomData = customData();
    check(JSON.stringify((await yaml())["excalidraw-anchors"]) === JSON.stringify(["Main, α", "Marker,padding=50", "Frame"]), "actual frame names not saved as ordered YAML list");
    check((await yaml())["retained-property"] === "untouched", "unrelated YAML changed");
    check(await view.frameThumbnail.setThumbnail("Marker,padding=50"), "marker thumbnail write failed");
    check((await yaml())["excalidraw-thumbnail"] === "Marker,padding=50", "thumbnail name parsed as padding");
    await view.zoomToElementId("frame-main", false);
    const state = view.excalidrawAPI.getAppState(), x = (100 + state.scrollX) * state.zoom.value + state.offsetLeft, y = state.scrollY * state.zoom.value + state.offsetTop + 1;
    await env.input("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "right", buttons: 2, clickCount: 1 });
    await env.input("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "right", buttons: 0, clickCount: 1 });
    await c.waitFor(() => doc.querySelector('[data-testid="drawingThumbnail"] button'), "selected frame thumbnail context action");
    const action = doc.querySelector('[data-testid="drawingThumbnail"] button');
    check(action.title.includes("excalidraw-thumbnail"), "thumbnail context help absent"); await click(action);
    await c.waitFor(async () => (await yaml())["excalidraw-thumbnail"] === "Main, α", "context action saves exact frame name");
    p.settings.thumbnailRenamePolicy = "always"; await p.saveSettings();
    rename("Renamed, β");
    await c.waitFor(() => thumbnailIs("Renamed, β"), "rename policy saves YAML");
    rename("Main, α");
    await c.waitFor(() => thumbnailIs("Main, α"), "reverted frame name saves YAML");
    check(customData() === originalCustomData, "thumbnail changed scene metadata: " + originalCustomData + " -> " + customData());
    view = await env.saveReopen(view);
    check((await yaml())["excalidraw-thumbnail"] === "Main, α", "thumbnail lost after reopen");
    p.settings.autoexportSVG = true; p.settings.autoexportPNG = true; p.settings.displayExportedImageIfAvailable = true;
    view.setDirty(); await view.forceSave(true, true);
    const exportBase = drawing.path.slice(0, -3);
    await c.waitFor(() => app.vault.getFileByPath(exportBase + ".svg") && app.vault.getFileByPath(exportBase + ".png"), "full-scene autoexports created");
    const svg = new win.DOMParser().parseFromString(await app.vault.read(app.vault.getFileByPath(exportBase + ".svg")), "image/svg+xml").documentElement;
    check(svg.viewBox.baseVal.width > 900, "SVG autoexport inherited thumbnail crop");
    const png = new win.Blob([await app.vault.readBinary(app.vault.getFileByPath(exportBase + ".png"))], { type: "image/png" }), url = win.URL.createObjectURL(png);
    try { const image = new win.Image(); image.src = url; await image.decode(); check(image.naturalWidth / image.naturalHeight > 2, "PNG autoexport inherited thumbnail crop"); } finally { win.URL.revokeObjectURL(url); }
    p.settings.autoexportSVG = false; p.settings.autoexportPNG = false;
    return { assertions: ["regular, marker and literal Frame names form an ordered YAML list; unnamed excluded", "unrelated YAML survives", "exact marker name with padding-looking suffix round trips", "always policy follows rename and revert", "no thumbnail customData", "save/reopen retains metadata"] };
  });
  await c.case(`native:frames:${context}:navigation`, ["P02"], async () => {
    const api = view.excalidrawAPI, mode = api.getAppState().viewModeEnabled;
    api.toggleSidebar({ name: "default", tab: "search", force: true });
    await c.waitFor(() => view.contentEl.querySelector('.layer-ui__search-inputWrapper input'), "Search input opens");
    const search = view.contentEl.querySelector('.layer-ui__search-inputWrapper input'); await click(search);
    await key("a", "KeyA", 65, modifier);
    await env.input("Input.insertText", { text: "retained needle" });
    await c.waitFor(() => search.value === "retained needle", "Search sentinel entered");
    const before = search.value, scene = JSON.stringify(api.getSceneElements());
    app.commands.executeCommandById("obsidian-excalidraw-plugin:navigate-to-frame");
    await c.waitFor(() => doc.querySelector(".prompt .suggestion-item"), "frame fuzzy picker opens in owner window");
    const items = [...doc.querySelectorAll(".prompt .suggestion-item")];
    check(items.length === 4 && items.some(item => item.textContent.includes("frame-unnamed")), "navigator omitted unnamed frame");
    await click(items.find(item => item.textContent.includes("Marker,padding=50")));
    await c.waitFor(() => !doc.querySelector(".prompt"), "frame picker closes");
    check(api.getAppState().viewModeEnabled === mode, "navigation changed drawing mode");
    check(JSON.stringify(api.getSceneElements()) === scene, "navigation mutated scene");
    check(search.value === before, "navigation changed Search text");
    check(api.getAppState().selectedElementIds["frame-marker"], "existing navigation did not select target frame");
    api.toggleSidebar({ name: "default", tab: "search", force: false });
    return { assertions: ["owner-window fuzzy picker contains regular, marker and unnamed frames", "native selection navigates to marker ID", "editing mode, scene and Search text unchanged"] };
  });
  // Give the last toolbar room to scroll clear of the mobile menu.
  const tail = app.isMobile ? "\n".repeat(16) : "";
  const note = await env.create("Embeds.md", `![[${drawing.path}|240]]\n\n![[${drawing.path}#^frame=|240]]\n\n![[${drawing.path}#^frame=frame-marker,padding=0|240]]\n\n${tail}End`);
  const readingNote = await env.create("Reading.md", `![[${drawing.path}|240]]\n\nEnd`);
  const root = () => [...leaf.view.contentEl.querySelectorAll(leaf.view.getMode?.() === "preview" ? ".markdown-preview-view" : ".markdown-source-view")].find(element => element.getBoundingClientRect().height > 0 && !element.closest(".internal-embed"));
  const images = () => [...root()?.querySelectorAll(".excalidraw-embedded-img") || []];
  const decoded = image => image.getBoundingClientRect().height > 0 && (image.tagName !== "IMG" || image.complete && image.naturalWidth > 0);
  const open = async mode => {
    if (leaf.view === view) view.exitFullscreen();
    await leaf.setViewState({ type: "empty", state: {} });
    await leaf.setViewState({ type: "markdown", state: { file: mode === "preview" ? readingNote.path : note.path, mode, source: false } });
    app.workspace.setActiveLeaf(leaf, { focus: true }); win.focus();
    if (mode === "source") leaf.view.editor.setCursor({ line: leaf.view.editor.lastLine(), ch: 0 });
    await c.waitFor(() => {
      if (mode === "preview" && root()) root().scrollTop = 0;
      c.caseTrace = { ...c.caseTrace, format: p.settings.previewImageType, mode, images: images().map(image => ({ tag: image.tagName, bounds: image.getBoundingClientRect().toJSON(), html: image.outerHTML.slice(0, 300) })) };
      return images().length === (mode === "preview" ? 1 : 3) && images().every(decoded);
    }, mode + " thumbnail images decoded");
  };
  const ratio = image => {
    if (image.tagName === "IMG") return image.naturalWidth / image.naturalHeight;
    const svg = image.tagName.toLowerCase() === "svg" ? image : image.querySelector("svg");
    return svg.viewBox.baseVal.width / svg.viewBox.baseVal.height;
  };
  await c.case(`native:frames:${context}:previews`, ["P05"], async () => {
    for (const type of ["SVG", "SVGIMG", "PNG"]) {
      p.settings.previewImageType = type;
      await open("source");
      check(Math.abs(ratio(images()[0]) - 200 / 120) < .01, type + " implicit thumbnail crop differs from frame rectangle");
      check(ratio(images()[1]) > 2, type + " explicit whole scene retained thumbnail crop");
      check(ratio(images()[2]) < 1, type + " explicit marker reference ignored");
      await open("preview");
      check(Math.abs(ratio(images()[0]) - 200 / 120) < .01, type + " Reading preview ignored thumbnail");
    }
    await app.fileManager.processFrontMatter(drawing, fm => { fm["excalidraw-thumbnail"] = "Missing frame"; });
    await open("source");
    check(ratio(images()[0]) > 2, "manual stale YAML did not fall back to full scene");
    await app.fileManager.processFrontMatter(drawing, fm => { fm["excalidraw-thumbnail"] = "Main, α"; });
    await open("source");
    check(Math.abs(ratio(images()[0]) - 200 / 120) < .01, "manual YAML edit did not invalidate cached preview");
    const { Component, MarkdownRenderer } = p.ea.obsidian, component = new Component(); component.load();
    const hover = doc.body.createDiv({ cls: "hover-popover markdown-preview-view" });
    try {
      await MarkdownRenderer.render(app, `![[${drawing.path}]]`, hover, note.path, component);
      await c.waitFor(() => hover.querySelector(".excalidraw-embedded-img") && decoded(hover.querySelector(".excalidraw-embedded-img")), "hover thumbnail decodes");
      check(Math.abs(ratio(hover.querySelector(".excalidraw-embedded-img")) - 200 / 120) < .01, "hover ignored thumbnail");
      hover.empty();
      await MarkdownRenderer.render(app, `![[${drawing.path}#^clippedframe=Marker,padding%3D50,padding=0]]`, hover, note.path, component);
      await c.waitFor(() => {
        const image = hover.querySelector(".excalidraw-embedded-img");
        return image && decoded(image) && Math.abs(ratio(image) - 100 / 160) < .01;
      }, "rendered Markdown uses the escaped marker name and exact viewport");
    } finally { component.unload(); hover.remove(); }
    const ea = p.ea.getAPI();
    try {
      const id = await ea.addImage(0, 0, drawing, false, false), element = ea.getElement(id);
      check(Math.abs(element.width / element.height - 200 / 120) < .01, "nested drawing ignored thumbnail");
      ea.reset();
      const svg = await ea.createSVG(drawing.path);
      check(svg.viewBox.baseVal.width > 900, "ordinary full-scene export inherited thumbnail crop");

      const options = { sourcePath: note.path, document: doc, format: "svg", inlineFonts: false };
      const render = (link, overrides) => ea.renderMarkdownDrawingEmbed(link, { ...options, ...overrides });
      const thumbnail = await render(`![[${drawing.name}|240x144]]`);
      check(thumbnail?.kind === "svg" && thumbnail.file === drawing && thumbnail.svg.ownerDocument === doc, "EA embed lost file, format or owner document");
      check(thumbnail.width === "240" && thumbnail.height === "144", "EA embed lost authored dimensions");
      check(thumbnail.svg.viewBox.baseVal.width === 200 && thumbnail.svg.viewBox.baseVal.height === 120,
        `EA thumbnail dimensions: ${thumbnail.svg.getAttribute("viewBox")}`);
      const whole = await render(`![[${drawing.path}#^frame=]]`);
      check(whole?.kind === "svg" && whole.svg.viewBox.baseVal.width > 900, "EA whole-scene override retained thumbnail");
      const clipped = await render(`${drawing.path}#^clippedframe=frame-main,padding=10`);
      check(clipped?.kind === "svg" && clipped.svg.viewBox.baseVal.width === 220 &&
        clipped.svg.viewBox.baseVal.height === 140, `EA clipped-frame dimensions: ${clipped?.svg?.getAttribute("viewBox")}`);
      for (const selection of ["area=inside", "group=inside", "frame=frame-marker"]) {
        const region = await render(`${drawing.path}#^${selection}`);
        check(region?.kind === "svg" && region.svg.viewBox.baseVal.width > 0 &&
          region.svg.viewBox.baseVal.width < 200, `EA region ignored ${selection}: ${region?.svg?.getAttribute("viewBox")}`);
      }
      const markerLink = drawing.path + "#^frame=frame-marker,padding=0";
      const markerAlias = drawing.path + "#^clippedframe=Marker,padding%3D50,padding=0";
      for (const link of [markerLink, markerAlias]) {
        const svg = (await render(link))?.svg;
        check(svg?.getAttribute("viewBox") === "0 0 100 160" && svg.outerHTML.includes("#1971c2"),
          "both marker reference types must render the same exact viewport and visible artwork");
        const png = (await render(link, { format: "png", scale: 1 }))?.png;
        const bitmap = await win.createImageBitmap(png);
        const canvas = doc.createElement("canvas");
        canvas.width = bitmap.width; canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d");
        try {
          ctx.drawImage(bitmap, 0, 0);
          const [red, green, blue, alpha] = ctx.getImageData(5, 5, 1, 1).data;
          check(bitmap.width === 100 && bitmap.height === 160 && red === 25 && green === 113 && blue === 194 && alpha === 255,
            "marker artwork should start at its authored vertical offset in PNG");
        } finally { bitmap.close(); canvas.width = 0; }
      }
      const raster = await render(`![240x144](${encodeURI(drawing.name)})`, { format: "png", scale: 2 });
      const pngHeader = raster?.kind === "png" && new DataView(await raster.png.slice(0, 24).arrayBuffer());
      check(pngHeader && pngHeader.getUint32(16) === 400 && pngHeader.getUint32(20) === 240 && raster.width === "240", "EA PNG lost thumbnail bounds or scale");
      const abort = new AbortController(); abort.abort();
      check(await render(drawing.path, { signal: abort.signal }).catch(error => error.name) === "AbortError", "EA ignored cancellation");

      try {
        await app.fileManager.processFrontMatter(drawing, fm => { fm["excalidraw-open-md"] = true; });
        await c.waitFor(() => app.metadataCache.getFileCache(drawing)?.frontmatter?.["excalidraw-open-md"], "EA Markdown opening preference");
        check((await render(`![[${drawing.name}]]`))?.kind === "svg", "EA open-md preference incorrectly changed the embed side");
        await app.fileManager.processFrontMatter(drawing, fm => { fm["excalidraw-embed-md"] = true; });
        await c.waitFor(() => app.metadataCache.getFileCache(drawing)?.frontmatter?.["excalidraw-embed-md"], "EA Markdown-side metadata");
        const markdown = await render(`![[${drawing.name}]]`);
        check(markdown?.kind === "markdown" && markdown.file === drawing && markdown.subpath === "", "EA ignored Markdown-side preference");
        const explicit = await render("![[#^as-image,padding=8]]", { sourcePath: drawing.path });
        check(explicit?.kind === "svg" && explicit.svg.viewBox.baseVal.width === 216 && explicit.svg.viewBox.baseVal.height === 136,
          `EA self-image dimensions: ${explicit?.svg?.getAttribute("viewBox")}`);
        const heading = await render("![[#Notes]]", { sourcePath: drawing.path });
        check(heading?.kind === "markdown" && heading.subpath === "#Notes", "EA lost same-note text reference");
      } finally {
        await app.fileManager.processFrontMatter(drawing, fm => { delete fm["excalidraw-open-md"]; delete fm["excalidraw-embed-md"]; });
        await c.waitFor(() => !app.metadataCache.getFileCache(drawing)?.frontmatter?.["excalidraw-embed-md"], "EA Markdown-side metadata restored");
      }
    } finally { ea.destroy(); }
    return { assertions: ["PNG, SVG image and native SVG use strict implicit frame bounds in Live Preview and Reading", "empty frame means whole scene and explicit marker overrides default", "hover and nested drawing use thumbnail", "ordinary SVG export remains whole scene", "EA renders authored SVG and scaled PNG bounds in the caller document", "EA resolves Markdown-side references, explicit self-images, and cancellation"] };
  });
  await c.case(`native:frames:${context}:controls`, ["P02", "P05"], async () => {
    p.settings.previewImageType = "SVG"; await open("source");
    const drawingBytes = await app.vault.read(drawing);
    const frames = () => [...root().querySelectorAll(".excalidraw-embed-controls-frame")];
    await c.waitFor(() => frames().length === 3, "frame toolbars bound");
    const source = leaf.view.editor.getValue();
    const picker = frames()[1].querySelector('[data-excalidraw-embed-action="frame"]');
    check(picker?.querySelector(".lucide-scan-eye"), "frame picker does not use scan-eye");
    picker.focus(); await click(picker);
    await c.waitFor(() => doc.querySelector(".menu .menu-item"), "frame dropdown opens");
    const items = [...doc.querySelectorAll(".menu .menu-item")];
    check(items.length === 6 && items.some(item => item.textContent.includes("frame-unnamed")), "frame menu omitted defaults or unnamed");
    await click(items.find(item => item.textContent.includes("Marker,padding=50")));
    const changed = source.replace("#^frame=|240", "#^frame=Marker,padding%3D50|240");
    await c.waitFor(() => leaf.view.editor.getValue() === changed &&
      frames()[1]?.querySelector("svg.excalidraw-svg")?.outerHTML.includes("#1971c2"),
      "frame picker writes and renders the selected name, including a padding-like suffix");
    leaf.view.editor.cm.focus(); await key("z", "KeyZ", 90, modifier);
    await c.waitFor(() => leaf.view.editor.getValue() === source, "frame picker single undo");
    await c.waitFor(() => frames()[2]?.querySelector('[data-excalidraw-embed-action="padding"]'), "frame padding control");
    const frameAction = () => frames()[2]?.querySelector('[data-excalidraw-embed-action="frame"]');
    frameAction().focus({ preventScroll: true });
    if (app.isMobile) {
      // Leave space for both the fixed note header and the native bottom sheet.
      const scroller = leaf.view.editor.cm.scrollDOM;
      frameAction().scrollIntoView({ block: "center", inline: "nearest" });
      scroller.scrollTop += scroller.clientHeight / 4;
    }
    await click(frameAction);
    await c.waitFor(() => doc.querySelector(".menu .menu-item"), "frame menu is open before changing tools");
    const areaAction = () => frames()[2]?.querySelector('[data-excalidraw-embed-action="padding"]');
    // A mobile bottom sheet can own every point outside its menu. Tap its
    // real backdrop over Area and verify that the tap did not pass through.
    const modalSheet = app.isMobile && doc.querySelector(".suggestion-bg");
    if (modalSheet) {
      const rect = areaAction().getBoundingClientRect();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      await c.waitFor(() => doc.elementFromPoint(x, y) === modalSheet, "mobile frame sheet covers Area");
      await env.input("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
      await env.input("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await c.waitFor(() => !doc.querySelector(".menu .menu-item") && !modalSheet.isConnected, "mobile frame sheet dismissed");
      check(!doc.querySelector(".excalidraw-embed-padding-popover") && leaf.view.editor.getValue() === source,
        "dismissing the mobile frame sheet activated an underlying control");
    }
    areaAction().focus({ preventScroll: true });
    await click(areaAction);
    await c.waitFor(() => !doc.querySelector(".menu .menu-item") &&
      doc.querySelector(".excalidraw-embed-padding-popover input"), modalSheet
        ? "one tap opens Area after the mobile sheet closes"
        : "one click dismisses the frame menu and opens Area settings");
    await key("Home", "Home", 36); await key("ArrowUp", "ArrowUp", 38);
    await c.waitFor(() => frames()[2].querySelector(".excalidraw-embed-padding-preview svg"), "frame padding export preview");
    await key("Escape", "Escape", 27);
    check(leaf.view.editor.getValue() === source, "canceling frame padding changed source");
    for (const clipped of [true, false]) {
      const trigger = frames()[2].querySelector('[data-excalidraw-embed-action="frame"]');
      trigger.focus(); await click(trigger);
      const option = () => [...doc.querySelectorAll(".menu .menu-item")].find(item => item.textContent.includes("Clip to frame"));
      await c.waitFor(option, "explicit frame offers a Clip to frame checkbox");
      await click(option());
      const expected = clipped ? source.replace("#^frame=frame-marker", "#^clippedframe=frame-marker") : source;
      await c.waitFor(() => leaf.view.editor.getValue() === expected &&
        frames()[2]?.querySelector('[data-excalidraw-embed-action="frame"]'), "frame clipping switches only the explicit reference");
    }
    for (const byName of [true, false]) {
      const trigger = frames()[2].querySelector('[data-excalidraw-embed-action="frame"]');
      trigger.focus(); await click(trigger);
      const option = () => [...doc.querySelectorAll(".menu .menu-item")].find(item => item.textContent.includes("Reference by name"));
      await c.waitFor(option, "named frame offers the name or ID switch");
      await click(option());
      const expected = byName ? source.replace("#^frame=frame-marker", "#^frame=Marker,padding%3D50") : source;
      await c.waitFor(() => leaf.view.editor.getValue() === expected &&
        frames()[2]?.querySelector("svg.excalidraw-svg")?.outerHTML.includes("#1971c2"), "both address modes resolve to the same marker");
    }
    await leaf.view.save();
    check(await app.vault.read(drawing) === drawingBytes, "embed controls mutated destination drawing");
    check((await yaml())["excalidraw-thumbnail"] === "Main, α", "embed frame picker changed drawing thumbnail");
    return { assertions: ["scan-eye dropdown has defaults and all frames including unnamed", "marker selection uses its name and can switch to ID", "only owning occurrence changes with one Undo", modalSheet ? "backdrop dismisses mobile sheet without pass-through, one tap opens Area" : "one click switches from frame picker to Area settings", "frame padding preview and cancel leave source unchanged", "destination thumbnail unchanged"] };
  });
  await c.case(`native:frames:${context}:outer-padding`, ["P02","P05"], async () => {
    const outer = await env.create("Outer-padding.md", `![[${drawing.path}#^as-image,padding=0|200]]\n\n![[${drawing.path}#^as-image,padding=30|200]]\n\n![[${drawing.path}#^frame=,padding=30|200]]\n\nEnd`);
    for(const type of ["SVG","SVGIMG","PNG"]){
      p.settings.previewImageType=type;await leaf.setViewState({type:"empty",state:{}});
      await leaf.setViewState({type:"markdown",state:{file:outer.path,mode:"source",source:false}});
      app.workspace.setActiveLeaf(leaf,{focus:true});leaf.view.editor.setCursor({line:leaf.view.editor.lastLine(),ch:0});
      await c.waitFor(()=>images().length===3&&images().every(decoded),"outer padding images decoded");
      check(Math.abs(ratio(images()[0])-200/120)<.01,type+" zero padding changed frame bounds");
      check(Math.abs(ratio(images()[1])-260/180)<.01,type+" thumbnail outer padding dimensions incorrect: "+ratio(images()[1]));
      check(ratio(images()[2])>2,type+" padded whole-scene became a thumbnail");
      const image=images()[1], svg=image.querySelector("svg");
      const source=svg?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg.outerHTML):image.src;
      const pixels=await env.decode(source);
      check(pixels.green>0&&pixels.red===0,type+" outer padding revealed the red element outside the frame");
    }
    return {assertions:["default-thumbnail and explicit whole-scene padding persist independently", "all three render formats add the requested outer dimensions", "frame contents remain clipped; outer padding never reveals neighboring elements"]};
  });
  await c.case(`native:frames:${context}:scene-images`, ["P02","P05"], () => sceneExercise(c,env,template,drawing,context,modifier));

}
