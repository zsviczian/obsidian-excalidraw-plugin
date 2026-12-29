/** Native settings and interactive Markdown regressions; no real API credentials. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInAppTask } from "./inAppTask.mjs";
import { behaviorEnvironment } from "./behaviorEnvironment.mjs";
import { behaviorInputDriver } from "./behaviorMatrix.mjs";
import { completeConsoleErrors } from "./debuggerSession.mjs";
import { settleBrowserDiagnostics, splitWindowErrors } from "./browserDiagnostics.mjs";

export const aiAndEmbedsCaseIds = ["main", "popout"].flatMap(context => [
  "native:iframe-and-data-embeddable:" + context,
  "native:diagram-to-code-provider-failure:" + context,
  "native:markdown-embed-scroll-3055:" + context,
  "native:ai-settings-preservation:" + context,
]);

export async function runAIAndEmbedsScenario({ cli, drawingPath }) {
  const template = readFileSync(new URL("../../../tests/vault/Drawings/Uncompressed.excalidraw.md", import.meta.url), "utf8");
  const tests = [], consoleErrors = [], windowErrors = [];
  for (const context of ["main", "popout"]) {
    const execute = new Function(`return async function(c,path,context,template){
      const env=await (${behaviorEnvironment.toString()})(c,path,{id:context,input:'mouse'},template,${completeConsoleErrors.toString()},${settleBrowserDiagnostics.toString()});
      await (${exerciseAIAndEmbeds.toString()})(c,env);
      return {tests:c.tests,consoleErrors:c.externalConsoleErrors||[],windowErrors:env.windowErrors};
    }`)();
    const result = await runInAppTask({ cli, execute, args:[drawingPath,context,template], timeoutMs:300000, cleanupMs:60000,
      onRequest:behaviorInputDriver(cli), onProgress:phase=>{if(phase)process.stdout.write("AI/embeds: "+phase+"\n");},
    }).catch(error=>{error.evidence=[...tests,...(error.evidence||[])];throw error;});
    tests.push(...result.tests); consoleErrors.push(...result.consoleErrors); windowErrors.push(...result.windowErrors);
  }
  assert.equal(consoleErrors.length,0,"AI/embed scenarios emitted console errors");
  assert.equal(splitWindowErrors(windowErrors).unexpected.length,0,"AI/embed scenarios emitted window errors");
  return {id:"ai-and-embeds",status:"passed",tests,consoleErrors,windowErrors};
}

async function exerciseAIAndEmbeds(c,env) {
  const {p,doc,win,check,openDrawing,create,geometry} = env;
  const context=geometry().requested.id;
  await c.case("native:iframe-and-data-embeddable:" + context, ["P03", "P05"], async () => {
    const view = await openDrawing("iframe-and-data-embeddable");
    const api = view.excalidrawAPI;
    const messages = new Map();
    const onMessage = (event) => {
      if (event.data?.type === "excalidraw-native-frame-ready") {
        messages.set(event.source, event.data.text);
      }
    };
    win.addEventListener("message", onMessage);
    c.defer(() => win.removeEventListener("message", onMessage));
    const fixture = (text) => `<!doctype html><html><body><p>${text}</p><script>
      parent.postMessage({type:"excalidraw-native-frame-ready",text:document.querySelector("p").textContent},"*");
    </script></body></html>`;
    const iframeHTML = fixture("Automate résumé");
    const dataURL = "data:text/html;charset=utf-8," + encodeURIComponent(fixture("Data URL résumé"));
    const ea = p.ea.getAPI(view);
    let iframeId, dataId;
    try {
      iframeId = ea.addIFrame(0, 0, 280, 180, undefined, undefined, iframeHTML);
      dataId = ea.addEmbeddable(330, 0, 280, 180, dataURL);
      await ea.addElementsToView(false, true, true);
    } finally {
      ea.destroy();
    }
    const elements = api.getSceneElements();
    api.zoomToFit(elements.filter(el => el.id === iframeId || el.id === dataId), 1, 0.1);
    let iframe, dataFrame;
    await c.waitFor(() => {
      iframe = api.getHTMLIFrameElement(iframeId);
      dataFrame = view.getEmbeddableElementById(dataId);
      return messages.get(iframe?.contentWindow) === "Automate résumé" &&
        messages.get(dataFrame?.contentWindow) === "Data URL résumé";
    }, "both saved HTML element kinds execute their local fixture");
    check(iframe.ownerDocument === doc && dataFrame.ownerDocument === doc, "wrong iframe owner document");
    check(iframe.localName === "iframe" && dataFrame.localName === "iframe", "HTML was routed to a guest webview");
    const hardened = typeof view.packages.excalidrawLib.DiagramToCodeError === "function";
    if (hardened) {
      check(iframe.src.startsWith("data:text/html;") && !iframe.hasAttribute("srcdoc") &&
        !iframe.sandbox.contains("allow-popups") && !iframe.hasAttribute("allowfullscreen"),
      "generated HTML lost its hardened data iframe policy");
    } else {
      check(iframe.hasAttribute("srcdoc"), "the pinned fork's HTML iframe transport changed");
    }
    check(dataFrame.hasAttribute("srcdoc") && dataFrame.sandbox.contains("allow-scripts") &&
      !dataFrame.sandbox.contains("allow-same-origin"), "plugin data embed lost its custom sandboxed renderer");
    const saved = () => api.getSceneElements().find(el => el.id === iframeId);
    check(saved()?.type === "iframe" && saved()?.customData?.generationData?.html === iframeHTML,
      "Automate's iframe scene data changed");
    check(elements.find(el => el.id === dataId)?.link === dataURL, "data embeddable scene link changed");
    const outcome = await view.saveWithOutcome();
    check(outcome.status === "persisted", "iframe fixture did not persist");
    return {
      iframeTransport: iframe.hasAttribute("srcdoc") ? "srcdoc" : iframe.src.split(":")[0],
      dataEmbedTransport: "sandboxed srcdoc",
      assertions: ["both HTML element kinds execute Unicode fixture content", "both frames belong to the drawing window", "raw HTML and data link remain in the scene"],
    };
  });
  await c.case("native:diagram-to-code-provider-failure:" + context, ["P03", "P05"], async () => {
    const view = await openDrawing("diagram-to-code-provider-failure");
    const { convertToExcalidrawElements, DiagramToCodeError } = view.packages.excalidrawLib;
    const hardened = typeof DiagramToCodeError === "function";
    const [frame, child] = convertToExcalidrawElements([
      { type: "rectangle", x: 0, y: 0, width: 400, height: 300 },
      { type: "rectangle", x: 30, y: 30, width: 100, height: 80 },
    ]);
    const generate = view.diagramToCode().props.generate;
    const dependencies = view.excalidrawExtensionRenderer.dependencies;
    const original = dependencies.diagramToHTML;
    const providerMessage = "Provider rejected <b>this request</b> & résumé";
    const providerHTML = "<p>Completed preview</p>";
    const invoke = () => generate({
      frame: { ...frame, type: "magicframe" },
      children: [{ ...child, frameId: frame.id }],
    });
    try {
      for (const [request, expected] of [
        [async () => ({ ok: false, error: providerMessage }), providerMessage],
        [async () => ({ ok: true, html: "" }), "Nothing generated"],
        [async () => { throw new Error(providerMessage); }, providerMessage],
      ]) {
        dependencies.diagramToHTML = request;
        if (hardened) {
          const failure = await invoke().then(() => null, (error) => error);
          check(failure?.message === expected, "diagram-to-code did not reject with the original error text");
        } else {
          const { html } = await invoke();
          const parsed = new win.DOMParser().parseFromString(html, "text/html");
          check(parsed.body.textContent.includes(expected) && !parsed.body.querySelector("b"),
            "the pinned fork received provider markup instead of literal error text");
        }
      }
      dependencies.diagramToHTML = async () => ({ ok: true, html: providerHTML });
      check((await invoke()).html === providerHTML, "successful provider HTML was rewritten");
    } finally {
      dependencies.diagramToHTML = original;
    }
    return {
      errorPresentation: hardened ? "plain-text overlay" : "escaped HTML preview",
      assertions: ["provider failures, empty results and rejected requests preserve literal error text", "successful HTML remains intact"],
    };
  });
  await c.case("native:markdown-embed-scroll-3055:"+context,["P03","P05"],async()=>{
    const note=await create("scroll-note.md",Array.from({length:100},(_,i)=>"## Section "+i+"\n\nParagraph "+i+" with enough text to require scrolling.\n").join("\n"));
    const view=await openDrawing("scroll-drawing"), api=view.excalidrawAPI;
    p.settings.markdownNodeOneClickEditing=false;
    const variants=[];
    for(const locked of [true,false]) for(const viewMode of [false,true]) {
      api.updateScene({elements:[],appState:{viewModeEnabled:viewMode},captureUpdate:"NEVER"});
      const ea=p.ea.getAPI(view);
      let id;
      try {
        id=ea.addEmbeddable(0,0,500,300,undefined,note);
        ea.getElement(id).customData={mdProps:{useObsidianDefaults:true,lockedReadingMode:locked}};
        await ea.addElementsToView(false,true,true);
      } finally {ea.destroy();}
      const element=api.getSceneElements().find(el=>el.id===id);api.zoomToFit([element],1,0.1);
      let preview;
      await c.waitFor(()=>{
        preview=view.containerEl.querySelector('#embed-'+id+' .markdown-preview-view');
        return preview?.clientHeight>0&&preview.scrollHeight>preview.clientHeight+100;
      },"long embedded Markdown preview");
      api.updateScene({appState:{activeEmbeddable:{element,state:"active"}},captureUpdate:"NEVER"});
      await c.waitFor(()=>api.getAppState().activeEmbeddable?.state==="active","active reading embed");
      c.observations={locked,viewMode,overflow:win.getComputedStyle(preview).overflowY,html:preview.outerHTML.slice(0,700),ancestors:[]};
      for(let parent=preview.parentElement;parent&&parent!==doc.body;parent=parent.parentElement)c.observations.ancestors.push(parent.className);
      let x,y;
      await c.waitFor(()=>{
        const r=preview.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2;
        return preview.contains(doc.elementFromPoint(x,y));
      },"active preview receives wheel input after React renders the mode change");
      const state={locked,viewMode,overflow:win.getComputedStyle(preview).overflowY,height:preview.clientHeight,scrollHeight:preview.scrollHeight,html:preview.parentElement.outerHTML.slice(0,700)};
      c.observations={...c.observations,scroll:state};
      await env.input("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
      await env.input("Input.dispatchMouseEvent",{type:"mouseWheel",x,y,deltaX:0,deltaY:180});
      await c.waitFor(()=>preview.scrollTop>0,"mouse wheel scrolls reading-mode Markdown");
      check(api.getAppState().activeEmbeddable?.state==="active","scroll deactivated the embed");
      variants.push({...state,scrollTop:preview.scrollTop});
      api.updateScene({appState:{activeEmbeddable:null},captureUpdate:"NEVER"});
    }
    return {variants,assertions:["trusted wheel scrolls locked and unlocked Markdown without entering edit mode","drawing view mode does not prevent embedded scrolling"]};
  });
  await c.case("native:ai-settings-preservation:"+context,["P01","P07"],async()=>{
    const profileId="Test AI source", modelId="Test reasoning model";
    const originalSecret=app.secretStorage?.getSecret;
    if(app.secretStorage) {
      app.secretStorage.getSecret=function(id){return id==="excalidraw-native-fake-key"?"fake-device-key":originalSecret.call(this,id);};
      c.defer(()=>{app.secretStorage.getSecret=originalSecret;});
    }
    p.settings.aiProviderProfiles[profileId]={provider:"openai",baseURL:"https://example.invalid/v1",apiKey:"fake-synced-key",apiKeySource:"secret",apiKeySecret:"excalidraw-native-fake-key",futureProfileProperty:17};
    p.settings.aiTextModelConfigs[modelId]={providerId:profileId,model:"gpt-6.1-sol",reasoningEffort:"low",multimodalSupport:true,futureModelProperty:false};
    p.settings.aiDefaultTextModel=modelId;p.settings.aiDefaultMultimodalModel=modelId;
    p.settings.taskboneAPIKeySource="secret";p.settings.taskboneAPIKeySecret="excalidraw-native-fake-key";p.settings.taskboneAPIkey="fake-ocr-key";
    p.settings.__behaviorFutureSetting={zero:0,flag:false};
    await p.saveSettings();
    const disk=await p.loadData();
    check(disk.aiProviderProfiles[profileId].apiKey===""&&disk.taskboneAPIkey==="","secret source retained a synced key");
    check(!JSON.stringify(disk).includes("fake-device-key"),"resolved secret leaked into settings");
    const snapshot=p.ea.getAISettings();check(snapshot.providerProfiles[profileId].hasApiKey===!!app.secretStorage,"secret availability is wrong");
    check(snapshot.textModels[modelId].reasoningEffort==="low","EA snapshot lost reasoning preference");
    check(!JSON.stringify(snapshot).includes("fake-device-key"),"EA exposed a key");
    if(context==="popout") {
      check(disk.aiTextModelConfigs[modelId].reasoningEffort==="low"&&disk.aiTextModelConfigs[modelId].futureModelProperty===false,"popout save lost model settings");
      check(disk.aiProviderProfiles[profileId].apiKeySecret==="excalidraw-native-fake-key"&&disk.aiProviderProfiles[profileId].futureProfileProperty===17,"popout save lost provider settings");
      check(disk.taskboneAPIKeySecret==="excalidraw-native-fake-key"&&disk.__behaviorFutureSetting.zero===0,"popout save lost OCR or unknown settings");
      return {assertions:["popout uses the shared credential source and reasoning snapshot","popout saves references and unknown settings without secret values"],reloadCoverage:"separate main-window case"};
    }
    const views=app.workspace.getLeavesOfType("excalidraw").map(leaf=>leaf.view);
    for(const view of views)if(view.excalidrawAPI&&view.isDirty())check((await view.saveWithOutcome()).status==="persisted","pre-reload save failed");
    await c.waitFor(()=>views.every(view=>!view.isSaveInProgress()&&!view.isSynchronizing),"pre-reload writes settle");
    await app.plugins.disablePlugin("obsidian-excalidraw-plugin");
    await c.waitFor(()=>views.every(view=>!view.excalidrawAPI),"old drawing roots unmount before reload");
    await app.plugins.enablePlugin("obsidian-excalidraw-plugin");
    let live;
    await c.waitForCleanup(()=>(live=app.plugins.plugins["obsidian-excalidraw-plugin"])!==p&&live?.isReady,"fresh plugin instance becomes ready");
    check(live!==p,"reload reused the plugin instance");
    check(live.settings.aiDefaultTextModel===modelId&&live.settings.aiDefaultMultimodalModel===modelId,"reload changed defaults");
    check(live.settings.aiTextModelConfigs[modelId].reasoningEffort==="low"&&live.settings.aiTextModelConfigs[modelId].futureModelProperty===false,"reload lost model settings");
    check(live.settings.aiProviderProfiles[profileId].apiKeySecret==="excalidraw-native-fake-key"&&live.settings.aiProviderProfiles[profileId].futureProfileProperty===17,"reload lost provider settings");
    check(live.settings.taskboneAPIKeySource==="secret"&&live.settings.taskboneAPIKeySecret==="excalidraw-native-fake-key","reload lost OCR source");
    check(live.settings.__behaviorFutureSetting.zero===0&&live.settings.__behaviorFutureSetting.flag===false,"reload lost unknown keys");
    return {assertions:["secret references and reasoning effort survive real plugin unload/reload","synced settings contain neither secret values nor discarded manual keys","unknown profile, model and settings keys survive"]};
  });
}
