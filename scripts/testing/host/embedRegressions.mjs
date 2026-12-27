/** Focused #3039/#3040 rendering and source-owned area padding, in real Obsidian. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver, collectBehaviorCases } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";

export const embedRegressionCaseIds = ["main", "popout"].flatMap(context => ["relative", "detached", "padding", "arrow-area", "area-viewport", "clipped-area", "markdown-height", "markdown-math", "markdown-paste", "local-font"].map(kind => `native:embed-regressions:${context}:${kind}`));

export async function runEmbedRegressionsScenario({ cli, drawingPath, onlyClippedArea = false }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  // Synthetic CFF OpenType fixture. The browser can draw A, but hhea ascender and descender are zero.
  const font = readFileSync(new URL("../../../tests/fixtures/local-font-zero-height.otf", import.meta.url)).toString("base64");
  const tests = [], consoleErrors = [], windowErrors = [], browserIdle = [];
  for (const id of ["main", "popout"]) {
    const execute = new Function(`return async function(c,path,context,template,modifier,font,onlyClippedArea){
      const env=await (${behaviorEnvironment.toString()})(c,path,context,template,${completeConsoleErrors.toString()},${settleBrowserDiagnostics.toString()});
      (${collectBehaviorCases.toString()})(c);
      if (onlyClippedArea) {
        const runCase = c.case;
        c.case = async (id, ...args) => {
          if (id === "native:embed-regressions:" + context.id + ":clipped-area") await runCase(id, ...args);
        };
      }
      await (${exercise.toString()})(c,env,template,modifier,context.id,font);
      return {tests:c.tests,consoleErrors:c.externalConsoleErrors||[],windowErrors:env.windowErrors,browserIdle:env.browserIdle};
    }`)();
    const result = await runInAppTask({ cli, execute, args: [drawingPath, { id, input: "mouse" }, template, process.platform === "darwin" ? 4 : 2, font, onlyClippedArea],
      timeoutMs: 180000, cleanupMs: 60000, onRequest: behaviorInputDriver(cli),
      onProgress: phase => { if (phase) process.stdout.write("Embed regressions: " + phase + "\n"); },
    });
    tests.push(...result.tests); consoleErrors.push(...result.consoleErrors); windowErrors.push(...result.windowErrors); browserIdle.push(...result.browserIdle);
  }
  assert.equal(consoleErrors.length, 0); assert.equal(splitWindowErrors(windowErrors).unexpected.length, 0);
  assert.ok(browserIdle.every(item => item.status === "passed"));
  if (onlyClippedArea) assert.deepEqual(tests.map(result => result.testId), embedRegressionCaseIds.filter(id => id.endsWith(":clipped-area")));
  const failed = tests.filter(test => test.status === "failed");
  if (failed.length) {
    const error = new Error("Editor and embed regressions failed: " + failed.map(test => test.testId).join(", "));
    error.evidence = tests;
    // Both in-app tasks have returned through verified cleanup. Keep the
    // failure and allow independent scenarios to run on their own fixtures.
    error.cleanupVerified = true;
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
    const inline = await create("notes/Inline.md", `![[${drawing.path}|80]] Inline marker\n\nEnd\n`);
    const inlineRoot = () => [...leaf.view.contentEl.querySelectorAll(leaf.view.getMode() === "preview" ? ".markdown-preview-view" : ".markdown-source-view")]
      .find(el => !el.closest(".internal-embed") && el.getBoundingClientRect().height > 0);
    const layout = () => {
      const content = inlineRoot();
      const image = content?.querySelector(".excalidraw-embedded-img");
      if (!image || !decoded(image)) return null;
      const walker = doc.createTreeWalker(content, win.NodeFilter.SHOW_TEXT);
      let text;
      while ((text = walker.nextNode()) && !text.textContent.includes("Inline marker")) { /* find the inline text */ }
      if (!text) return null;
      const range = doc.createRange(); range.selectNodeContents(text);
      const bounds = range.getBoundingClientRect(), drawing = image.getBoundingClientRect();
      return { x: bounds.left - drawing.right, y: bounds.bottom - drawing.bottom };
    };
    try {
      p.settings.previewImageType = "SVG";
      for (const mode of ["source", "preview"]) {
        await leaf.setViewState({ type: "empty", state: {} }); await open(inline, mode);
        const toolbar = () => inlineRoot()?.querySelector(".excalidraw-embed-toolbar");
        p.drawingEmbedToolbar.setVisible(false);
        await c.waitFor(() => layout() && !toolbar(), `${mode} small inline drawing without controls`);
        const without = layout();
        check(without.x >= -1 && Math.abs(without.y) < 8, `${mode} text wraps under the small drawing without a toolbar`);
        p.drawingEmbedToolbar.setVisible(true);
        await c.waitFor(() => toolbar()?.getBoundingClientRect().height > 0, "small inline drawing with controls");
        await new Promise(resolve => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)));
        const withToolbar = layout();
        c.observations = { ...c.observations, [mode + "InlineLayout"]: { without, withToolbar } };
        check(withToolbar && Math.abs(withToolbar.x - without.x) < 1 && Math.abs(withToolbar.y - without.y) < 1,
          `${mode} toolbar moves the text next to the small inline drawing`);
        const preview = toolbar().querySelector('[data-excalidraw-embed-action="preview"]');
        preview.focus({ preventScroll: true });
        await click(preview);
        await c.waitFor(() => doc.querySelector(".excalidraw-embed-preview-modal"), "small inline drawing's overlay opens fullscreen preview");
        await key("Escape", "Escape", 27);
        await c.waitFor(() => !doc.querySelector(".excalidraw-embed-preview-modal"), "small inline drawing's fullscreen preview closes");
      }
    } finally { p.drawingEmbedToolbar.setVisible(p.settings.showDrawingEmbedToolbar); }
    return { assertions: ["relative and vault-path Live Preview embeds decode in SVG, SVG image and PNG", "both images retain the canonical drawing identity", "no raw drawing Markdown remains", "small inline drawing preserves its text baseline and opens its preview in Live Preview and Reading view"] };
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
    const drawing=await create("assets/deep/Area padding test.md",template.replace(/```json\n[\s\S]*?\n```/,"```json\n"+JSON.stringify(scene)+"\n```"));
    await c.waitFor(()=>p.isExcalidrawFile(drawing),"area drawing metadata");
    const bytes=await app.vault.read(drawing);
    const token = `![[${drawing.path}#^area=fixture-0,padding=0|200]]`;
    const wholeToken = `![[${drawing.basename}|641]]`;
    const source = token + "\n\n" + token + "\n\n" + wholeToken + "\n\nEnd";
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
    const wholeFrame = frames()[2];
    const svgBox = frame => frame?.querySelector(".excalidraw-embedded-img svg")?.getAttribute("viewBox");
    const unpadded = svgBox(wholeFrame);
    wholeFrame.scrollIntoView({ block: "center" });
    const wholeButton = wholeFrame.querySelector('[data-excalidraw-embed-action="padding"]');
    wholeButton.focus();
    await click(wholeButton);
    let wholeSlider;
    await c.waitFor(() => (wholeSlider = doc.querySelector(".excalidraw-embed-padding-popover input")), "whole drawing slider opens");
    wholeSlider.value = "68";
    wholeSlider.dispatchEvent(new win.Event("input", { bubbles: true }));
    await c.waitFor(() => wholeFrame.querySelector(".excalidraw-embed-padding-preview svg"), "whole drawing previews with custom padding");
    const padded = wholeFrame.querySelector(".excalidraw-embed-padding-preview svg").getAttribute("viewBox");
    check(padded !== unpadded && leaf.view.editor.getValue() === source, "whole drawing live preview did not preserve the source while editing");
    const otherFrame = frames()[1];
    otherFrame.scrollIntoView({ block: "center" });
    const otherToolbar = otherFrame.querySelector('[data-excalidraw-embed-action="edit"]');
    otherToolbar.focus();
    await click(otherToolbar);
    const expected = source.replace(wholeToken, `![[${drawing.basename}#^as-image,padding=68|641]]`);
    await c.waitFor(() => leaf.view.editor.getValue() === expected, "clicking another embed toolbar saves whole-drawing padding");
    await c.waitFor(() => frames().some(frame => svgBox(frame) === padded), "rebuilt Live Preview preserves the custom padding");
    await leaf.view.save(); check(await app.vault.read(drawing) === bytes, "padding modified the destination drawing");
    const renderInReadingMode = p.settings.renderImageInMarkdownReadingMode;
    p.settings.renderImageInMarkdownReadingMode = false;
    try {
      const publish = await create("assets/deep/Publish workflow.md", template
        .replace("excalidraw-plugin: parsed", "excalidraw-plugin: parsed\nexcalidraw-autoexport: svg")
        .replace("User Markdown retained.", "![[Publish workflow.svg]]"));
      await create("assets/deep/Publish workflow.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100"/></svg>');
      const scratch = await create("notes/Drawing scratchpad.md", template
        .replace("excalidraw-plugin: parsed", "excalidraw-plugin: parsed\nexcalidraw-open-md: false\nexcalidraw-embed-md: false")
        .replace("User Markdown retained.", "![[Drawing scratchpad]]\n\n![[Publish workflow|656]]\n\nEnd"));
      await c.waitFor(() => p.isExcalidrawFile(publish) && p.isExcalidrawFile(scratch), "drawing-back Markdown metadata");
      await leaf.setViewState({ type: "empty", state: {} });
      p.excalidrawFileModes[leaf.id] = "markdown";
      await open(scratch, "source");
      const editor = leaf.view.editor;
      const publishOffset = editor.getValue().indexOf("![[Publish workflow");
      editor.cm.dispatch({ selection: { anchor: publishOffset - 2 }, scrollIntoView: true });
      const publishFrame = () => [...root()?.querySelectorAll(".excalidraw-embed-controls-frame") ?? []]
        .find(frame => frame.querySelector(".excalidraw-embedded-img")?.getAttribute("fileSource")?.startsWith(publish.path));
      await c.waitFor(() => {
        const embed = [...root()?.querySelectorAll(".internal-embed") ?? []]
          .find(element => element.getAttribute("src") === "Publish workflow");
        c.caseTrace.publishEmbed = {
          cls: embed?.className,
          ready: embed?.hasAttribute("ready"),
          image: embed?.querySelector(".excalidraw-embedded-img")?.getAttribute("fileSource"),
          children: [...embed?.children ?? []].map(child => child.className),
        };
        return publishFrame();
      }, "drawing-back embed with a same-name SVG export has a padding toolbar");
      const hostFrame = publishFrame();
      const baselineBox = svgBox(hostFrame);
      hostFrame.scrollIntoView({ block: "center" });
      const padButton = hostFrame.querySelector('[data-excalidraw-embed-action="padding"]');
      padButton.focus();
      await click(padButton);
      let slider;
      await c.waitFor(() => (slider = doc.querySelector(".excalidraw-embed-padding-popover input")), "published drawing padding slider");
      slider.value = "68";
      slider.dispatchEvent(new win.Event("input", { bubbles: true }));
      await c.waitFor(() => hostFrame.querySelector(".excalidraw-embed-padding-preview svg"), "published drawing previews new padding");
      const previewBox = hostFrame.querySelector(".excalidraw-embed-padding-preview svg").getAttribute("viewBox");
      check(previewBox !== baselineBox, "padding was ignored by the drawing with a published SVG");
      win.dispatchEvent(new win.Event("blur"));
      check(slider.isConnected && slider.value === "68" && hostFrame.querySelector(".excalidraw-embed-padding-preview svg"),
        "temporary window blur discarded the padding preview");
      await key("Enter", "Enter", 13);
      await c.waitFor(() => svgBox(publishFrame()) === previewBox, "published drawing retains padding after closing the slider");
    } finally {
      delete p.excalidrawFileModes[leaf.id];
      p.settings.renderImageInMarkdownReadingMode = renderInReadingMode;
    }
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
    return { assertions: ["whole drawing exposes the outer-padding icon", "one small readout below each slider keeps native drag geometry fixed", "area range uses saved scene bounds and stays at 5100 during dragging", "outer padding is capped at 100 and legacy 750 remains intact until edited", "both padding sliders use one-unit steps", "drawing settings explain named frames and outline the rendered image", "native slider keys create a live export preview without writing", "Enter changes only the second repeated area reference", "one native undo restores the complete original source", "Escape cancels and removes the popup", "clicking another embed toolbar persists whole-drawing padding and retains the width alias", "a published drawing on the Markdown side of a drawing retains the padding preview across a window blur", "the drawing bytes are unchanged"] };
  });

  await c.case(`native:embed-regressions:${context}:clipped-area`, ["P02", "P05"], async () => {
    const source = JSON.parse(template.match(/```json\n([\s\S]*?)\n```/)[1]);
    const base = { ...source.elements[0], strokeWidth: 1, roughness: 0, roundness: null, fillStyle: "solid", opacity: 100 };
    source.elements = [
      { ...base, id: "blue", x: -40, y: -25, width: 80, height: 50, backgroundColor: "#1971c2", index: "a0" },
      { ...base, id: "band", x: 108, y: 33, width: 12, height: 10, backgroundColor: "#e03131", index: "a1" },
      { ...base, id: "crop", type: "ellipse", x: -120, y: -25, width: 240, height: 50, backgroundColor: "#2f9e44",
        index: "a2", boundElements: [{ id: "label", type: "text" }] },
      { ...base, id: "label", type: "text", x: -18, y: -10, width: 36, height: 20, backgroundColor: "transparent",
        text: "Label", originalText: "Label", fontFamily: 1, fontSize: 16, lineHeight: 1.25, autoResize: true,
        textAlign: "center", verticalAlign: "middle", containerId: "crop", index: "a3" },
      { ...base, id: "diamond", type: "diamond", x: 400, y: 120, width: 100, height: 100, backgroundColor: "#ac01bc", index: "a4" },
      { ...base, id: "roundrect", type: "rectangle", x: 700, y: 120, width: 100, height: 100, angle: Math.PI / 4,
        roundness: { type: 3 }, index: "a5" },
      { ...base, id: "polygon", type: "line", x: 960, y: 120, width: 100, height: 100, index: "a6",
        points: [[0, 0], [100, 0], [30, 100], [0, 0]], polygon: true },
      { ...base, id: "anchor-source", type: "rectangle", x: 1200, y: 400, width: 1300, height: 700,
        groupIds: ["pasted-group"], index: "a7" },
    ];
    const file = await create("assets/deep/Contour.excalidraw.md", template
      .replace("excalidraw-plugin: parsed", "excalidraw-plugin: parsed\nexcalidraw-export-padding: 30\nexcalidraw-export-transparent: false")
      .replace(/```json\n[\s\S]*?\n```/, "```json\n" + JSON.stringify(source) + "\n```"));
    await c.waitFor(() => p.isExcalidrawFile(file), "contour drawing metadata");
    const original = await app.vault.read(file);
    const target = file.path + "#^clippedarea=crop";
    const settings = { withTheme: false, withBackground: true, isMask: false };
    const hidden = target + ",hideShape=true,padding=30";
    const visible = await p.ea.createSVG(target + ",padding=30", false, settings);
    const detached = await p.ea.renderMarkdownDrawingEmbed(hidden, { sourcePath: note.path, format: "svg", theme: "light" });
    const svg = detached?.svg;
    check(visible?.querySelector("mask[id]") && svg?.querySelector("mask[id]"), "both vector exports need an alpha mask");
    for (const exported of [visible, svg]) {
      const markup = exported.outerHTML.toLowerCase();
      check(markup.includes("#1971c2") && !markup.includes("#ac01bc"), "clipped SVG must contain the blue rectangle and omit the distant diamond");
    }
    check(svg.querySelector("text")?.textContent.includes("Label") &&
      svg.querySelector("text").outerHTML === visible.querySelector("text")?.outerHTML, "hiding shape changed its bound text");
    const defaultSize = (await p.ea.createSVG(target, false, settings)).viewBox.baseVal;
    const tightSize = (await p.ea.createSVG(target + ",padding=0", false, settings)).viewBox.baseVal;
    check(defaultSize.width === 300 && defaultSize.height === 110 &&
      tightSize.width === 240 && tightSize.height === 50, "frontmatter padding or explicit zero is incorrect");
    for (const id of ["missing", "label"]) {
      check(await p.ea.renderMarkdownDrawingEmbed(file.path + "#^clippedarea=" + id, { sourcePath: note.path }) === null,
        "an unavailable clipped area fell back to the full scene");
    }
    const raster = (element) => new win.Blob([element.outerHTML], { type: "image/svg+xml" });
    for (const [blob, scale, shapeVisible, background] of [
      [raster(visible), 1, true, true], [raster(svg), 1, false, true],
      [await p.ea.createPNG(hidden, 2, settings), 2, false, true],
      [await p.ea.createPNG(hidden, 1, { ...settings, withBackground: false }), 1, false, false],
    ]) {
      check(blob?.size > 0, "clipped-area export did not produce image data");
      const url = win.URL.createObjectURL(blob);
      const image = new win.Image();
      image.src = url;
      const canvas = doc.createElement("canvas");
      try {
        try { await image.decode(); }
        catch (error) { throw new Error(`Could not decode clipped area ${blob.type} (${blob.size} bytes)`, { cause: error }); }
        check(image.naturalWidth === 300 * scale && image.naturalHeight === 110 * scale, "contour viewport changed with export format");
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const pixels = canvas.getContext("2d");
        pixels.drawImage(image, 0, 0);
        const pixel = (x, y) => [...pixels.getImageData((x + 150) * scale, (y + 55) * scale, 1, 1).data];
        const band = pixel(113, 38), center = pixel(0, -15);
        check(band[0] > 170 && band[1] < 100 && band[3] > 240, "off-axis content within the Euclidean offset band was lost");
        check(pixel(115, 43)[3] === 0 && pixel(145, 49)[3] === 0, "offset mask leaked beyond the ellipse");
        check(pixel(-75, 0)[3] === (background ? 255 : 0), "configured background was changed inside the contour");
        check(shapeVisible ? center[1] > center[2] : center[2] > center[1], "the reference shape did not render in its normal stack position");
      } finally { win.URL.revokeObjectURL(url); canvas.width = 0; }
    }
    for (const [id, padding, size, inside, outside] of [
      ["diamond", 20, 140, [79, 5], [83, 2]],
      ["roundrect", 0, 124, [62, 62], [1, 1]],
      ["polygon", 0, 100, [30, 30], [90, 85]],
    ]) {
      const blob = await p.ea.createPNG(file.path + `#^clippedarea=${id},hideShape=true,padding=${padding}`, 1, settings);
      const bitmap = await win.createImageBitmap(blob);
      const canvas = doc.createElement("canvas");
      try {
        check(bitmap.width === size && bitmap.height === size, `${id} lost the tight viewport`);
        canvas.width = bitmap.width; canvas.height = bitmap.height;
        const pixels = canvas.getContext("2d");
        pixels.drawImage(bitmap, 0, 0);
        check(pixels.getImageData(...inside, 1, 1).data[3] === 255 && pixels.getImageData(...outside, 1, 1).data[3] === 0,
          `${id} contour did not preserve the rounded corner`);
      } finally { bitmap.close(); canvas.width = 0; }
    }

    const token = `![[${file.path}#^clippedarea=crop,padding=30|200]]`;
    const content = token + "\n\n" + token + "\n\nEnd\n";
    const clipsNote = await create("notes/Clipped area.md", content);
    p.settings.previewImageType = "SVG";
    await open(clipsNote, "source");
    const masks = () => [...root()?.querySelectorAll(".excalidraw-embedded-img mask[id]") ?? []];
    await c.waitFor(() => masks().length === 2, "both inline clipped-area SVGs render");
    check(masks()[0].id !== masks()[1].id, "inline SVG mask ids collide");
    const toolbars = () => [...root()?.querySelectorAll('[data-excalidraw-embed-action="padding"]') ?? []];
    await c.waitFor(() => toolbars().length === 2, "clipped area has padding controls without frames");
    const checkbox = () => doc.querySelector(".excalidraw-embed-area-shape input");
    const clipping = () => doc.querySelector(".excalidraw-embed-area-clip input");
    const openPadding = async () => {
      const button = toolbars()[1];
      button.closest(".excalidraw-embed-controls-frame").scrollIntoView({ block: "center" });
      button.focus();
      button.click();
    };
    await openPadding();
    await c.waitFor(() => checkbox()?.checked, "reference shape is visible by default");
    await click(checkbox());
    await c.waitFor(() => root()?.querySelector(".excalidraw-embed-padding-preview mask"), "visibility change previews before committing");
    check(leaf.view.editor.getValue() === content, "preview wrote the source before closing");
    await key("Escape", "Escape", 27);
    check(leaf.view.editor.getValue() === content, "Escape saved the draft visibility");
    await openPadding();
    await c.waitFor(() => checkbox()?.checked, "reopen the original visibility");
    await click(checkbox());
    await key("Enter", "Enter", 13);
    const expected = token + "\n\n" + token.replace(",padding=", ",hideShape=true,padding=") + "\n\nEnd\n";
    await c.waitFor(() => leaf.view.editor.getValue() === expected, "visibility committed only the second embed and retained its padding");
    leaf.view.editor.cm.focus();
    await key("z", "KeyZ", 90, modifier);
    await c.waitFor(() => leaf.view.editor.getValue() === content, "one undo restores the original link");
    await c.waitFor(() => masks().length === 2, "both clipped images restored");
    await openPadding();
    await c.waitFor(() => clipping()?.checked, "Area settings opens with clipping enabled");
    check(toolbars()[1].getAttribute("aria-label") === "Area settings", "Area settings toolbar label");
    await click(clipping());
    await c.waitFor(() => root()?.querySelector(".excalidraw-embed-padding-preview svg") &&
      !root()?.querySelector(".excalidraw-embed-padding-preview mask"), "rectangular crop previews without its contour mask");
    check(!checkbox().getClientRects().length && leaf.view.editor.getValue() === content, "rectangular mode hides shape visibility and leaves the source untouched");
    await key("Enter", "Enter", 13);
    const plain = token + "\n\n" + token.replace("clippedarea=", "area=") + "\n\nEnd\n";
    await c.waitFor(() => leaf.view.editor.getValue() === plain && masks().length === 1 && toolbars().length === 2, "only the second embed becomes a rectangular area");
    await openPadding();
    await c.waitFor(() => clipping()?.getClientRects().length && !clipping().checked, "the ellipse supports switching back to clipping");
    await click(clipping());
    await c.waitFor(() => root()?.querySelector(".excalidraw-embed-padding-preview mask"), "clipping previews from a rectangular area");
    await key("Escape", "Escape", 27);
    check(leaf.view.editor.getValue() === plain, "Escape cancels clipping change");
    leaf.view.editor.cm.focus();
    await key("z", "KeyZ", 90, modifier);
    await c.waitFor(() => leaf.view.editor.getValue() === content, "one undo restores the clipped reference");
    for (const type of ["SVGIMG", "PNG"]) {
      p.settings.previewImageType = type;
      await leaf.setViewState({ type: "empty", state: {} });
      await open(clipsNote, "source");
      await c.waitFor(() => images().length === 2 && images().every(image => image.tagName === "IMG" && decoded(image)),
        `both clipped-area ${type} previews decode in Live Preview`);
    }
    check(await app.vault.read(file) === original, "clipped-area settings changed the destination drawing");
    const consumerScene = JSON.parse(template.match(/```json\n([\s\S]*?)\n```/)[1]);
    consumerScene.elements.push(
      { ...source.elements.find(element => element.id === "polygon"), id: "standalone-polygon", groupIds: [], index: "a8" },
      { ...source.elements.find(element => element.id === "label"), id: "copytext", containerId: null, index: "a9" },
      { ...base, id: "standalone-frame", type: "frame", frameRole: null, name: "Named frame", x: 600, y: 600,
        width: 200, height: 120, groupIds: [], index: "aA" },
    );
    const view = await env.openDrawing("Contour consumer", {}, template
      .replace(/```json\n[\s\S]*?\n```/, "```json\n" + JSON.stringify(consumerScene) + "\n```"));
    const ea = p.ea.getAPI(view);
    let imageId;
    try {
      imageId = await ea.addImage(0, 0, target + ",padding=30", false, false);
      await ea.addElementsToView(false, true, true);
    } finally { ea.destroy(); }
    const scene = JSON.stringify(view.getViewElements());
    await view.drawingImagePreview.open(imageId);
    const popup = () => doc.querySelector(".excalidraw-drawing-preview-popover");
    await c.waitFor(() => popup()?.querySelector("img")?.naturalWidth > 0, "nested clipped drawing preview decoded");
    const visibility = [...popup().querySelectorAll(".setting-item")]
      .find(item => item.querySelector(".setting-item-name")?.textContent === "Show reference shape");
    const toggle = visibility?.querySelector(".checkbox-container");
    check(toggle?.classList.contains("is-enabled"), "nested clipped-area shape is visible by default");
    await click(toggle);
    check(!toggle.classList.contains("is-enabled"), "nested visibility did not update its draft");
    const select = popup().querySelector("select");
    const switchView = value => {
      select.value = value;
      select.dispatchEvent(new win.Event("change", { bubbles: true }));
    };
    switchView("whole");
    check(visibility.getBoundingClientRect().height === 0, "whole scene displayed a clipped-area option");
    switchView("current");
    check(visibility.getBoundingClientRect().height > 0 && !toggle.classList.contains("is-enabled"),
      "returning to the current view did not restore the visibility draft");
    await key("Escape", "Escape", 27);
    check(!popup() && JSON.stringify(view.getViewElements()) === scene, "canceling nested preview changed the scene");
    const grouped = [
      { ...source.elements.find(element => element.id === "diamond"), id: "small-member", x: 0, y: 200,
        width: 40, height: 40, groupIds: ["modal-group"] },
      { ...source.elements.find(element => element.id === "polygon"), id: "large-member", x: 70, y: 200,
        groupIds: ["modal-group"] },
    ];
    const oldPreferences = p.settings.copyImageReference;
    p.settings.copyImageReference = {};
    c.defer(async () => { p.settings.copyImageReference = oldPreferences; await p.saveSettings(); });
    const consumerFile = view.file;
    const gallery = () => [...doc.querySelectorAll(".excalidraw-copy-image-reference")].find(form =>
      form.querySelector("code")?.textContent?.includes(consumerFile.name));
    const copyButton = label => [...gallery()?.querySelectorAll(".modal-button-container button") ?? []]
      .find(button => button.textContent === label);
    c.defer(() => copyButton("Cancel")?.click());
    const code = () => gallery()?.querySelector("code")?.textContent;
    const imageReady = () => gallery()?.querySelector("img")?.naturalWidth > 0;
    view.excalidrawAPI.updateScene({ elements: [...view.getViewElements(), ...view.packages.excalidrawLib.restoreElements(grouped, null)],
      captureUpdate: "NEVER" });
    await c.waitFor(() => grouped.every(member => view.getViewElements().some(element => element.id === member.id)), "group fixtures enter the live scene");
    const changeSelection = async (ids, group = false) => {
      view.excalidrawAPI.updateScene({
        appState: { selectedElementIds: Object.fromEntries(ids.map(id => [id, true])),
          editingGroupId: ids.length === 1 && grouped.some(element => element.id === ids[0]) ? "modal-group" : null,
          selectedGroupIds: group ? { "modal-group": true } : {} },
        captureUpdate: "NEVER", forceFlushSync: true,
      });
      try {
        await c.waitFor(() => JSON.stringify(view.getViewSelectedElements(false).map(element => element.id)) === JSON.stringify(ids),
          "the requested group member selection reached the drawing view");
      } catch (error) {
        throw new Error("Expected selection " + JSON.stringify(ids) + ", reached " +
          JSON.stringify(view.excalidrawAPI.getAppState().selectedElementIds) + " in scene with elements " +
          JSON.stringify(view.getViewElements().map(element => element.id)), { cause: error });
      }
    };
    const waitForReferenceImage = async message => {
      try { await c.waitFor(imageReady, message); }
      catch (error) {
        const dialog = gallery();
        throw new Error(message + ": " + JSON.stringify({ code: code(), mounted: Boolean(dialog),
          status: dialog?.querySelector('[role="status"]')?.textContent,
          hasImageSource: Boolean(dialog?.querySelector("img")?.getAttribute("src")) }), { cause: error });
      }
    };
    const dismiss = async () => {
      // The preview may resize the dialog while it opens. Activate the control
      // directly while checking selection defaults across these short openings.
      copyButton("Cancel").click();
      await c.waitFor(() => !gallery(), "Copy image reference closes before changing the canvas selection");
    };
    await changeSelection(["small-member"]);
    view.copyLinkToSelectedElementToClipboard("clippedarea=");
    await waitForReferenceImage("a directly selected group member previews from the live scene");
    check(code()?.includes("#^clippedarea=small-member"), "direct selection chose a different member of the group");
    await dismiss();
    const tab = name => [...gallery().querySelectorAll('[role="tab"]')].find(button => button.textContent === name);
    const activeTab = () => gallery().querySelector('[role="tab"][aria-selected="true"]')?.textContent;
    const primary = () => gallery().querySelector('button[type="submit"]')?.textContent;
    const option = name => gallery().querySelector('.checkbox-container[aria-label="' + name + '"]');
    for (const [ids, expectedTab, expectedPrimary] of [
      [["copytext"], "Element", "Copy link"],
      [["standalone-frame"], "Frame", "Copy embed"],
      [["standalone-polygon"], "Area", "Copy embed"],
      [["standalone-polygon", "copytext"], "Area", "Copy embed"],
    ]) {
      await changeSelection(ids);
      view.copyLinkToSelectedElementToClipboard("");
      check(activeTab() === expectedTab && primary() === expectedPrimary, "selection opened the wrong default tab or copy action");
      if (ids.length === 1 && ids[0] === "standalone-polygon") {
        check(code()?.includes("clippedarea=standalone-polygon,hideShape=true") &&
          !option("Show reference shape").classList.contains("is-enabled"), "polygon default did not hide the clipping shape");
      }
      await dismiss();
    }
    check(Object.keys(p.settings.copyImageReference).length === 0, "opening a dialog wrote preferences before the user made a choice");
    await changeSelection(["small-member", "large-member"], true);
    view.copyLinkToSelectedElementToClipboard("");
    check(activeTab() === "Group" && primary() === "Copy embed", "whole-group selection did not default to a group embed");
    tab("Area").click();
    option("Clipped Area").click();
    await waitForReferenceImage("a group selection previews its polygon");
    check(code()?.includes("#^clippedarea=large-member"), "group selection missed its largest clipping shape");
    const alias = gallery().querySelector(".excalidraw-reference-alias input");
    check(Math.abs(alias.getBoundingClientRect().right - alias.parentElement.getBoundingClientRect().right) < 1,
      "alias field did not fill the space next to its label");
    const markdownPreview = gallery().querySelector("pre.excalidraw-reference-markdown");
    const panelStyle = win.getComputedStyle(gallery().querySelector('[role="tabpanel"]'));
    check(parseFloat(panelStyle.paddingTop) >= 8 && parseFloat(panelStyle.paddingBottom) >= 8 &&
      markdownPreview?.getAttribute("aria-label") === "Markdown preview" &&
      Math.abs(markdownPreview.getBoundingClientRect().width - gallery().getBoundingClientRect().width) < 1,
      "the options panel needs vertical padding and the Markdown preview needs the full dialog width");
    alias.value = "200";
    alias.dispatchEvent(new win.Event("input", { bubbles: true }));
    await click(option("Show reference shape"));
    await waitForReferenceImage("the visibility toggle rerenders the cropped image");
    const reference = "#^clippedarea=large-member,hideShape=true";
    check(code() === `![[.../${consumerFile.name}${reference}|200]]`, "Markdown preview did not shorten the path or retain the options");
    const clipboard = win.navigator.clipboard;
    const write = Object.getOwnPropertyDescriptor(clipboard, "writeText");
    const copies = [];
    Object.defineProperty(clipboard, "writeText", { configurable: true, value: async value => { copies.push(value); } });
    try {
      copyButton("Copy link").click();
      await c.waitFor(() => copies.length === 1 && !gallery(), "Copy link writes Markdown and closes the modal");
      check(copies[0] === `[[${consumerFile.path}${reference}|200]]`, "Copy link did not preserve the full destination, alias and visibility");
      await changeSelection(["small-member", "large-member"], true);
      view.copyLinkToSelectedElementToClipboard("");
      check(activeTab() === "Area" && primary() === "Copy link" && code() === `[[.../${consumerFile.name}${reference}]]`,
        "area, clipping, visibility or link format was not remembered for this group selection");
      tab("Group").click();
      check(primary() === "Copy embed", "area copy format leaked into the group reference");
      tab("Area").click();
      check(primary() === "Copy link", "changing tabs lost the last copy action");
      option("Anchor to 100% of original size").click();
      copyButton("Copy embed").click();
      await c.waitFor(() => copies.length === 2 && !gallery(), "Copy embed writes Markdown and closes the modal");
      check(copies[1] === `![[${consumerFile.path}${reference}|100%]]`, "Copy embed did not use the full anchored destination");
    } finally {
      if (write) Object.defineProperty(clipboard, "writeText", write);
      else delete clipboard.writeText;
    }
    const settingsPath = app.vault.configDir + "/plugins/obsidian-excalidraw-plugin/data.json";
    await c.waitFor(async () => {
      const group = JSON.parse(await app.vault.adapter.read(settingsPath)).copyImageReference?.group;
      return group?.tab === "area" && group.clippedArea && group.references?.clippedArea?.format === "embed" &&
        group.references.clippedArea.anchor && group.references.clippedArea.showShape === false;
    }, "tab and variant preferences are saved to data.json");

    const canvas = view.containerEl.querySelector("canvas.interactive");
    const editor = view.containerEl.querySelector(".excalidraw");
    const bounds = canvas.getBoundingClientRect();
    editor.focus();
    await env.input("Input.dispatchMouseEvent", { type: "mouseMoved", x: bounds.x + bounds.width / 2,
      y: bounds.y + bounds.height / 2, button: "none" });
    const anchoredFragment = "#^group=anchor-source|100%";
    const pasteTarget = file.path + anchoredFragment;
    const paste = new win.DataTransfer();
    paste.setData("text/plain", `![[${pasteTarget}]]`);
    editor.dispatchEvent(new win.ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: paste }));
    const pasted = drawingView => drawingView.getViewElements().find(element => element.type === "image" &&
      drawingView.excalidrawData.getFile(element.fileId)?.file === file &&
      drawingView.excalidrawData.getFile(element.fileId).linkParts.original.includes("group=anchor-source"));
    await c.waitFor(() => pasted(view), "group wiki embed pasted as a drawing image");
    const verifyAnchor = drawingView => {
      const image = pasted(drawingView), descriptor = drawingView.excalidrawData.getFile(image.fileId);
      check(descriptor.linkParts.original.endsWith(anchoredFragment) && image.customData?.isAnchored,
        "the drawing image lost its 100% anchor: " + descriptor.linkParts.original);
      check(Math.abs(image.width - descriptor.size.width) < 1 && Math.abs(image.height - descriptor.size.height) < 1,
        "anchored pasted image did not use its intrinsic dimensions");
    };
    check(view.excalidrawData.getFile(pasted(view).fileId).linkParts.original === pasteTarget,
      "canvas paste changed the full drawing destination");
    verifyAnchor(view);
    const reopened = await env.saveReopen(view);
    // Obsidian may shorten the serialized path according to its link settings.
    check((await app.vault.read(consumerFile)).includes(anchoredFragment + "]]"), "saving removed the anchor from the drawing file");
    await c.waitFor(() => pasted(reopened) && reopened.excalidrawData.getFile(pasted(reopened).fileId).size.width > 0,
      "pasted drawing image loads after reopening");
    verifyAnchor(reopened);
    return { assertions: ["native SVG and PNG share the Euclidean ellipse offset", "sharp diamond offsets round their vertices", "rotated rounded rectangles use tight bounds", "background clips and bound text stays visible",
      "default and zero padding, missing and unsupported targets", "inline masks are unique", "frameless toolbar previews, cancels and commits one undoable source change",
      "nested preview restores the visibility draft on view changes and cancels without editing the scene",
      "closed line polygons clip in PNG", "a single group member and the largest shape in a whole group preview from the live scene",
      "selection defaults, tab preferences and separate copy actions preserve reference options in data.json",
      "the modal shortens only the displayed path", "an anchored group embed retains its size and link after canvas paste and reopen"] };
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

  await c.case(`native:embed-regressions:${context}:markdown-math`, ["P05"], async () => {
    const loader = p.ea.getEmbeddedFilesLoader(false);
    const samples = [];
    for (const expression of ["x+y", "x+y+z=42", "x+y+z=42"]) {
      const result = await loader.renderMarkdownToSVG(note, "Before $" + expression + "$ after", {
        width: 410, fontFamily: "", fontColor: "", border: { enabled: false, color: "" },
        css: "", paddingBottom: 8,
      });
      const text = await (await win.fetch(result.dataURL)).text();
      const root = new win.DOMParser().parseFromString(text, "image/svg+xml");
      const host = root.querySelector(".excalidraw-md-host");
      check(host?.textContent.includes("Before") && host.textContent.includes("after"), "Markdown prose lost");
      const math = host.querySelector("mjx-container");
      check(math && math.querySelectorAll("mjx-c, use, path").length >= expression.length,
        "Missing rendered formula glyphs for " + expression);
      if (math.querySelector("mjx-c")) {
        check(text.includes(".excalidraw-md-host mjx-"), "Missing scoped MathJax CHTML rules");
      }
      const decoded = new win.Image();
      decoded.src = result.dataURL;
      await decoded.decode();
      check(decoded.naturalWidth === 410 && decoded.naturalHeight > 8, "Markdown equation image did not decode");
      samples.push(decoded.naturalHeight);
    }
    check(samples[1] === samples[2], "Warm formula dimensions changed");
    return { assertions: ["Math and surrounding prose survive new glyphs and warm reuse", "owner-window SVG decoding"], samples };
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
    const previousRegistry = p.settings.userFonts;
    const previousCompression = p.settings.compress;
    const missingPath = env.prefix + "/Late Sync.otf";
    p.settings.legacyVaultFontPath = file.path;
    p.settings.additionalFonts = [file.path, missingPath];
    p.settings.userFonts = { folder: env.prefix + "/Fonts", network: "offline",
      registry: [], offered: [], favorites: [], migrationVersion: 0 };
    p.settings.compress = false;
    p.settings.desktopUIMode = "full";
    const lib = p.getCLIRuntime();
    const missingFamily = "com.sketch-your-mind.excalidraw.vault:" + missingPath;
    let systemCapability;
    try {
      const manager = p.getFontManager();
      await manager.registry.migrateSlots();
      const record = manager.registry.findLocal(file.path);
      check(record && /@[a-f0-9]{64}$/.test(record.id), "legacy migration did not store an internal identity and fingerprint");
      const family = record.id;
      p.fontManager.updateLocalFontMigration();
      const builtIn = lib.Fonts.registered.get(5)?.fontFaces[0]?.urls[0];
      check(typeof builtIn === "string" && builtIn.startsWith("data:"), "expected an offline WOFF2 fixture");
      const woff2 = Uint8Array.from(atob(builtIn.slice(builtIn.indexOf(",") + 1)), char => char.charCodeAt(0));
      const woff2File = await app.vault.createBinary(env.prefix + "/Bundled.woff2", woff2.buffer);
      const oldWoff2Path = woff2File.path;
      const oldWoff2 = "com.sketch-your-mind.excalidraw.vault:" + oldWoff2Path;
      await app.fileManager.renameFile(file, env.prefix + "/Renamed Fixture.otf");
      await manager.setOffered(record, false);
      check(record.assets[0].path === file.path && manager.registry.find(family) === record,
        "moving or removing a font from the picker changed its identity");
      const text = { type: "text", text: "AAA AAA", rawText: "AAA AAA", originalText: "AAA AAA",
        width: 84, height: 24, fontSize: 20, x: 100 };
      const [legacy, missing, oldPath] = lib.restoreElements([
        { ...text, id: "oldfnt01", y: 100 },
        { ...text, id: "latefnt1", y: 200 },
        { ...text, id: "oldwoff2", y: 300, fontFamily: oldWoff2 },
      ], null);
      const json = template.match(/```json\s*([\s\S]*?)\s*```/)[1];
      const scene = JSON.parse(json);
      scene.elements.push({ ...legacy, fontFamily: 4 }, { ...missing, fontFamily: missingFamily }, oldPath);
      const view = await env.openDrawing("Local-font", {}, template.replace(json, JSON.stringify(scene)));
      const api = view.excalidrawAPI;
      const element = id => api.getSceneElements().find(candidate => candidate.id === id);
      await c.waitFor(() => manager.registry.findLocal(oldWoff2Path), "remember unconfigured path-based font");
      const recovered = manager.registry.findLocal(oldWoff2Path);
      check(element(oldPath.id)?.fontFamily === oldWoff2 && !manager.registry.settings.offered.includes(recovered.id),
        "opening an unconfigured path-based font did not record its alias independently of the picker");
      check(recovered.metadata.format === "woff2" && recovered.metadata.metrics?.ascender > 0,
        "WOFF2 did not yield real metrics from the shared decoder");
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
      const settingsButton = () => doc.querySelector(".FontPicker__footer .excalidraw-configure-fonts");
      await c.waitFor(() => settingsButton()?.querySelector("svg"), "configure fonts button with Lucide icon");
      if (context === "popout") {
        const bounds = nativeWindow.getBounds();
        const minimum = nativeWindow.getMinimumSize();
        try {
          nativeWindow.setMinimumSize(360, minimum[1]);
          nativeWindow.setSize(388, Math.max(700, bounds.height));
          await c.waitFor(() => win.innerWidth < 430, "narrow native drawing window");
          await c.waitFor(() => {
            const rect = settingsButton()?.closest(".properties-content")?.getBoundingClientRect();
            return rect?.width && rect.left >= 0 && rect.right <= win.innerWidth;
          }, "font picker repositions within the narrow popout");
        } finally {
          nativeWindow.setBounds(bounds);
          nativeWindow.setMinimumSize(...minimum);
        }
      }
      check(app.commands.executeCommandById("command-palette:open"), "command palette command was not available");
      await c.waitFor(() => !settingsButton() && api.getAppState().openPopup !== "fontFamily",
        "the Obsidian command palette dismisses the font picker");
      const palette = doc.querySelector(".prompt") ?? document.querySelector(".prompt");
      check(palette, "command palette did not open");
      palette.querySelector("input").dispatchEvent(new palette.ownerDocument.defaultView.KeyboardEvent("keydown", {
        key: "Escape", code: "Escape", bubbles: true,
      }));
      await c.waitFor(() => !palette.isConnected, "command palette closes before continuing");
      await click(trigger);
      await c.waitFor(settingsButton, "font picker reopens after the command palette");
      const hint = doc.querySelector(".FontPicker__tip");
      check(hint?.textContent.includes("Drag a font to pin") && hint.querySelector(".FontPicker__tip-icon"),
        "the default pin hint or its icon was replaced");
      check(win.getComputedStyle(settingsButton()).boxShadow === "none",
        "Configure fonts inherited a native button shadow");
      check(settingsButton().getBoundingClientRect().top >= hint.getBoundingClientRect().bottom,
        "Configure fonts must appear below the pin hint");
      check(manager.getFontProviders().google.availableFonts.length === 0, "Google fonts appeared before setup");
      await click(settingsButton);
      const panel = () => app.setting.modalEl?.querySelector(".excalidraw-font-settings");
      const settingsButtonByName = (name, root = panel()) =>
        [...root?.querySelectorAll("button") || []].find((button) => button.textContent.trim() === name);
      const checkWidths = async (root) => {
        await c.waitFor(() => root.clientWidth > 0, "font settings visible for width check");
        const owner = root.ownerDocument.defaultView;
        const previous = root.style.inlineSize;
        try {
          for (const width of [280, 390, 585, 850]) {
            root.style.inlineSize = "min(100%, " + width + "px)";
            const bounds = root.getBoundingClientRect();
            check(root.scrollWidth <= root.clientWidth + 2,
              "font settings overflow at " + width + "px (" + root.clientWidth + "/" + root.scrollWidth + "): " +
              [...root.querySelectorAll("*")].filter((el) => el.getBoundingClientRect().right > bounds.right + 2)
                .slice(0, 5).map((el) => el.className + " " + owner.getComputedStyle(el).display).join(", "));
            for (const control of root.querySelectorAll("button, select, input, .setting-item-info")) {
              const rect = control.getBoundingClientRect();
              check(!rect.width || rect.left >= bounds.left - 2 && rect.right <= bounds.right + 2,
                control.textContent.trim().slice(0, 40) + " is clipped at " + width + "px");
            }
          }
        } finally { root.style.inlineSize = previous; }
      };
      const stepLabel = () => panel()?.querySelector('[aria-current="step"]')?.textContent;
      await c.waitFor(() => panel()?.textContent.includes("Set up additional fonts"), "first Configure fonts opens setup");
      check(panel().textContent.includes("one-time setup") && panel().textContent.includes("legacy local font"),
        "the introduction did not explain setup or the legacy local font");
      check(panel().textContent.includes("System fonts (this device)") &&
        panel().textContent.includes("without copying them into your vault"), "the font overview omits the system font disclosure");
      check(stepLabel() === "1Font types" && panel().querySelectorAll(".excalidraw-font-setup-steps li").length === 2,
        "the overview did not show the current step and the next step");
      await checkWidths(panel());
      const pressSettings = async (label, root = panel()) => {
        const button = settingsButtonByName(label, root);
        check(button, "Missing " + label);
        button.scrollIntoView({block: "center"});
        // A detached Settings window must become active before opening a child
        // modal. A synthetic click alone does not transfer Electron focus.
        if (["Manage offline fonts", "Manage vault fonts", "Manage system fonts", "Allow system font access", "Set font download preference"].includes(label)) {
          const owner = button.ownerDocument.defaultView;
          const settingsWindow = owner.require("@electron/remote").getCurrentWindow();
          settingsWindow.focus();
          button.focus({preventScroll: true});
          await c.waitFor(() => settingsWindow.isFocused() && button.ownerDocument.activeElement === button,
            "Settings is the active owner before opening its font dialog");
        }
        button.click();
      };
      // Management paints once immediately and again after the local catalog
      // resolves. Wait for that real request before opening children whose
      // callbacks would otherwise belong to the first, detached section.
      const openManagement = async label => {
        const google = manager.google;
        const load = google.loadCatalog;
        const original = Object.getOwnPropertyDescriptor(google, "loadCatalog");
        let pending;
        try {
          google.loadCatalog = function (...args) {
            return pending = load.apply(this, args);
          };
          p.openFontSettings();
          await c.waitFor(() => pending && settingsButtonByName(label), "font management opens " + label);
          let current;
          do {
            current = pending;
            await current;
          } while (current !== pending);
          await c.waitFor(() => settingsButtonByName(label)?.isConnected, "font management refreshed " + label);
        } finally {
          if (original) Object.defineProperty(google, "loadCatalog", original);
          else delete google.loadCatalog;
        }
      };
      const currentPolicy = manager.registry.settings.network;
      await pressSettings("Set up later");
      await c.waitFor(() => {
        const root = panel();
        return !root?.isConnected || !root.getClientRects().length || root.ownerDocument.hidden;
      }, "Set up later closes settings");
      check(!manager.registry.settings.setupComplete && manager.registry.settings.network === currentPolicy,
        "setting up later changed font preferences");
      p.openFontSettings();
      await c.waitFor(() => settingsButtonByName("Continue"), "setup returns after postponing");
      await pressSettings("Continue");
      check(stepLabel() === "2Choose your fonts", "Continue did not update the current step");
      const setupDownloads = () => panel().querySelector(".excalidraw-font-setup-downloads");
      check(panel().querySelector(".excalidraw-font-policies legend")?.textContent === "Download mode after setup",
        "the ongoing policy does not have a separate label");
      check(panel().querySelector("[data-font-policy]:checked").value === "manual", "explicit download is not the recommended policy");
      check(panel().textContent.includes("Download fonts in Advance"), "setup does not explain that fonts can be downloaded in advance");
      check(panel().querySelectorAll("[data-font-policy]").length === 4, "setup must explain four download modes");
      await c.waitFor(() => settingsButtonByName("Finish setup and save 9 fonts"), "setup names its planned downloads on the finish action");
      check(panel().textContent.includes("Your local font will stay in its current folder."),
        "setup does not explain where the existing local font stays");
      for (const policy of ["manual", "cache"]) {
        panel().querySelector('[data-font-policy="' + policy + '"]').click();
        const group = setupDownloads();
        check(group?.querySelector("legend")?.textContent === "Download when you finish setup" &&
          group.textContent.includes("Excalidraw.com-compatible Google Fonts") &&
          group.textContent.includes("CJK fonts"),
          "upfront downloads weren't shown separately for " + policy);
      }
      panel().querySelector('[data-font-policy="on-demand"]').click();
      check(!setupDownloads(), "load as needed still offers upfront downloads");
      await checkWidths(panel());
      panel().querySelector('[data-font-policy="manual"]').click();
      await checkWidths(panel());
      await pressSettings("Manage vault fonts");
      const chooser = () => panel()?.ownerDocument.querySelector(".excalidraw-vault-font-manager");
      const pickerChecks = () => [...chooser().querySelectorAll('[aria-label$="Show in picker"]')];
      const moveChecks = () => [...chooser().querySelectorAll('[aria-label$="Move to fonts folder"]')];
      await c.waitFor(() => chooser()?.querySelectorAll('[aria-label$="Show in picker"]').length >= 2, "vault font manager discovers vault files in setup");
      const fontDocument = chooser().ownerDocument;
      const fixtureRow = chooser().querySelector(`[data-vault-font="${record.id}"]`);
      check(fixtureRow, "the chooser is missing the local font fixture");
      fixtureRow.scrollIntoView({block: "nearest"});
      const fixturePreview = () => {
        const family = fixtureRow.querySelector(".excalidraw-font-management-name span")?.style.fontFamily?.replaceAll('"', "");
        return family && [...fontDocument.fonts].find((face) => face.family.replaceAll('"', "") === family && face.status === "loaded");
      };
      await c.waitFor(fixturePreview, "vault chooser renders the fixture in its own typeface");
      const preview = fixturePreview();
      await checkWidths(chooser().querySelector(".modal-content"));
      const setupOptions = () => fontDocument.querySelector(".excalidraw-vault-font-file-options");
      const openSetupOptions = async () => {
        fixtureRow.querySelector('[aria-label$="File options"]').click();
        await c.waitFor(() => setupOptions()?.querySelector(".checkbox-container"), "setup font row opens file options");
        return setupOptions().querySelector(".checkbox-container");
      };
      const closeSetupOptions = () => setupOptions().closest(".modal-container")
        .querySelector(".modal-close-button, .modal-header-button").click();
      const setupEmbedding = await openSetupOptions();
      check(setupEmbedding.classList.contains("is-enabled"), "setup did not show the default embedding choice");
      setupEmbedding.click();
      closeSetupOptions();
      check(record.externalEmbedding === undefined, "a draft embedding option was persisted before finishing setup");
      const stagedEmbedding = await openSetupOptions();
      check(!stagedEmbedding.classList.contains("is-enabled"), "setup lost the staged embedding choice");
      stagedEmbedding.click();
      closeSetupOptions();
      const filter = chooser().querySelector('input[type="search"]');
      const filterBy = (value) => {
        filter.value = value;
        filter.dispatchEvent(new fontDocument.defaultView.Event("input", {bubbles: true}));
      };
      filterBy(env.prefix + "/");
      await pressSettings("Show all filtered fonts", chooser());
      check(pickerChecks().filter((input) => !input.closest('[data-vault-font]').textContent.includes("Missing font file"))
        .every((input) => input.checked), "bulk Show did not select the filtered files");
      filterBy(file.basename);
      check(pickerChecks().length === 1,
        "filter did not narrow the vault font choices");
      moveChecks()[0].click();
      await pressSettings("Hide all filtered fonts", chooser());
      check(!pickerChecks()[0].checked && moveChecks()[0].checked, "bulk Hide also changed the staged move");
      filterBy("");
      check(chooser().querySelector(`[data-vault-font="${recovered.id}"] input`).checked,
        "bulk Hide changed a shown font outside the filtered results");
      check(chooser().textContent.includes("Fonts with changes: 2"), "staged count includes changes outside the current filter");
      filterBy(env.prefix + "/");
      await pressSettings("Show all filtered fonts", chooser());
      check(!settingsButtonByName("Show more", chooser()), "vault files still require pagination");
      for (const move of moveChecks()) if (!move.checked) move.click();
      await pressSettings("Apply changes", chooser());
      check(!fontDocument.fonts.has(preview), "closing the chooser retained a preview face");
      panel().querySelector('[data-font-policy="offline"]').click();
      check(!setupDownloads(), "offline mode still offers upfront downloads");
      await pressSettings("Finish setup");
      await c.waitFor(() => settingsButtonByName("Set font download preference") && manager.registry.settings.setupComplete,
        "setup saves and opens ongoing management");
      const guidance = [...panel().children].slice(0, 2).map((element) => element.textContent);
      check(guidance[0].startsWith("Drawings save font references.") && guidance[0].includes("install those same fonts") &&
        guidance[1].includes("nine supported Google Fonts") && guidance[1].includes("fallback font"),
        "Fonts settings open with practical sharing and Excalidraw.com compatibility guidance");
      check(!panel().querySelector('[data-font-policy]'), "download modes are still displayed on the main Fonts page");
      const saved = (await p.loadData()).userFonts;
      check(saved.setupComplete, "setup completion was not persisted");
      const managedPath = manager.registry.localFolder + "/" + woff2File.name;
      const savedFont = saved.registry.find(({id}) => id === recovered.id);
      check(savedFont?.assets[0].path === managedPath && savedFont.aliases.includes(oldWoff2Path) &&
        !app.vault.getFileByPath(oldWoff2Path) && app.vault.getFileByPath(managedPath),
        "the wizard move did not persist the new location and preserve the old alias");
      manager.registry.find(recovered.id).assets[0].path = oldWoff2Path;
      await p.saveSettings();
      await p.onExternalSettingsChange();
      await c.waitFor(() => manager.registry.find(recovered.id)?.assets[0].path === managedPath,
        "the registry repairs a stale saved path without opening a drawing");
      await c.waitFor(async () => (await p.loadData()).userFonts.registry
        .some(({id, assets}) => id === recovered.id && assets[0].path === managedPath),
        "the repaired path is saved");
      check(manager.getFontProviders().google.availableFonts.length === 0, "unavailable Google fonts were listed offline");
      check(manager.getFontProviders()["com.sketch-your-mind.excalidraw.vault"].availableFonts.some(
        ({id, label}) => recovered.id.endsWith(":" + id) && label === recovered.label),
        "font moved during setup is absent or shown as missing in the picker");
      const vaultDialog = () => panel()?.ownerDocument.querySelector(".excalidraw-vault-font-manager");
      const vaultReady = () => vaultDialog()?.querySelector("fieldset:not([disabled])");
      const vaultRow = () => vaultDialog()?.querySelector(`[data-vault-font="${recovered.id}"]`);
      const vaultCheck = () => vaultRow()?.querySelector('input[type="checkbox"]');
      const setVaultFilter = (selector, value, event) => {
        const control = vaultDialog().querySelector(selector);
        control.value = value;
        control.dispatchEvent(new control.ownerDocument.defaultView.Event(event, {bubbles: true}));
      };
      await pressSettings("Manage vault fonts");
      await c.waitFor(() => vaultReady() && vaultCheck(), "vault font manager opens with registered fonts");
      vaultRow().scrollIntoView({block: "nearest"});
      check(vaultCheck().checked && !panel().querySelector('details[data-font-options="vault"]'),
        "vault visibility is missing from the manager or the old settings list is still displayed");
      const managedSample = () => {
        const name = vaultRow()?.querySelector(".excalidraw-font-management-name span");
        const family = name?.style.fontFamily?.replaceAll('"', "");
        return family && [...name.ownerDocument.fonts].find((face) => face.family.replaceAll('"', "") === family && face.status === "loaded");
      };
      await c.waitFor(managedSample, "managing a registered vault font renders its own fontface");
      const managementDocument = vaultDialog().ownerDocument;
      const previewFace = managedSample();
      await checkWidths(vaultDialog().querySelector(".modal-content"));
      check(!vaultRow().querySelector('[aria-label$="Move to fonts folder"]'), "managed fonts still offer an unnecessary move");
      vaultRow().querySelector('[aria-label$="File options"]').click();
      const options = () => vaultDialog()?.ownerDocument.querySelector(".excalidraw-vault-font-file-options");
      await c.waitFor(() => options()?.textContent.includes(managedPath), "vault font opens file options with its saved path");
      check(options().textContent.includes("Allow embedding in external SVGs"), "vault file options lost the embedding control");
      const svgToggle = () => options()?.querySelector(".checkbox-container");
      check(svgToggle()?.classList.contains("is-enabled"), "eligible vault font embedding is disabled by default");
      svgToggle().click();
      await c.waitFor(async () => (await p.loadData()).userFonts.registry
        .some(({id, externalEmbedding}) => id === recovered.id && externalEmbedding === false),
        "explicit SVG embedding opt-out is saved");
      check(!manager.canInlineFont(recovered.id), "export ignores the opt-out set from file options");
      options().closest(".modal-container").querySelector(".modal-close-button, .modal-header-button").click();
      vaultCheck().click();
      setVaultFilter('input[type="search"]', "No matching font fixture", "input");
      check(!vaultRow() && manager.registry.settings.offered.includes(recovered.id),
        "filtering did not hide the row or picker visibility saved before Apply");
      setVaultFilter('input[type="search"]', woff2File.basename, "input");
      check(vaultCheck() && !vaultCheck().checked, "searching by filename lost the staged visibility");
      await pressSettings("Apply changes", vaultDialog());
      await c.waitFor(async () => !vaultDialog() && !(await p.loadData()).userFonts.offered.includes(recovered.id),
        "applying vault font visibility saves and closes the manager");
      check(!managementDocument.fonts.has(previewFace) && app.vault.getFileByPath(managedPath),
        "closing management retained the fontface or hiding the font removed its file");
      await pressSettings("Manage vault fonts");
      await c.waitFor(() => vaultReady() && vaultCheck(), "vault font manager reopens");
      setVaultFilter('select[aria-label="Picker visibility"]', "hidden", "change");
      check(vaultCheck() && !vaultCheck().checked && [...vaultDialog().querySelectorAll('[aria-label$="Show in picker"]')]
        .every((input) => !input.checked), "hidden-font filter includes a shown font");
      vaultCheck().click();
      await pressSettings("Apply changes", vaultDialog());
      await c.waitFor(async () => !vaultDialog() && (await p.loadData()).userFonts.offered.includes(recovered.id),
        "an existing vault font can be restored to the picker after filtering");
      const outside = env.prefix + "/assets/deep/" + woff2File.name;
      await app.fileManager.renameFile(app.vault.getFileByPath(managedPath), outside);
      manager.registry.find(recovered.id).assets[0].path = managedPath;
      await p.saveSettings();
      await pressSettings("Manage vault fonts");
      const moveBack = () => vaultRow()?.querySelector('[aria-label$="Move to fonts folder"]');
      await c.waitFor(async () => (await p.loadData()).userFonts.registry
        .some(({id, assets}) => id === recovered.id && assets[0].path === outside) && vaultReady() && moveBack(),
        "management repairs the external move and offers to move the font back");
      moveBack().click();
      await pressSettings("Apply changes", vaultDialog());
      await c.waitFor(() => !vaultDialog() && app.vault.getFileByPath(managedPath) && !app.vault.getFileByPath(outside),
        "the unified manager moves a rediscovered font back to the Fonts folder");
      const moveName = "Hidden move.otf";
      const conflictName = "Hidden conflict.otf";
      const moveSource = env.prefix + "/" + moveName;
      const conflictSource = env.prefix + "/" + conflictName;
      const embeddingSource = env.prefix + "/Hidden SVG preference.otf";
      const moveDestination = manager.registry.localFolder + "/" + moveName;
      const conflictDestination = manager.registry.localFolder + "/" + conflictName;
      await app.vault.createBinary(moveSource, bytes.buffer);
      await app.vault.createBinary(conflictSource, bytes.buffer);
      // Use distinct bytes so the existing local fixture's saved identity can't supply this preference.
      const embeddingBytes = new Uint8Array(bytes.length + 4);
      embeddingBytes.set(bytes);
      embeddingBytes.set([83, 86, 71, 33], bytes.length);
      await app.vault.createBinary(embeddingSource, embeddingBytes.buffer);
      const originalDestination = await app.vault.createBinary(conflictDestination, bytes.buffer);
      await pressSettings("Manage vault fonts");
      const hiddenRow = (path) => vaultDialog()?.querySelector(`[data-vault-font="${path}"]`);
      await c.waitFor(() => vaultReady() && hiddenRow(moveSource) && hiddenRow(embeddingSource),
        "the manager discovers the unregistered font files");
      const vaultContent = vaultDialog().querySelector(".modal-content");
      const previousVaultWidth = vaultContent.style.inlineSize;
      try {
        for (const width of [280, 390, 585]) {
          vaultContent.style.inlineSize = "min(100%, " + width + "px)";
          const registeredBox = vaultCheck().getBoundingClientRect();
          const discoveredBox = hiddenRow(moveSource).querySelector('input[type="checkbox"]').getBoundingClientRect();
          check(Math.abs(registeredBox.left - discoveredBox.left) <= 1,
            "vault picker checkboxes shift when a row has a file-options menu or move action at " + width + "px");
        }
      } finally { vaultContent.style.inlineSize = previousVaultWidth; }
      setVaultFilter('select[aria-label="Picker visibility"]', "hidden", "change");
      const ownerDocument = vaultDialog().ownerDocument;
      const ownerWindow = ownerDocument.defaultView.require("@electron/remote").getCurrentWindow();
      const visibility = vaultDialog().querySelector('select[aria-label="Picker visibility"]');
      ownerWindow.focus();
      visibility.focus({preventScroll: true});
      await c.waitFor(() => ownerWindow.isFocused() && ownerDocument.activeElement === visibility && vaultReady(),
        "vault font manager owns focus after filtering");
      const enclosingOptions = hiddenRow(embeddingSource)?.querySelector('[aria-label$="File options"]');
      check(enclosingOptions?.isConnected && enclosingOptions.ownerDocument === ownerDocument,
        "an unregistered vault font lacks file options");
      enclosingOptions.scrollIntoView({block: "center"});
      enclosingOptions.click();
      await c.waitFor(() => options()?.textContent.includes(embeddingSource), "discovered font opens its own file options");
      await c.waitFor(() => svgToggle(), "the discovered font's metadata supplies its SVG toggle");
      check(svgToggle().classList.contains("is-enabled") && !manager.registry.findLocal(embeddingSource),
        "opening file options registered the discovered font or misreported its default");
      svgToggle().click();
      await c.waitFor(async () => (await p.loadData()).userFonts.registry.some(({aliases, externalEmbedding}) =>
        aliases.includes(embeddingSource) && externalEmbedding === false), "SVG opt-out persists for the discovered font");
      const embeddingRecord = manager.registry.findLocal(embeddingSource);
      check(embeddingRecord && !manager.registry.settings.offered.includes(embeddingRecord.id) && !manager.canInlineFont(embeddingRecord.id),
        "saving an export preference made the font visible or ignored the preference");
      options().closest(".modal-container").querySelector(".modal-close-button, .modal-header-button").click();
      const [hiddenText] = lib.restoreElements([{...text, id: "svg-off1", fontFamily: embeddingRecord.id}], null);
      const hiddenSvg = await lib.exportToSvg({elements: [hiddenText], appState: api.getAppState()});
      const hiddenPreview = await lib.exportToSvg({elements: [hiddenText], appState: api.getAppState(), inlineRestrictedFonts: true});
      check(hiddenSvg.querySelector("text") && !hiddenSvg.innerHTML.includes("data:font/otf") &&
        hiddenPreview.innerHTML.includes("data:font/otf"), "the discovered font's SVG option affected the wrong export path");
      for (const path of [moveSource, conflictSource]) hiddenRow(path).querySelector('[aria-label$="Move to fonts folder"]').click();
      const renameFile = app.fileManager.renameFile;
      let resumeMove;
      const holdMove = new Promise((resolve) => { resumeMove = resolve; });
      app.fileManager.renameFile = async function (file, path) {
        if (path === moveDestination) await holdMove;
        return renameFile.call(this, file, path);
      };
      const vaultStatus = () => vaultDialog()?.querySelector('[role="status"]');
      try {
        await pressSettings("Apply changes", vaultDialog());
        await c.waitFor(() => vaultStatus()?.textContent.includes("Updating " + moveSource), "a pending vault move announces its path");
        check(settingsButtonByName("Apply changes", vaultDialog()).disabled, "Apply is enabled while moves are running");
      } finally {
        app.fileManager.renameFile = renameFile;
        resumeMove();
      }
      await c.waitFor(() => vaultStatus()?.textContent.includes(conflictSource) &&
        vaultStatus()?.textContent.includes("already exists at the destination"), "the failed move names the file and collision");
      check(app.vault.getFileByPath(moveDestination) && !app.vault.getFileByPath(moveSource) &&
        app.vault.getFileByPath(conflictDestination) === originalDestination && app.vault.getFileByPath(conflictSource),
        "a successful move did not finish, or the conflict overwrote a file");
      check(!manager.registry.settings.registry.some(({assets}) => assets.some(({path}) => path === moveDestination)),
        "moving a hidden font silently registered the moved copy");
      await app.fileManager.renameFile(originalDestination, manager.registry.localFolder + "/Preserved conflict.otf");
      await pressSettings("Apply changes", vaultDialog());
      await c.waitFor(() => !vaultDialog() && app.vault.getFileByPath(conflictDestination) && !app.vault.getFileByPath(conflictSource),
        "retry applies just the failed move and closes the modal");
      await checkWidths(panel());
      const downloadDialog = () => panel()?.ownerDocument.querySelector(".excalidraw-font-download-preferences");
      const openDownloadDialog = async (policy) => {
        await pressSettings("Set font download preference");
        await c.waitFor(() => downloadDialog()?.querySelectorAll('[data-font-policy]').length === 4,
          "download preferences open with the four setup modes");
        check(downloadDialog().querySelector('[data-font-policy]:checked').value === policy &&
          settingsButtonByName("Apply changes", downloadDialog()).disabled,
          "download preferences did not load the saved mode");
      };
      const chooseDownloadPolicy = (value) => downloadDialog().querySelector(`[data-font-policy="${value}"]`).click();
      const applyDownloadPolicy = async (value) => {
        const previous = manager.registry.settings.network;
        await openDownloadDialog(previous);
        chooseDownloadPolicy(value);
        check((await p.loadData()).userFonts.network === previous, "a download mode saved before Apply");
        await pressSettings("Apply changes", downloadDialog());
        await c.waitFor(async () => !downloadDialog() && (await p.loadData()).userFonts.network === value,
          "download preferences close and persist the applied mode");
      };
      await openDownloadDialog("offline");
      await checkWidths(downloadDialog().querySelector(".modal-content"));
      chooseDownloadPolicy("cache");
      const dismissDownloads = downloadDialog().closest(".modal-container").querySelector(".modal-close-button, .modal-header-button");
      check(dismissDownloads, "download preferences have a close button");
      dismissDownloads.click();
      await c.waitFor(() => !downloadDialog(), "download preferences can be closed without applying");
      check((await p.loadData()).userFonts.network === "offline", "closing the dialog changed download preferences");
      const moreOptions = () => [...panel()?.querySelectorAll(".setting-item") ?? []]
        .find((row) => row.querySelector(".setting-item-name")?.textContent.startsWith("More Google Fonts"));
      manager.registry.settings.offered.push("google:Uncatalogued Fixture");
      await applyDownloadPolicy("manual");
      await c.waitFor(() => settingsButtonByName("Download catalogue", moreOptions()), "management names the first catalogue download");
      check(!settingsButtonByName("Manage offline fonts", moreOptions()),
        "additional saved font references exposed offline management before a catalogue download");
      manager.registry.settings.offered = manager.registry.settings.offered.filter((id) => id !== "google:Uncatalogued Fixture");
      const refreshCatalog = manager.google.refreshCatalog;
      const catalogFeedback = () => panel().querySelector("[data-font-catalog-status]");
      try {
        for (const [result, message] of [["updated", "Catalogue updated."], ["unchanged", "Catalogue is already up to date."],
          ["failed", "Couldn’t download the catalogue. Try again."]]) {
          let complete;
          manager.google.refreshCatalog = () => new Promise((resolve, reject) => {
            complete = () => result === "failed" ? reject(Error("Fixture request failed")) : resolve(result);
          });
          await pressSettings("Download catalogue");
          check(catalogFeedback().textContent === "Updating catalogue…", "catalogue refresh did not announce progress");
          complete();
          await c.waitFor(() => catalogFeedback()?.textContent === message, "catalog feedback displays " + result);
        }
      } finally { manager.google.refreshCatalog = refreshCatalog; }
      const firstFontControl = panel().querySelector('input[aria-label="Font assets folder"]');
      const fontTypeSection = panel().querySelector("h3");
      check(firstFontControl.compareDocumentPosition(fontTypeSection) & 4, "font folder settings are below the font sections");
      check([...panel().querySelectorAll("button")].filter((button) => button.textContent === "Download CJK fonts").length === 1,
        "CJK is not displayed as a single download");
      const installCjk = manager.installCjk;
      let finishCjk;
      try {
        manager.installCjk = (_languages, _download, progress) => {
          progress(1, 206, 1000);
          return new Promise((resolve) => { finishCjk = resolve; });
        };
        await pressSettings("Download CJK fonts");
        check(panel().textContent.includes("Downloading CJK fonts · 1 of 206 subsets") &&
          !panel().textContent.includes("0 of 206 subsets available"), "CJK lists both live progress and a stale installed count");
      } finally {
        manager.installCjk = installCjk;
        finishCjk?.();
      }
      await c.waitFor(() => !panel().hasAttribute("aria-busy"), "CJK replaces live progress with the installed state");
      await checkWidths(panel());

      const catalogFolder = manager.registry.folder + "/Google Fonts";
      await manager.google.ensureFolders(catalogFolder);
      const lastFamily = "Waiting for the Sunrise";
      const catalogNames = [...Array.from({length: 80}, (_, index) => "Preview Fixture " + String(index).padStart(2, "0")),
        lastFamily];
      await app.vault.adapter.write(catalogFolder + "/catalog.json", JSON.stringify({version: 1,
        families: [...catalogNames].reverse().map((name) => [name, "normal", ""]),
        categories: {[catalogNames[0]]: "monospace", [lastFamily]: "serif"},
      }));
      // Reload the fixture in the mounted Settings window. Closing and reopening
      // detached Settings can retire the window that owns a newly opened modal.
      await manager.google.loadCatalog();
      await applyDownloadPolicy("offline");
      await applyDownloadPolicy("manual");
      await c.waitFor(() => manager.registry.settings.network === "manual" && moreOptions() &&
        settingsButtonByName("Manage offline fonts", moreOptions()) && settingsButtonByName("Update catalogue", moreOptions()),
        "downloaded catalogue switches to Update and exposes offline management");
      const googleDocument = panel().ownerDocument;
      const previewSource = [...lib.Fonts.registered.values()].flatMap(({fontFaces}) =>
        fontFaces.flatMap(({urls}) => urls))
        .find((url) => typeof url === "string" && url.startsWith("data:font/woff2;") && url.length < 32000);
      check(previewSource, "expected a small WOFF2 preview fixture");
      const previewBytes = Uint8Array.from(atob(previewSource.slice(previewSource.indexOf(",") + 1)), char => char.charCodeAt(0));
      const previewFamilies = [];
      const downloads = [];
      const compatible = manager.google.compatibleFamilies;
      const downloadUrl = "https://fonts.gstatic.com/s/fontfixture/v1/fixture.woff2";
      const dialog = () => [panel()?.ownerDocument, googleDocument, doc, document]
        .map((owner) => owner?.querySelector(".excalidraw-font-chooser")).find(Boolean);
      const closeChooser = () => dialog()?.closest(".modal-container")?.querySelector(".modal-close-button, .modal-header-button");
      const originalFetch = window.fetch;
      window.fetch = async (url, options) => {
        const request = new URL(url, window.location.href);
        const family = request.searchParams.get("text");
        if (request.origin === "https://fonts.googleapis.com" && [...catalogNames, ...compatible].includes(family)) {
          previewFamilies.push(family);
          check(request.searchParams.get("family") === family + ":wght@400", "preview includes unexpected text");
          return new Response("@font-face { font-family: '" + family + "'; font-style: normal; font-weight: 400;" +
            " src: url(https://fonts.gstatic.com/l/font?kit=preview-fixture&skey=abc123&v=v1) format('woff2'); }");
        }
        if (request.href === "https://fonts.gstatic.com/l/font?kit=preview-fixture&skey=abc123&v=v1") return new Response(previewBytes);
        const install = request.searchParams.get("family")?.replace(":wght@400", "");
        if (request.origin === "https://fonts.googleapis.com" && [...catalogNames, ...compatible].includes(install)) {
          downloads.push(install);
          return new Response("@font-face { font-family: '" + install + "'; font-style: normal; font-weight: 400;" +
            " src: url(" + downloadUrl + ") format('woff2'); }");
        }
        if (request.href === downloadUrl) return new Response(previewBytes);
        return originalFetch(url, options);
      };
      try {
        check(settingsButtonByName("Open fonts folder"), "Fonts page does not offer a shortcut to its folder");
        check(!panel().textContent.includes("Previous CJK folder"), "legacy CJK folder is still displayed");
        check(moreOptions().querySelector(".excalidraw-custom-font-badge")?.textContent === "Custom" &&
          moreOptions().textContent.includes("fallback font on Excalidraw.com"), "settings do not explain the picker tag");
        await pressSettings("Manage offline fonts", moreOptions());
        const fontOption = (family) => [...dialog()?.querySelectorAll(".excalidraw-font-management-name") ?? []]
          .find((row) => row.textContent.trim() === family);
        const storeOffline = (family) => fontOption(family)?.parentElement.querySelector('input[type="checkbox"]');
        const shownNames = () => [...dialog().querySelectorAll(".excalidraw-font-management-name")].map((row) => row.textContent);
        const changeFilter = (label, value) => {
          const select = dialog().querySelector(`select[aria-label="${label}"]`);
          check(select, "missing " + label);
          select.value = value;
          select.dispatchEvent(new select.ownerDocument.defaultView.Event("change", {bubbles: true}));
        };
        check(JSON.stringify(shownNames()) === JSON.stringify(catalogNames), "catalog is not alphabetical");
        const loadedPreview = (family) => {
          const option = fontOption(family);
          const alias = option?.style.fontFamily.replaceAll('"', "");
          return alias && [...option.ownerDocument.fonts].find((face) => face.family.replaceAll('"', "") === alias &&
            face.status === "loaded");
        };
        await c.waitFor(() => loadedPreview(catalogNames[0]),
          "the chooser renders a remote catalog preview").catch((error) => {
          const row = fontOption(catalogNames[0]);
          throw Error(error.message + " " + JSON.stringify({
            previews: previewFamilies,
            row: row?.outerHTML,
            modalOpen: Boolean(dialog()),
            settingsVisible: Boolean(panel()?.getClientRects().length),
            document: googleDocument.title,
          }));
        });
        const firstFace = loadedPreview(catalogNames[0]);
        const previewDocument = fontOption(catalogNames[0]).ownerDocument;
        for (const [index, family] of catalogNames.slice(0, 56).entries()) {
          fontOption(family).scrollIntoView({block: "nearest"});
          await c.waitFor(() => loadedPreview(family), "scrolled preview " + index);
        }
        check(new Set(previewFamilies).size > 40, "scrolling stopped at the former preview limit");
        check(!previewFamilies.includes(lastFamily), "the chooser preloaded an offscreen family");
        check(!previewDocument.fonts.has(firstFace), "scrolling past 40 previews did not evict the oldest face");
        const search = dialog().querySelector('input[type="search"]');
        const searchFor = (text) => {
          search.value = text;
          search.dispatchEvent(new search.ownerDocument.defaultView.Event("input", {bubbles: true}));
        };
        storeOffline(catalogNames[0]).click();
        searchFor("waiting");
        await c.waitFor(() => loadedPreview(lastFamily), "search renders a new font after scrolling past 40 previews");
        storeOffline(lastFamily).click();
        check(!downloads.length && !manager.registry.find("google:" + lastFamily), "staged selections installed a font before Apply");
        await checkWidths(dialog().querySelector(".modal-content"));
        await pressSettings("Apply changes", dialog());
        await c.waitFor(() => !dialog() && manager.google.isLocal(lastFamily), "staged fonts download together and Apply closes");
        check(downloads.includes(lastFamily) && downloads.includes(catalogNames[0]) && manager.google.isLocal(lastFamily),
          "filtering lost a staged font or Apply did not install it");
        await pressSettings("Manage offline fonts", moreOptions());
        changeFilter("Offline availability", "stored");
        check(shownNames().join() === [catalogNames[0], lastFamily].join(), "offline filter did not limit the list to saved fonts");
        changeFilter("Font category", "serif");
        check(shownNames().join() === lastFamily, "category and offline filters do not combine");
        check(storeOffline(lastFamily).checked, "saved family is not checked");
        const installed = manager.registry.find("google:" + lastFamily);
        const path = installed.assets[0].path;
        const familyFolder = `${manager.registry.folder}/Google Fonts/${lastFamily}`;
        check(app.vault.getFolderByPath(familyFolder) && path === `${familyFolder}/${installed.assets[0].fingerprint}.woff2`,
          "the downloaded family is saved in a vault folder with spaces in its name");
        storeOffline(lastFamily).click();
        check(app.vault.getFileByPath(path), "unchecking removed a download before Apply");
        await pressSettings("Apply changes", dialog());
        await c.waitFor(() => !dialog() && !app.vault.getFileByPath(path), "Apply removes the downloaded file and closes");
        check(manager.registry.find(installed.id) === installed, "removing a download removed its stable font identity");
        check(![...previewDocument.fonts].some((face) => face.family.includes("excalidraw-preview-")),
          "closing the catalog chooser retained preview faces");
        const compatibleRow = () => [...panel()?.querySelectorAll(".setting-item") ?? []]
          .find((row) => row.querySelector(".setting-item-name")?.textContent === "Excalidraw.com-compatible Google Fonts");
        await pressSettings("Manage offline fonts", compatibleRow());
        check(compatible.every((name) => storeOffline(name) && !storeOffline(name).checked), "compatible downloads were preselected without local files");
        for (const name of compatible) storeOffline(name).click();
        const modal = dialog();
        const googleModal = modal.querySelector(".modal-content");
        const viewport = modal.querySelector(".excalidraw-font-choices");
        const fontGroup = modal.querySelector(".excalidraw-font-management-fields");
        const footer = modal.querySelector(".excalidraw-font-management-footer");
        const applyButton = settingsButtonByName("Apply changes", modal);
        const previousStyle = modal.style.cssText;
        try {
          for (const [width, height] of [[585, 540], [360, 480]]) {
            modal.style.width = `min(100%, ${width}px)`;
            modal.style.maxHeight = `min(100%, ${height}px)`;
            googleModal.scrollTop = 0;
            viewport.scrollTop = viewport.scrollHeight;
            const listBounds = viewport.getBoundingClientRect();
            const footerBounds = footer.getBoundingClientRect();
            const applyBounds = applyButton.getBoundingClientRect();
            check(listBounds.height > 0 && listBounds.bottom <= footerBounds.top + 1,
              `Apply footer overlaps the font previews at ${width}×${height}`);
            check(applyBounds.bottom <= Math.min(googleModal.getBoundingClientRect().bottom, modal.getBoundingClientRect().bottom) + 1,
              `the staged download count pushes Apply below the modal viewport at ${width}×${height}`);
            const lastPreview = [...viewport.querySelectorAll(".excalidraw-font-management-row")].at(-1);
            check(lastPreview.getBoundingClientRect().bottom <= listBounds.bottom + 1,
              `the last font preview cannot be scrolled into view at ${width}×${height}`);
          }
        } finally { modal.style.cssText = previousStyle; }
        check(fontGroup?.querySelector("legend")?.textContent === "Manage offline fonts" && !fontGroup.hasAttribute("aria-label"),
          "the font group has a native group label without Obsidian's hover tooltip");
        await pressSettings("Apply changes", dialog());
        await c.waitFor(() => !dialog() &&
          compatibleRow()?.textContent.includes("All compatible fonts are saved for offline use."), "all downloaded fonts show a complete status").catch((error) => {
            throw Error(error.message + " " + JSON.stringify({
              modalOpen: Boolean(dialog()), status: dialog()?.querySelector('[role="status"]')?.textContent,
              row: compatibleRow()?.textContent, settingsVisible: Boolean(panel()?.getClientRects().length),
              families: compatible.map((name) => [name, manager.google.offlineState(name)]), downloads,
            }));
          });
        await pressSettings("Manage offline fonts", compatibleRow());
        check(compatible.every((name) => storeOffline(name)?.checked), "compatible downloads were not checked in the management list");
        check(settingsButtonByName("Apply changes", dialog()).disabled, "Apply is available with no pending changes");
        check(closeChooser(), "compatible font modal has a close button");
        closeChooser().click();
        app.setting.close();
        await c.waitFor(() => !panel()?.getClientRects().length, "settings close before interacting with the drawing");
        app.workspace.setActiveLeaf(leaf, {focus: true});
        win.focus();
        const picker = () => doc.querySelector(".FontPicker__footer .excalidraw-configure-fonts");
        if (!picker()) await click(trigger);
        const pick = (id) => doc.querySelector(`button[value="${id}"]`);
        const badge = (id) => pick(id)?.querySelector(".DropDownMenuItemBadge")?.textContent;
        await c.waitFor(() => badge("google:" + catalogNames[0]) === "Custom",
          "extended Google font has the Custom badge").catch((error) => {
            throw Error(error.message + " " + JSON.stringify({
              pickerOpen: Boolean(picker()), row: pick("google:" + catalogNames[0])?.outerHTML,
              rows: [...doc.querySelectorAll('button[value^="google:"]')].map((row) => row.value),
              available: manager.google.pickerFamilies(), popup: api.getAppState().openPopup,
            }));
          });
        for (const id of ["google:" + compatible[0], "5", "6"]) {
          check(pick(id) && !badge(id), "a compatible font was marked Custom: " + id);
        }
        check(badge(recovered.id) === "Custom", "a vault font was missing the Custom badge");
        await click(trigger);
        await manager.setNetworkPolicy("offline");
        // The downloaded families above share identical fixture bytes, so removing one
        // makes it recoverable from a sibling vault file. Each window uses a
        // different never-saved family because the component registry is shared.
        const fallbackName = catalogNames[context === "popout" ? 2 : 1];
        const fallbackId = "google:" + fallbackName;
        const [fallback] = lib.restoreElements([{...text, id: "fallback", fontFamily: fallbackId, y: 430}], null);
        api.updateScene({elements: [...api.getSceneElements(), fallback], captureUpdate: "NEVER"});
        await c.waitFor(() => element(fallback.id)?.fontFamily === fallbackId, "drawing includes the uninstalled font");
        api.selectElements([element(fallback.id)]);
        await c.waitFor(() => api.getAppState().selectedElementIds[fallback.id] && trigger()?.getClientRects().length,
          "unavailable font text is selected with a live picker trigger");
        await click(trigger);
        await c.waitFor(() => badge(fallbackId) === "Using fallback" && picker()?.parentElement.textContent
          .includes("To download fonts, change your download preference."),
        "the selected unavailable Google font shows a fallback and a way to enable downloads").catch((error) => {
          throw Error(error.message + " " + JSON.stringify({
            row: pick(fallbackId)?.outerHTML,
            footer: picker()?.parentElement.textContent,
            active: api.getAppState().openPopup,
            selected: api.getAppState().selectedElementIds,
            font: element(fallback.id)?.fontFamily,
            unavailable: manager.getFontProviders().google.isUnavailable(fallbackName),
            registered: lib.Fonts.registered.has(fallbackId),
          }));
        });
        check(element(fallback.id).fontFamily === fallbackId, "fallback disclosure changed the saved selection");
        await manager.setNetworkPolicy("manual");
        const recovery = () => [...picker()?.parentElement.querySelectorAll("button") ?? []]
          .find((button) => button.textContent === "Save " + fallbackName + " for offline use");
        await c.waitFor(recovery, "the selected fallback offers a direct recovery action");
        await click(recovery);
        await c.waitFor(() => manager.google.isLocal(fallbackName) && badge(fallbackId) === "Custom",
          "saving the missing font recovers the selected row without replacing its font");
        check(element(fallback.id).fontFamily === fallbackId, "saving offline replaced the saved family");
        await click(trigger);
        await openManagement("Open fonts folder");
        const currentFolder = manager.registry.folder;
        const destination = env.prefix + "/Moved fonts";
        const unrelated = await app.vault.create(currentFolder + "/Keep.md", "Keep this beside the original folder.");
        const cjk = manager.cjkAssets({c: true, j: false, k: false})[0].uri;
        const relativeCjk = "/Built-in/Xiaolai/" + cjk;
        await app.vault.createFolder(currentFolder + "/Built-in/Xiaolai");
        await app.vault.createBinary(currentFolder + relativeCjk, previewBytes.buffer);
        const conflicting = env.prefix + "/Conflicting fonts";
        await app.vault.createFolder(conflicting + "/Local");
        check(await manager.changeAssetFolder(conflicting) === false && app.vault.getFileByPath(managedPath),
          "a conflicting destination displaced the original font files");
        await app.vault.createFolder(destination);
        const folderInput = () => panel().querySelector('input[aria-label="Font assets folder"]');
        check(folderInput().value === currentFolder && !settingsButtonByName("Move folder").getClientRects().length,
          "font folder field does not show the current path or shows a redundant Move");
        folderInput().focus();
        folderInput().value = "Moved f";
        const folderDocument = folderInput().ownerDocument;
        folderInput().dispatchEvent(new folderDocument.defaultView.Event("input", {bubbles: true}));
        const suggestion = () => [...folderDocument.querySelectorAll(".suggestion-item")]
          .find((row) => row.textContent.includes(destination));
        await c.waitFor(suggestion, "font folder suggester offers an existing vault folder");
        suggestion().click();
        check(folderInput().value === destination && settingsButtonByName("Move folder").getClientRects().length,
          "selecting a destination reveals Move folder");
        await pressSettings("Move folder");
        await c.waitFor(async () => (await p.loadData()).userFonts.folder === destination && folderInput().value === destination &&
          !settingsButtonByName("Move folder").getClientRects().length, "moving the managed font directory saves and refreshes the setting");
        check(!app.vault.getFileByPath(managedPath) && app.vault.getFileByPath(destination + "/Local/" + woff2File.name) &&
          app.vault.getFileByPath(destination + "/Google Fonts/catalog.json") && unrelated.path.startsWith(currentFolder + "/"),
          "the font move did not relocate managed files or moved an unrelated note");
        check(!app.vault.getFileByPath(currentFolder + relativeCjk) && app.vault.getFileByPath(destination + relativeCjk),
          "the font move did not relocate built-in CJK subsets");
        check(manager.registry.find(recovered.id)?.aliases.includes(oldWoff2Path) && manager.google.isLocal(compatible[0]),
          "moving the folder changed a managed font identity or broke offline Google fonts");
        const revealLeaf = app.workspace.revealLeaf;
        const showInFolder = app.showInFolder;
        let revealed, explorer, revealFolder, externalPath;
        app.showInFolder = path => { externalPath = path; };
        app.workspace.revealLeaf = async function (leaf) {
          await revealLeaf.call(this, leaf);
          if (leaf.getViewState().type !== "file-explorer" || explorer) return;
          explorer = leaf.view;
          revealFolder = explorer.revealInFolder;
          check(typeof revealFolder === "function", "Obsidian did not load the File Navigator");
          explorer.revealInFolder = function (folder) {
            revealed = folder.path;
            return revealFolder.call(this, folder);
          };
        };
        try {
          await pressSettings("Open fonts folder");
          await c.waitFor(() => revealed === manager.registry.folder || externalPath, "font folder shortcut reveals the managed folder");
          check(!externalPath && revealed === manager.registry.folder, "the font folder shortcut must use Obsidian's File Navigator");
        } finally {
          app.workspace.revealLeaf = revealLeaf;
          app.showInFolder = showInFolder;
          if (explorer) explorer.revealInFolder = revealFolder;
        }
      } finally {
        window.fetch = originalFetch;
        closeChooser()?.click();
      }
      app.setting.close();

      await app.vault.createBinary(missingPath, bytes.buffer);
      await c.waitFor(() => lib.Fonts.isFamilyLoaded(missingFamily), "font arriving from sync is loaded into the open drawing");
      check(Math.abs(await glyphWidth(missingFamily) - 84) < 0.01, "the recovered OTF did not render in the drawing window");
      const fontElements = [element(legacy.id), element(missing.id)];
      const defaultSvg = await lib.exportToSvg({ elements: fontElements, appState: api.getAppState() });
      check(defaultSvg.innerHTML.includes("data:font/otf"), "external SVG did not embed an eligible vault font by default");
      const lateFont = manager.registry.findLocal(missingPath);
      const lateFlags = lateFont.metadata.embeddingFlags;
      lateFont.metadata.embeddingFlags = lateFlags | 2;
      check(!manager.canInlineFont(missingFamily), "the embedding default bypasses OpenType restrictions");
      lateFont.metadata.embeddingFlags = lateFlags;
      record.externalEmbedding = false;
      lateFont.externalEmbedding = false;
      const svg = await lib.exportToSvg({ elements: fontElements, appState: api.getAppState() });
      check(!svg.innerHTML.includes("data:font/otf") && svg.querySelectorAll("text").length > 0,
        "external SVG embedded a vault font after opt-out");
      const internal = await lib.exportToSvg({ elements: [element(legacy.id), element(missing.id)],
        appState: api.getAppState(), inlineRestrictedFonts: true });
      check(internal.innerHTML.includes("data:font/otf"), "internal preview lost its font bytes");
      await view.save(false, true);
      check((await app.vault.read(view.file)).includes(family), "the migrated font did not survive drawing serialization");
      const {Component, MarkdownRenderer} = p.ea.obsidian;
      const previousPreviewType = p.settings.previewImageType;
      try {
        for (const type of ["SVG", "SVGIMG"]) {
          p.settings.previewImageType = type;
          const component = new Component();
          component.load();
          const preview = doc.body.createDiv({cls: "markdown-preview-view markdown-rendered"});
          try {
            await MarkdownRenderer.render(app, `![[${view.file.path}]]`, preview, note.path, component);
            const image = () => preview.querySelector(type === "SVG" ? ".excalidraw-embedded-img svg" : "img.excalidraw-embedded-img");
            await c.waitFor(() => image() && (type === "SVG" ? image().querySelector("text") : image().src),
              "Markdown " + type + " renders a drawing with a local font");
            const markup = type === "SVG" ? image().innerHTML : await (await win.fetch(image().src)).text();
            check(markup.includes("data:font/otf"), "Markdown " + type + " lost the private vault font bytes");
          } finally {
            component.unload();
            preview.remove();
          }
        }
      } finally {
        p.settings.previewImageType = previousPreviewType;
      }
      const detached = await p.ea.renderMarkdownDrawingEmbed(view.file.path, {sourcePath: note.path, format: "svg"});
      check(detached?.kind === "svg" && !detached.svg.innerHTML.includes("data:font/otf"),
        "the detached export redistributed a restricted vault font");

      const system = manager.system;
      const permission = await win.navigator.permissions.query({name: "local-fonts"}).catch(() => undefined);
      systemCapability = {discoveryAPI: system.supported(win), permission: permission?.state, visible: !doc.hidden};
      if (systemCapability.discoveryAPI && permission?.state === "granted" && !doc.hidden && /Windows/.test(win.navigator.userAgent)) {
        try {
          const [installedFace] = await win.queryLocalFonts({postscriptNames: ["ArialMT"]});
          systemCapability.discovered = Boolean(installedFace);
          if (installedFace) {
            systemCapability.byteAccess = (await installedFace.blob()).size > 0;
            systemCapability.localRendering = (await new win.FontFace("excalidraw-test-system", 'local("ArialMT")').load()).status === "loaded";
          }
        } catch (error) { systemCapability.error = error.name; }
      }
      const preferenceKey = "excalidraw-system-fonts-v1";
      const previousDevicePreferences = app.loadLocalStorage(preferenceKey);
      const nativeQueries = new Map();
      const restoreSystemFixture = owner => {
        const descriptor = nativeQueries.get(owner);
        nativeQueries.delete(owner);
        if (owner.closed) return;
        if (descriptor) Object.defineProperty(owner, "queryLocalFonts", descriptor);
        else delete owner.queryLocalFonts;
      };
      const name = "ExcalidrawTest-Regular";
      const systemFamily = "com.sketch-your-mind.excalidraw.system:" + name;
      let reads = 0;
      let queries = 0;
      const installSystemFixture = owner => {
        if (nativeQueries.has(owner)) return;
        nativeQueries.set(owner, Object.getOwnPropertyDescriptor(owner, "queryLocalFonts"));
        Object.defineProperty(owner, "queryLocalFonts", {configurable: true, value: async () => {
          queries++;
          return [{
            postscriptName: name, fullName: "Excalidraw Test", family: "Excalidraw Test", style: "Regular",
            blob: async () => { reads++; return new win.Blob([bytes]); },
          }, {
            postscriptName: "ExcalidrawTest-Extra", fullName: "Excalidraw Test Extra", family: "Excalidraw Test Extra", style: "Extra",
            blob: async () => { throw Error("Unavailable face"); },
          }];
        }});
      };
      installSystemFixture(win);
      installSystemFixture(document.defaultView);
      try {
        system.disconnect();
        await openManagement("Allow system font access");
        const access = settingsButtonByName("Allow system font access");
        const disclosure = () => panel()?.ownerDocument.querySelector(".excalidraw-system-font-disclosure");
        const disclosureText = () => [...disclosure()?.querySelectorAll(".modal-content p") ?? []].map(p => p.textContent);
        check(!panel().textContent.includes("Allow Excalidraw to list installed fonts"), "settings show the full disclosure before opt-in");
        await pressSettings("Allow system font access");
        await c.waitFor(disclosure, "allow opens the disclosure");
        const terms = disclosureText();
        check(terms.length === 3 && !queries, "opening the disclosure queried system fonts or omitted a limitation");
        const checkbox = disclosure().querySelector('input[type="checkbox"]');
        const allow = settingsButtonByName("Allow system font access", disclosure());
        check(!checkbox.checked && allow.disabled, "system font access did not require acknowledging the limitations");
        const settingsOwner = disclosure().ownerDocument.defaultView;
        installSystemFixture(settingsOwner);
        check(access.isConnected && allow.isConnected, "system access prompt lost its originating section");
        checkbox.click();
        allow.click();
        await c.waitFor(() => settingsButtonByName("Manage system fonts"), "Fonts settings offers system font selection");
        check(queries === 1 && !system.embedding && reads === 0, "acknowledgment triggered extra discovery, read bytes or enabled embedding");
        const info = panel().querySelector('[aria-label="About system fonts"]');
        check(info?.parentElement.contains(settingsButtonByName("Refresh system fonts")), "the info button is not beside Refresh");
        info.click();
        await c.waitFor(disclosure, "info opens the system font disclosure");
        check(JSON.stringify(terms) === JSON.stringify(disclosureText()) &&
          !disclosure().querySelector('input[type="checkbox"]') && queries === 1, "info asks for access or shows different limitations");
        disclosure().closest(".modal-container").querySelector(".modal-close-button, .modal-header-button").click();
        await pressSettings("Manage system fonts");
        await c.waitFor(() => dialog()?.querySelectorAll('input[type="checkbox"]').length === 2, "system font dialog lists both available faces");
        check([...dialog().querySelectorAll('input[type="checkbox"]')].every(input => !input.checked),
          "granting access made installed faces visible by default");
        await checkWidths(dialog().querySelector(".modal-content"));
        const previewLabel = () => [...dialog()?.querySelectorAll(".excalidraw-font-management-name") ?? []]
          .find(label => label.textContent === "Excalidraw Test Regular");
        const loadedPreview = () => {
          const label = previewLabel();
          return label && [...label.ownerDocument.fonts].find(face => face.family === label.style.fontFamily && face.status === "loaded");
        };
        await c.waitFor(loadedPreview, "system font chooser renders the installed face");
        const previewDocument = previewLabel().ownerDocument;
        const preview = loadedPreview();
        const searchSystemFonts = dialog().querySelector('input[type="search"]');
        searchSystemFonts.value = name;
        searchSystemFonts.dispatchEvent(new searchSystemFonts.ownerDocument.defaultView.Event("input", {bubbles: true}));
        await pressSettings("Show all filtered fonts", dialog());
        check(!app.loadLocalStorage(preferenceKey).pickerFaces.length, "selection applied before confirmation");
        await pressSettings("Apply changes", dialog());
        await c.waitFor(() => !dialog(), "applying system font choices closes the dialog");
        check(!previewDocument.fonts.has(preview), "closing the system manager leaked its preview font");
        check(app.loadLocalStorage(preferenceKey).pickerFaces?.join() === name,
          "the filtered action included a face outside the filter");
        // Release the detached Settings window's fixture while its renderer
        // still exists. Keep both drawing windows available through export.
        if (settingsOwner !== win && settingsOwner !== document.defaultView)
          restoreSystemFixture(settingsOwner);
        app.setting.close();
        await c.waitFor(() => !panel()?.getClientRects().length, "settings close before checking the system tag");
        app.workspace.setActiveLeaf(leaf, {focus: true});
        win.focus();
        const systemRow = () => doc.querySelector(`button[value="${systemFamily}"]`);
        api.selectElements([element(legacy.id)]);
        await c.waitFor(() => trigger()?.getClientRects().length, "existing text has a live font picker trigger");
        await click(trigger);
        await c.waitFor(systemRow, "an enabled system face appears in the base list without a search");
        await click(trigger);
        const [systemText] = lib.restoreElements([{...text, id: "device-font", fontFamily: systemFamily, y: 540}], null);
        api.updateScene({elements: [...api.getSceneElements(), systemText], captureUpdate: "NEVER"});
        await c.waitFor(() => lib.Fonts.isFamilyLoaded(systemFamily), "system font loads in the drawing window");
        check(Math.abs(await glyphWidth(systemFamily) - 84) < 0.01, "the drawing used a fallback for the system face");
        api.selectElements([element(systemText.id)]);
        await c.waitFor(() => trigger()?.getClientRects().length, "system-font text has a live picker trigger");
        await click(trigger);
        await c.waitFor(() => systemRow()?.querySelector(".excalidraw-system-font-badge")?.textContent === "System",
          "the available face has a System tag in the picker");
        check(!settingsButton()?.closest(".FontPicker__footer")?.textContent.includes("System fonts are device-dependent"),
          "the picker showed the general system font disclaimer");
        const row = systemRow();
        check(win.getComputedStyle(row.querySelector(".dropdown-menu-item__icon")).order === "1" &&
          win.getComputedStyle(row.querySelector(".dropdown-menu-item__badge")).display === "none",
        "the system tag replaces the generic badge without taking the leading icon position");
        check(!doc.querySelector('button[value="com.sketch-your-mind.excalidraw.system:ExcalidrawTest-Extra"]'),
          "the hidden system face is offered in the picker");
        await click(trigger);
        system.setShown(false);
        check(element(systemText.id).fontFamily === systemFamily && lib.Fonts.isFamilyLoaded(systemFamily),
          "hiding the system source changed an existing drawing font");
        await view.save(false, true);
        check((await app.vault.read(view.file)).includes(systemFamily), "the drawing lost the saved system face identity");
        const renderSVG = async () => (await p.ea.renderMarkdownDrawingEmbed(view.file.path, {sourcePath: note.path, format: "svg"})).svg;
        const unembedded = await renderSVG();
        check(!unembedded.innerHTML.includes("data:font/otf") &&
          [...unembedded.querySelectorAll("text")].some(node => node.getAttribute("font-family")?.includes('"Excalidraw Test"')),
        "default SVG did not retain a usable system family name without the font bytes");
        system.setEmbedding(true);
        const embedded = await renderSVG();
        check(embedded.innerHTML.includes("data:font/otf"), "eligible system font was not embedded after opt-in");
      } finally {
        system.disconnect();
        app.saveLocalStorage(preferenceKey, previousDevicePreferences);
        for (const owner of nativeQueries.keys()) restoreSystemFixture(owner);
      }
    } finally {
      app.setting.close();
      p.settings.legacyVaultFontPath = previousPath;
      p.settings.additionalFonts = previousFonts;
      p.settings.userFonts = previousRegistry;
      p.settings.compress = previousCompression;
      p.fontManager.updateLocalFontMigration();
      p.fontManager.notifyFontAvailability();
      await p.saveSettings();
    }
    return { systemCapability, assertions: [
      "numeric font 4 migrates to a permanent identity that survives moving or hiding the registered font",
      "the shared WOFF2 decoder extracts real metrics, remembers path-only font aliases, and Configure fonts opens the unified page",
      "the native pin hint and neutral settings action are separate, and first setup gates Google picker discovery",
      "the wizard shows both steps and deferring keeps font preferences and setup pending",
      "upfront downloads are available for manual downloads and vault caching, and hidden in both other modes",
      "the vault chooser loads and releases typeface previews and can clear all selected files through a filter",
      "the wizard move preserves font identity and aliases, and a stale saved path is repaired before the picker needs it",
      "vault management previews registered fonts, keeps file options, and stages picker visibility across filtering until Apply",
      "the unified manager discovers moved font files, preserves their identity, and only offers relocation for files outside the fonts folder",
      "catalog updates report progress, changes, unchanged data and failures beneath the controls, with the folder settings above the font sections",
      "sharing guidance appears first and download modes can be reviewed, dismissed or applied in a separate dialog",
      "More Google Fonts keeps previewing after scrolling past 40 rows, previews new search results, and releases faces on close",
      "both catalogs show offline state, with staged downloads and removals that preserve family identity",
      "both catalogs sort the list, filter metadata and availability, and close after successful Apply",
      "the last preview can scroll into view above an unobstructed Apply footer at both dialog sizes, without a group tooltip",
      "only vault and extended Google Fonts receive the Custom badge and all compatible downloads show a complete status",
      "the folder suggester displays the current folder and moves managed assets while preserving identities and unrelated files",
      "setup and ongoing settings fit narrow and wide layouts, including all vault font choices and one CJK action",
      "unsynced paths recover in the editor, local Markdown SVG previews embed vault fonts, and detached exports respect embedding policy",
      "the system face loads in the drawing document, keeps its identity when hidden, and embeds in SVG only after opt-in",
      "the system font dialog applies filtered choices on this device and visible faces carry a System tag in the picker",
    ] };
  });
}
