/** Focused #3039/#3040 rendering and source-owned area padding, in real Obsidian. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver, collectBehaviorCases } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";

export const embedRegressionCaseIds = ["main", "popout"].flatMap(context => ["relative", "detached", "padding", "arrow-area", "area-viewport", "markdown-height", "markdown-paste", "local-font"].map(kind => `native:embed-regressions:${context}:${kind}`));

export async function runEmbedRegressionsScenario({ cli, drawingPath }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  // Synthetic CFF OpenType fixture. The browser can draw A, but hhea ascender and descender are zero.
  const font = readFileSync(new URL("../../../tests/fixtures/local-font-zero-height.otf", import.meta.url)).toString("base64");
  const tests = [], consoleErrors = [], windowErrors = [], browserIdle = [];
  for (const id of ["main", "popout"]) {
    const execute = new Function(`return async function(c,path,context,template,modifier,font){
      const env=await (${behaviorEnvironment.toString()})(c,path,context,template,${completeConsoleErrors.toString()},${settleBrowserDiagnostics.toString()});
      (${collectBehaviorCases.toString()})(c);
      await (${exercise.toString()})(c,env,template,modifier,context.id,font);
      return {tests:c.tests,consoleErrors:c.externalConsoleErrors||[],windowErrors:env.windowErrors,browserIdle:env.browserIdle};
    }`)();
    const result = await runInAppTask({ cli, execute, args: [drawingPath, { id, input: "mouse" }, template, process.platform === "darwin" ? 4 : 2, font],
      timeoutMs: 180000, cleanupMs: 60000, onRequest: behaviorInputDriver(cli),
      onProgress: phase => { if (phase) process.stdout.write("Embed regressions: " + phase + "\n"); },
    });
    tests.push(...result.tests); consoleErrors.push(...result.consoleErrors); windowErrors.push(...result.windowErrors); browserIdle.push(...result.browserIdle);
  }
  assert.equal(consoleErrors.length, 0); assert.equal(splitWindowErrors(windowErrors).unexpected.length, 0);
  assert.ok(browserIdle.every(item => item.status === "passed"));
  const failed = tests.filter(test => test.status === "failed");
  if (failed.length) {
    const error = new Error("Editor and embed regressions failed: " + failed.map(test => test.testId).join(", "));
    error.evidence = tests;
    throw error;
  }
  return { id: "drawing-embed-regressions", status: "passed", tests, consoleErrors, windowErrors, browserIdle };
}

async function exercise(c, env, template, modifier, context, font) {
  const { p, leaf, doc, win, create, check, click, key } = env;
  const nativeWindow = win.require("@electron/remote").getCurrentWindow();
  const minimized = nativeWindow.isMinimized();
  nativeWindow.restore(); nativeWindow.show(); nativeWindow.focus();
  if (minimized) c.defer(() => { if (!nativeWindow.isDestroyed()) nativeWindow.minimize(); });
  await app.vault.createFolder(env.prefix + "/assets/deep");
  await app.vault.createFolder(env.prefix + "/notes");
  const drawing = await create("assets/deep/Region.excalidraw.md", template);
  await c.waitFor(() => p.isExcalidrawFile(drawing), "relative drawing metadata");
  const bytes = await app.vault.read(drawing);
  const relative = "../assets/deep/Region.excalidraw.md";
  const note = await create("notes/Relative.md", `![[${relative}|200]]\n\n![[${drawing.path}|200]]\n\nEnd`);
  const root = () => leaf.view.contentEl.querySelector(leaf.view.getMode?.() === "preview" ? ".markdown-preview-view" : ".markdown-source-view");
  const images = () => [...root()?.querySelectorAll(".excalidraw-embedded-img") || []];
  const decoded = image => image.getBoundingClientRect().height > 0 && (image.tagName !== "IMG" || image.complete && image.naturalWidth > 0);
  const open = async (file, mode) => {
    await leaf.setViewState({ type: "markdown", state: { file: file.path, mode, source: false } });
    app.workspace.setActiveLeaf(leaf, { focus: true }); win.focus();
    if (mode === "source") leaf.view.editor.setCursor({ line: leaf.view.editor.lastLine(), ch: 0 });
  };
  await c.case(`native:embed-regressions:${context}:relative`, ["P05"], async () => {
    for (const type of ["SVG", "SVGIMG", "PNG"]) {
      p.settings.previewImageType = type;
      await leaf.setViewState({ type: "empty", state: {} }); await open(note, "source");
      await c.waitFor(() => images().length === 2 && images().every(decoded), "relative and vault-path embeds decode in Live Preview");
      check(images().every(image => image.getAttribute("fileSource") === drawing.path), "relative embed selected a different drawing");
      check(!root().querySelector(".markdown-embed-content"), "relative embed displayed raw drawing Markdown");
    }
    return { assertions: ["relative and vault-path Live Preview embeds decode in SVG, SVG image and PNG", "both images retain the canonical drawing identity", "no raw drawing Markdown remains"] };
  });
  await c.case(`native:embed-regressions:${context}:detached`, ["P05"], async () => {
    const { Component, MarkdownRenderer } = p.ea.obsidian;
    const markdown = ("A long paragraph about orbital mechanics. ".repeat(400) + "\n\n") + `![[${relative}|200]]\n\n`;
    for (const type of ["SVG", "SVGIMG", "PNG"]) {
      p.settings.previewImageType = type;
      const component = new Component(); component.load();
      const preview = doc.body.createDiv({ cls: "markdown-preview-view markdown-rendered" }); preview.remove();
      try {
        await MarkdownRenderer.render(app, markdown, preview, note.path, component);
        doc.body.append(preview);
        await c.waitFor(() => preview.querySelectorAll(".excalidraw-embedded-img").length === 1 && decoded(preview.querySelector(".excalidraw-embedded-img")), "claimed detached Reading section decodes after attachment");
        check(preview.querySelector("[fileSource]").getAttribute("fileSource") === drawing.path, "detached rendering changed the destination");
      } finally { component.unload(); preview.remove(); }
    }
    return { assertions: ["a long Reading section renders while detached in SVG, SVG image and PNG", "each image decodes after attachment with its original destination", "each render context is unloaded"] };
  });
  await c.case(`native:embed-regressions:${context}:padding`, ["P02", "P05"], async () => {
    p.settings.previewImageType = "SVG";
    const scene=JSON.parse(template.match(/```json\n([\s\S]*?)\n```/)[1]);
    scene.elements.push({...scene.elements[0],id:"distant",x:5000,y:1000,width:100,height:100,index:"a2"});
    const drawing=await create("assets/deep/Area.excalidraw.md",template.replace(/```json\n[\s\S]*?\n```/,"```json\n"+JSON.stringify(scene)+"\n```"));
    await c.waitFor(()=>p.isExcalidrawFile(drawing),"area drawing metadata");
    const bytes=await app.vault.read(drawing);
    const token = `![[${drawing.path}#^area=fixture-0,padding=0|200]]`;
    const source = token + "\n\n" + token + `\n\n![[${drawing.path}|200]]\n\nEnd`;
    const paddingNote = await create("notes/Padding.md", source);
    await leaf.setViewState({ type: "empty", state: {} }); await open(paddingNote, "source");
    await c.waitFor(() => images().length === 3 && images().every(decoded), "padding images decoded");
    const frames = () => [...root().querySelectorAll(".excalidraw-embed-controls-frame")];
    await c.waitFor(() => frames().length === 3, "padding toolbar bindings");
    check(frames()[2].querySelector('[data-excalidraw-embed-action="padding"] .lucide-box-select'), "whole drawing outer-padding icon absent");
    const launch = async () => {
      const frame = frames()[1]; frame.scrollIntoView({ block: "center" });
      const button = frame.querySelector('[data-excalidraw-embed-action="padding"]'); button.focus();
      await click(button);
      await c.waitFor(() => doc.querySelector(".excalidraw-embed-padding-popover input"), "padding slider opens");
      const popup=doc.querySelector(".excalidraw-embed-padding-popover"), row=popup.querySelector(".excalidraw-embed-padding-row"), help=popup.querySelector(".excalidraw-embed-padding-help");
      check(row&&help&&!popup.querySelector(".excalidraw-embed-padding-heading"),"padding popup should have controls and a description without a visible label");
      check(help.getBoundingClientRect().top>=row.getBoundingClientRect().bottom,"padding description is not below controls");
      check(popup.querySelector("input").step==="1","compact padding slider does not use unit steps");
      await c.waitFor(()=>!popup.querySelector("input").disabled,"saved-scene area range ready");
      check(popup.querySelector("input").max==="5100","area range must reach the distant scene edge plus 100");
      const readouts=[...popup.querySelectorAll("output,.slider-value")].filter(el=>el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0);
      check(readouts.length===1,"compact slider displays duplicate values");
      check(readouts[0].getBoundingClientRect().top>=row.getBoundingClientRect().bottom,"compact value must be below the fixed slider row");
    };
    await launch();
    const active=doc.querySelector(".excalidraw-embed-padding-popover input"), track=active.getBoundingClientRect(), y=track.top+track.height/2;
    await env.input("Input.dispatchMouseEvent",{type:"mousePressed",x:track.left+track.width*.2,y,button:"left",buttons:1,clickCount:1});
    for(const fraction of [.4,.6,.8]){
      await env.input("Input.dispatchMouseEvent",{type:"mouseMoved",x:track.left+track.width*fraction,y,button:"left",buttons:1});
      check(Math.abs(active.getBoundingClientRect().width-track.width)<.1,"dragging changed slider width");
      check(active.max==="5100","dragging changed the snapshot range");
    }
    await env.input("Input.dispatchMouseEvent",{type:"mouseReleased",x:track.left+track.width*.8,y,button:"left",buttons:0,clickCount:1});
    await key("Home", "Home", 36); await key("ArrowUp", "ArrowUp", 38); await key("ArrowUp", "ArrowUp", 38);
    await c.waitFor(() => frames()[1].querySelector(".excalidraw-embed-padding-preview svg"), "padding export preview");
    check(leaf.view.editor.getValue() === source, "padding preview wrote the note");
    await key("Enter", "Enter", 13);
    const changed = token + "\n\n" + token.replace("padding=0", "padding=2") + source.slice(2 * token.length + 2);
    await c.waitFor(() => leaf.view.editor.getValue() === changed, "padding changed only the second occurrence");
    leaf.view.editor.cm.focus(); await key("z", "KeyZ", 90, modifier);
    await c.waitFor(() => leaf.view.editor.getValue() === source, "padding single undo");
    await c.waitFor(() => frames().length === 3, "padding controls after undo");
    await launch(); await key("End", "End", 35); await key("Escape", "Escape", 27);
    check(leaf.view.editor.getValue() === source, "Escape changed padding source");
    check(!doc.querySelector(".excalidraw-embed-padding-popover"), "padding popup leaked after Escape");
    await leaf.view.save(); check(await app.vault.read(drawing) === bytes, "padding modified the destination drawing");
    const view=await env.openDrawing("Preview-controls",{},template), ea=p.ea.getAPI(view);let imageId,areaId;
    try{imageId=await ea.addImage(0,0,drawing.path+"#^frame=,padding=750",false,false);areaId=await ea.addImage(400,0,drawing.path+"#^area=fixture-0,padding=0",false,false);await ea.addElementsToView(false,true,true);}finally{ea.destroy();}
    const original=JSON.stringify(view.getViewElements());
    await view.drawingImagePreview.open(imageId);
    await c.waitFor(()=>doc.querySelector(".excalidraw-drawing-preview-popover img")?.naturalWidth>0,"drawing settings preview image decoded");
    const popup=doc.querySelector(".excalidraw-drawing-preview-popover"), preview=popup.querySelector("img"), slider=popup.querySelector('input[type="range"]');
    check(popup.textContent.includes("frames or marker frames")&&popup.textContent.includes("default")&&popup.textContent.includes("Frame"),"view guidance must explain naming frames");
    check(win.getComputedStyle(preview).borderTopStyle==="solid"&&parseFloat(win.getComputedStyle(preview).borderTopWidth)>0,"drawing preview outline absent");
    check(preview.getBoundingClientRect().height<=preview.parentElement.getBoundingClientRect().height+.5,"preview exceeds its reserved height");
    check(slider.step==="1","drawing settings padding slider does not use unit steps");
    check(slider.max==="100","outer padding must be capped at 100");
    const readouts=[...popup.querySelectorAll("output,.slider-value")].filter(el=>el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0);
    check(readouts.length===1&&readouts[0].textContent==="750","legacy padding must remain visible without duplicate values");
    check(readouts[0].getBoundingClientRect().top>=slider.getBoundingClientRect().bottom,"drawing padding value must be below its slider");
    const width=slider.getBoundingClientRect().width;
    slider.focus();await key("Home","Home",36);await key("ArrowRight","ArrowRight",39);
    check(slider.value==="1","one padding keypress did not produce one unit");
    check(Math.abs(slider.getBoundingClientRect().width-width)<.1,"digit changes resized the drawing padding slider");
    await key("Escape","Escape",27);
    check(!doc.querySelector(".excalidraw-drawing-preview-popover")&&JSON.stringify(view.getViewElements())===original,"UI inspection changed the scene");
    await view.drawingImagePreview.open(areaId);
    await c.waitFor(()=>doc.querySelector('.excalidraw-drawing-preview-popover input[type="range"]')?.max==="5100","scene image area range");
    const areaPopup=doc.querySelector(".excalidraw-drawing-preview-popover"), select=areaPopup.querySelector("select");
    select.focus();await key("Home","Home",36);await key("ArrowDown","ArrowDown",40);await key("Enter","Enter",13);
    check(areaPopup.querySelector('input[type="range"]').max==="100","switching to whole scene did not restore outer-padding cap");
    select.focus();await key("End","End",35);await key("Enter","Enter",13);
    check(areaPopup.querySelector('input[type="range"]').max==="5100","returning to the area lost its snapshot range");
    await key("Escape","Escape",27);
    check(JSON.stringify(view.getViewElements())===original,"area range inspection changed the scene");
    return { assertions: ["whole drawing exposes the outer-padding icon", "one small readout below each slider keeps native drag geometry fixed", "area range uses saved scene bounds and stays at 5100 during dragging", "outer padding is capped at 100 and legacy 750 remains intact until edited", "both padding sliders use one-unit steps", "drawing settings explain named frames and outline the rendered image", "native slider keys create a live export preview without writing", "Enter changes only the second repeated area reference", "one native undo restores the complete original source", "Escape cancels and removes the popup", "the drawing bytes are unchanged"] };
  });

  await c.case(`native:embed-regressions:${context}:arrow-area`, ["P02", "P05"], async () => {
    const source = JSON.parse(template.match(/```json\n([\s\S]*?)\n```/)[1]);
    const base = source.elements[0];
    source.elements = [
      { ...base, id: "backward", type: "arrow", x: 300, y: 200, width: 230, height: 100,
        points: [[0, 0], [-230, -100]], endArrowhead: "arrow", index: "a0" },
      { ...base, id: "nearby", type: "rectangle", x: 30, y: 80, width: 20, height: 20,
        strokeColor: "#1971c2", index: "a1" },
      { ...base, id: "outside", type: "rectangle", x: 770, y: 80, width: 20, height: 20,
        strokeColor: "#e03131", index: "a2" },
    ];
    const file = await create("assets/deep/ArrowArea.excalidraw.md",
      template.replace(/```json\n[\s\S]*?\n```/, "```json\n" + JSON.stringify(source) + "\n```"));
    await c.waitFor(() => p.isExcalidrawFile(file), "arrow area drawing metadata");
    const exportArea = padding => p.ea.createSVG(file.path + "#^area=backward,padding=" + padding);
    const tight = await exportArea(0);
    const padded = await exportArea(50);
    check(!tight.querySelector('[stroke="#1971c2"]'), "tight area included a rectangle outside the arrow");
    check(padded.querySelector('[stroke="#1971c2"]'), "padding missed the rectangle near the arrow tip");
    check(!padded.querySelector('[stroke="#e03131"]'), "padding included a distant rectangle");
    return { assertions: ["area padding uses the rendered bounds of a backward arrow"] };
  });

  await c.case(`native:embed-regressions:${context}:area-viewport`, ["P02", "P05"], async () => {
    const source = JSON.parse(template.match(/```json\n([\s\S]*?)\n```/)[1]);
    const base = source.elements[0];
    source.elements = [
      { ...base, id: "signIn", type: "rectangle", frameId: "welcome", x: 30, y: 78,
        width: 255, height: 60, fillStyle: "solid", backgroundColor: "#2196f3", roughness: 0, index: "a0" },
      { ...base, id: "welcome", type: "frame", name: "Welcome station", x: 0, y: 0,
        width: 330, height: 225, index: "a1" },
    ];
    const file = await create("assets/deep/CardArea.excalidraw.md",
      template.replace(/```json\n[\s\S]*?\n```/, "```json\n" + JSON.stringify(source) + "\n```"));
    await c.waitFor(() => p.isExcalidrawFile(file), "framed area drawing metadata");
    const area = padding => file.path + "#^area=signIn,padding=" + padding;
    const settings = { withTheme: false, withBackground: false, isMask: false };
    for (const padding of [4, 81]) {
      const svg = await p.ea.createSVG(area(padding), false, settings);
      const box = svg.viewBox.baseVal;
      const card = svg.querySelector('[fill="#2196f3"]')?.closest("g[transform]");
      check(card, "SVG did not render the selected rectangle");
      const { e: x, f: y } = card.transform.baseVal.getItem(0).matrix;
      c.observations = { ...c.observations, areaViewport: { padding, x: x - box.x, y: y - box.y } };
      check(box.width === 255 + 2 * padding && box.height === 60 + 2 * padding, "SVG dimensions differ from the padded area");
      check(x - box.x === padding && y - box.y === padding, "frame title shifted the selected rectangle in the SVG");
    }

    const png = await p.ea.createPNG(area(81), 2, settings);
    const image = await win.createImageBitmap(png);
    try {
      check(image.width === 834 && image.height === 444, "PNG did not export the same viewport at scale 2");
      const canvas = doc.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context2d = canvas.getContext("2d");
      context2d.drawImage(image, 0, 0);
      const sample = (x, y) => Array.from(context2d.getImageData(x * 2, y * 2, 1, 1).data).join(",");
      const blue = "33,150,243,255";
      check(sample(85, 85) === blue && sample(332, 137) === blue, "PNG clipped or shifted the blue rectangle");
      check(sample(85, 74) !== blue && sample(74, 85) !== blue, "PNG rectangle extends into its top or left padding");
    } finally {
      image.close();
    }

    p.settings.previewImageType = "SVG";
    const combined = await create("notes/Shared-frame-clips.md",
      `![[${file.path}|300]]\n\n![[${area(0)}|300]]\n\n![[${area(0)}|300]]\n\nEnd`);
    await open(combined, "source");
    const crops = () => images()
      .filter(image => image.getAttribute("filesource") === area(0))
      .map(image => image.querySelector("svg"));
    await c.waitFor(() => images().length === 3 && crops().length === 2 && crops().every(Boolean),
      "whole drawing and both tightly cropped images render together");
    for (const svg of crops()) {
      const card = svg.querySelector("[clip-path]");
      check(card, "SVG did not clip the framed rectangle");
      const clipId = card.getAttribute("clip-path").match(/^url\(#(.+)\)$/)?.[1];
      const clip = doc.getElementById(clipId);
      check(clip?.ownerSVGElement === svg, "inline area uses another embed's frame clip");
      check(clip.querySelector("rect").getAttribute("transform").startsWith("translate(-30 -78)"),
        "inline area does not use a clip in its own viewport");
    }
    return { assertions: ["frame title leaves area coordinates unchanged", "SVG and scaled PNG contain the selected rectangle with padding on all sides", "every sibling inline SVG resolves its own frame clip"] };
  });

  await c.case(`native:embed-regressions:${context}:markdown-height`, ["P02", "P05"], async () => {
    const loader = p.ea.getEmbeddedFilesLoader(false);
    const table = ["| First | Second | Third | Fourth | Fifth |", "| --- | --- | --- | --- | --- |",
      ...Array.from({ length: 10 }, () => "| Cell with wrapping content ".repeat(5) + "|")].join("\n");
    const prose = "## A heading\n\n" + "A paragraph with enough content to wrap. ".repeat(12) +
      "\n\n- First item\n- Second item\n\nA final paragraph";
    const css = ".excalidraw-md-host { font-size: 11px; line-height: 1.5; padding: 7px 9px 13px; border: 2px solid #888; }";
    const records = [];
    for (const [name, markdown, selector] of [["table", table, "table"], ["prose and lists", prose, "ul"]]) {
      const result = await loader.renderMarkdownToSVG(note, markdown, {
        width: 410, fontFamily: "", fontColor: "",
        border: { enabled: true, color: "#333333" }, css, paddingBottom: 11,
      });
      check(result.dataURL, name + " did not produce SVG");
      const parsed = new win.DOMParser().parseFromString(await (await win.fetch(result.dataURL)).text(), "image/svg+xml");
      const iframe = doc.createElement("iframe");
      iframe.style.cssText = "position:fixed;left:-100000px;top:0;width:410px;height:10000px;border:0";
      iframe.srcdoc = "<!doctype html><html><body></body></html>";
      try {
        const loaded = new Promise(resolve => iframe.addEventListener("load", resolve, { once: true }));
        doc.body.append(iframe);
        await loaded;
        const frameDoc = iframe.contentDocument;
        frameDoc.body.append(frameDoc.importNode(parsed.documentElement, true));
        const host = frameDoc.querySelector(".excalidraw-md-host");
        check(host?.querySelector(selector), name + " did not render");
        const fixed = host.getBoundingClientRect().height;
        host.style.height = "auto";
        const natural = host.getBoundingClientRect().height;
        records.push({ name, fixed, natural });
        c.observations = { ...c.observations, markdownHeight: records };
        check(Math.abs(fixed - natural) <= 1, name + " SVG has blank space or clips content");
      } finally {
        iframe.remove();
      }
    }
    return { assertions: ["SVG height matches rendered flow for both wrapping tables and mixed Markdown, with padding counted once"], records };
  });

  await c.case(`native:embed-regressions:${context}:markdown-paste`, ["P02"], async () => {
    const view = await env.openDrawing("Pasted-links");
    const api = view.excalidrawAPI;
    const editor = view.containerEl.querySelector(".excalidraw");
    const canvas = view.containerEl.querySelector("canvas.interactive");
    const links = "[Google](https://www.google.com)，[Bing](https://www.bing.com)";
    const previous = p.settings.syncElementLinkWithText;
    const paste = async (value) => {
      editor.focus();
      const r = canvas.getBoundingClientRect();
      await env.input("Input.dispatchMouseEvent", { type: "mouseMoved", x: r.x + r.width / 2, y: r.y + r.height / 2, button: "none" });
      const data = new win.DataTransfer();
      data.setData("text/plain", value);
      editor.dispatchEvent(new win.ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }));
    };
    const find = source => api.getSceneElements().find(element => element.type === "text" && element.rawText === source);
    try {
      p.settings.syncElementLinkWithText = false;
      await paste(links);
      let element;
      await c.waitFor(() => (element = find(links))?.hasTextLink && !element.text.includes("https://"), "Markdown labels and link action immediately after paste");
      check(element.text.includes("Google") && element.text.includes("Bing") && !element.link, "paste changed link targets or ignored disabled link sync");
      const id = element.id;
      editor.focus();
      await key("z", "KeyZ", 90, modifier);
      await c.waitFor(() => !api.getSceneElements().some(el => el.id === id), "one undo removes pasted text");
      await key("z", "KeyZ", 90, modifier | 8);
      await c.waitFor(() => find(links)?.id === id && find(links).hasTextLink && !find(links).text.includes("https://"), "redo restores parsed text");
      p.settings.syncElementLinkWithText = true;
      const single = "[Example](https://example.com)";
      await paste(single);
      await c.waitFor(() => find(single)?.link === "https://example.com" && !find(single).text.includes("https://"), "enabled link sync populates primary link");
      const reopened = await env.saveReopen(view);
      check(reopened.excalidrawAPI.getSceneElements().some(el => el.id === id && el.rawText === links && !el.text.includes("https://")), "opening the saved scene lost the original links");
    } finally {
      p.settings.syncElementLinkWithText = previous;
    }
    return { assertions: ["Markdown labels are available immediately with link sync off", "undo and redo preserve the original paste", "link sync and saved Markdown remain intact"] };
  });

  await c.case(`native:embed-regressions:${context}:local-font`, ["P02"], async () => {
    const bytes = Uint8Array.from(atob(font), character => character.charCodeAt(0));
    const file = await app.vault.createBinary(env.prefix + "/Fixture.otf", bytes.buffer);
    const previousPath = p.settings.legacyVaultFontPath;
    const previousFonts = p.settings.additionalFonts;
    const previousCompression = p.settings.compress;
    const missingPath = env.prefix + "/Late Sync.otf";
    p.settings.legacyVaultFontPath = file.path;
    p.settings.additionalFonts = [file.path, missingPath];
    p.settings.compress = false;
    p.settings.desktopUIMode = "full";
    const lib = p.getCLIRuntime();
    const family = "com.sketch-your-mind.excalidraw.vault:" + file.path;
    const missingFamily = "com.sketch-your-mind.excalidraw.vault:" + missingPath;
    try {
      p.fontManager.updateLocalFontMigration();
      const text = { type: "text", text: "AAA AAA", rawText: "AAA AAA", originalText: "AAA AAA",
        width: 84, height: 24, fontSize: 20, x: 100 };
      const [legacy, missing] = lib.restoreElements([
        { ...text, id: "oldfnt01", y: 100 },
        { ...text, id: "latefnt1", y: 200 },
      ], null);
      const json = template.match(/```json\s*([\s\S]*?)\s*```/)[1];
      const scene = JSON.parse(json);
      scene.elements.push({ ...legacy, fontFamily: 4 }, { ...missing, fontFamily: missingFamily });
      const view = await env.openDrawing("Local-font", {}, template.replace(json, JSON.stringify(scene)));
      const api = view.excalidrawAPI;
      const element = id => api.getSceneElements().find(candidate => candidate.id === id);
      check(element(legacy.id)?.fontFamily === family, "legacy family after opening drawing: " +
        JSON.stringify(api.getSceneElements().map(({ id, fontFamily }) => ({ id, fontFamily }))));
      check(api.getAppState().fontTopPicks?.[0] === family, "font picks after opening drawing: " +
        JSON.stringify(api.getAppState().fontTopPicks));
      check(element(missing.id)?.fontFamily === missingFamily && element(missing.id)?.height > 0,
        "missing font lost its identity or collapsed its text");
      const glyphWidth = async (fontFamily) => {
        const fontString = "20px " + lib.getFontFamilyString({ fontFamily });
        await doc.fonts.load(fontString, "A");
        const canvas = doc.createElement("canvas").getContext("2d");
        canvas.font = fontString;
        return canvas.measureText("AAA AAA").width;
      };
      check(Math.abs(await glyphWidth(family) - 84) < 0.01, "the migrated OTF did not render in the drawing window");
      api.selectElements([element(legacy.id)]);
      const trigger = () => view.containerEl.querySelector('[data-testid="font-family-show-fonts"]');
      await c.waitFor(() => trigger()?.getBoundingClientRect().height > 0, "font picker control visible");
      await click(trigger);
      const settingsButton = () => doc.querySelector(".FontPicker__tip .excalidraw-configure-fonts");
      await c.waitFor(() => settingsButton()?.querySelector("svg"), "configure fonts button with Lucide icon");
      await click(settingsButton);
      const slot = number => app.setting.modalEl?.querySelector(
        'button[aria-label="Additional font ' + number + '"]',
      );
      await c.waitFor(() => slot(1)?.getBoundingClientRect().height > 0 &&
        slot(2)?.textContent.includes("Missing font") && slot(3)?.getBoundingClientRect().height > 0,
        "picker action opens Fonts settings and identifies the missing file").catch(error => {
          throw Error(error.message + "; modal open: " + app.setting.isOpen +
            "; displayed slots: " + JSON.stringify([1, 2, 3].map(number => slot(number)?.textContent)));
        });
      app.setting.close();

      await app.vault.createBinary(missingPath, bytes.buffer);
      await c.waitFor(() => lib.Fonts.isFamilyLoaded(missingFamily), "font arriving from sync is loaded into the open drawing");
      check(Math.abs(await glyphWidth(missingFamily) - 84) < 0.01, "the recovered OTF did not render in the drawing window");
      const svg = await lib.exportToSvg({ elements: [element(legacy.id), element(missing.id)], appState: api.getAppState() });
      check(svg.innerHTML.includes("data:font/otf") && svg.querySelectorAll("text").length > 0,
        "vault OTF was not embedded by the programmatic SVG exporter");
      await view.save(false, true);
      check((await app.vault.read(view.file)).includes(family), "the migrated font did not survive drawing serialization");
    } finally {
      app.setting.close();
      p.settings.legacyVaultFontPath = previousPath;
      p.settings.additionalFonts = previousFonts;
      p.settings.compress = previousCompression;
      p.fontManager.updateLocalFontMigration();
      p.fontManager.notifyFontAvailability();
    }
    return { assertions: [
      "numeric font 4 migrates to the vault provider and the first default top pick",
      "Configure fonts opens the Fonts page and marks unsynced files as missing",
      "fallback text retains its font identity and can recover live into the editor and SVG export",
    ] };
  });
}
