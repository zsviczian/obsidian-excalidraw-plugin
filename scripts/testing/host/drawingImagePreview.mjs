/** Trusted in-scene controls, shared-source scope and persisted link/geometry behavior. */
export async function exerciseDrawingImagePreview(c, env, template, drawing, context, modifier) {
  const { p, leaf, doc, win, check, click, key } = env;
  let view = await env.openDrawing("Image-host", {}, template);
  const ea = p.ea.getAPI(view); let first, variant;
  try {
    first = await ea.addImage(0, 500, drawing, false, false);
    variant = await ea.addImage(500, 500, drawing.path + "#^frame=frame-marker,padding=20|100%", false, true);
    await ea.addElementsToView(false, true, true);
  } finally { ea.destroy(); }
  const get = id => view.getViewElements().find(el => el.id === id);
  const duplicate = { ...structuredClone(get(first)), id: "shared-copy", x: 300, width: get(first).width/2, height: get(first).height/2, index: null };
  view.updateScene({ elements: [...view.getViewElements(), duplicate], captureUpdate: "IMMEDIATELY" });
  const originalId = get(first).fileId;
  const link = id => view.excalidrawData.getFile(get(id).fileId).linkParts.original;
  const center = id => { const el=get(id); return [el.x+el.width/2,el.y+el.height/2]; };
  const oldCenters = [first, "shared-copy", variant].map(center);
  const oldAreas = [first,"shared-copy"].map(id=>get(id).width*get(id).height);
  const open = async () => {
    await view.zoomToElementId(first, false);
    await c.waitFor(() => view.containerEl.querySelector('[data-excalidraw-element-action="configure-drawing-preview"]'), "drawing image settings action");
    await click(view.containerEl.querySelector('[data-excalidraw-element-action="configure-drawing-preview"]'));
    await c.waitFor(() => doc.querySelector(".excalidraw-drawing-preview-popover select"), "drawing preview popover opens in owner document");
    return doc.querySelector(".excalidraw-drawing-preview-popover");
  };
  const chooseFrame = async popup => {
    const select = popup.querySelector("select"), index = [...select.options].findIndex(option => option.value === "frame:frame-marker");
    check(index>=0,"marker frame missing from image settings"); select.focus(); await key("Home","Home",36);
    for(let i=0;i<index;i++) await key("ArrowDown","ArrowDown",40);
    await key("Enter","Enter",13); check(select.value==="frame:frame-marker","native frame selection failed");
  };
  const choosePadding = async (popup, steps) => {
    const slider=popup.querySelector('input[type="range"]'); slider.focus(); await key("Home","Home",36);
    for(let i=0;i<steps;i++) await key("ArrowRight","ArrowRight",39);
    check(Number(slider.value)===steps,"native padding selection failed");
  };
  const apply = async (popup, all) => {
    c.caseTrace = { ...c.caseTrace, imageSettings: { all, html: popup.outerHTML, links: [first,"shared-copy",variant].map(link) } };
    await click([...popup.querySelectorAll("button")].find(button=>button.textContent==="Apply"));
    await c.waitFor(()=> {
      c.caseTrace.imageSettings.after = { popover: popup.isConnected, disabled: popup.querySelector(".mod-cta")?.disabled,
        currentLink: link(first), prompt: doc.querySelector(".modal-container")?.textContent };
      return doc.querySelector(".excalidraw-multiOptionConfirmationPrompt-buttonContainer");
    },"shared drawing scope prompt");
    const buttons=[...doc.querySelectorAll(".excalidraw-multiOptionConfirmationPrompt-buttonContainer button")];
    const body=doc.querySelector(".excalidraw-multiOptionConfirmationPrompt-message").textContent;
    check(body.includes("3 images")&&!/fileId|file id/.test(body),"scope explanation exposes internal references or misses distinct-view copies");
    await click(buttons.find(button=>all?button.textContent.startsWith("All 3"):button.textContent==="Only this image"));
    await c.waitFor(()=>!doc.querySelector(".excalidraw-drawing-preview-popover"),"image settings commit closes popover");
  };
  let popup=await open();
  const pickWholeScene = async () => {
    let select;
    await c.waitFor(() => (select = doc.querySelector('.excalidraw-modal select')), "drawing insertion offers a frame selector");
    const option = [...select.options].find(item => item.label === p.getLabel("FRAME_WHOLE"));
    check(option?.value === "#^frame=", "drawing insertion is missing the explicit Whole scene choice");
    check([...select.options].some(item => item.value === "#^frame=frame-marker"), "named frame choice was lost");
    select.value = option.value;
    select.dispatchEvent(new win.Event("change", { bubbles: true }));
    const before = new Set(view.getViewElements().map(element => element.id));
    await click([...select.closest(".modal").querySelectorAll("button")].find(button => button.textContent === p.getLabel("UIFM_BTN_IMAGE")));
    // On touch, the closing command modal can still be present when the drop opens its own selector.
    await c.waitFor(() => !select.isConnected, "previous insertion selector has closed");
    let added;
    await c.waitFor(() => (added = view.getViewElements().find(element => !before.has(element.id) && element.type === "image")), "whole scene inserted as an image");
    check(link(added.id).endsWith("#^frame=") && added.width / added.height > 2, "insertion applied the thumbnail crop to the whole-scene image");
  };
  await c.waitFor(()=>popup.closest(".mod-excalidraw-draggable"),"shared floating modal initialized");
  check(win.getComputedStyle(popup).position === "absolute", "preview configuration is not a floating modal");
  check(win.getComputedStyle(popup.parentElement).pointerEvents === "none", "floating modal blocks the workspace");
  const start = popup.getBoundingClientRect(), title = popup.querySelector(".modal-title"), range = doc.createRange();
  range.selectNodeContents(title);
  const bounds = range.getBoundingClientRect(), x = bounds.left + bounds.width / 2, y = bounds.top + bounds.height / 2;
  await env.input("Input.dispatchMouseEvent", {type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});
  await env.input("Input.dispatchMouseEvent", {type:"mouseMoved",x:x+32,y:y+24,button:"left",buttons:1});
  await env.input("Input.dispatchMouseEvent", {type:"mouseReleased",x:x+32,y:y+24,button:"left",buttons:0,clickCount:1});
  await c.waitFor(()=>Math.abs(popup.getBoundingClientRect().left-start.left)>4,"native drag moves configuration modal");
  const moved = popup.getBoundingClientRect();
  await env.input("Input.dispatchMouseEvent", {type:"mousePressed",x:win.innerWidth-20,y:win.innerHeight-80,button:"left",buttons:1,clickCount:1});
  await env.input("Input.dispatchMouseEvent", {type:"mouseReleased",x:win.innerWidth-20,y:win.innerHeight-80,button:"left",buttons:0,clickCount:1});
  win.dispatchEvent(new win.Event("blur"));
  check(popup.isConnected,"outside interaction or window blur closed the floating modal");
  const imageBefore = popup.querySelector("img").src;
  await chooseFrame(popup); await choosePadding(popup,3);
  await c.waitFor(()=>popup.querySelector("img").src!==imageBefore&&popup.querySelector("img").naturalWidth>0,"floating modal live preview decoded");
  check(Math.abs(popup.getBoundingClientRect().left-moved.left)<1&&Math.abs(popup.getBoundingClientRect().top-moved.top)<1,"preview rendering reset the dragged modal position");
  await apply(popup,false);
  check(get(first).fileId!==originalId && get("shared-copy").fileId===originalId,"only-this-image changed a shared copy");
  check(link(first).includes("#^frame=frame-marker,padding=3"),"image settings not persisted to embedded link");
  check(link(variant).includes("padding=20|100%"),"only-this-image changed a distinct view");
  check(Math.abs(get(first).width*get(first).height-oldAreas[0])<.01,"frame change did not retain image area");
  check(JSON.stringify(center(first))===JSON.stringify(oldCenters[0]),"frame change moved image center");
  view.containerEl.querySelector(".excalidraw").focus(); await key("z","KeyZ",90,modifier);
  await c.waitFor(()=>get(first).fileId===originalId,"one undo restores old preview reference");
  await key("z","KeyZ",90,modifier|8);
  await c.waitFor(()=>link(first).includes("padding=3"),"redo restores preview reference");
  popup=await open(); await choosePadding(popup,5); await apply(popup,true);
  check(link(first).includes("frame=frame-marker,padding=5"),"apply-all lost chosen frame");
  check(link("shared-copy").includes("as-image,padding=5"),"apply-all pinned a default-thumbnail copy");
  check(link(variant).includes("frame=frame-marker,padding=5|100%"),"apply-all lost another copy's anchor or frame");
  for(let i=0;i<3;i++)check(JSON.stringify(center([first,"shared-copy",variant][i]))===JSON.stringify(oldCenters[i]),"apply-all changed a copy's center");
  popup=await open();
  const toggle = popup.querySelector(".checkbox-container");
  await env.input("Emulation.setTouchEmulationEnabled", {enabled:true,maxTouchPoints:1});
  try {
    let touchPoint;
    await c.waitFor(() => {
      const bounds = toggle.getBoundingClientRect();
      const x = bounds.left + bounds.width / 2, y = bounds.top + bounds.height / 2;
      const hit = doc.elementFromPoint(x, y);
      c.caseTrace.anchorTouch = { bounds: bounds.toJSON(), viewport: [win.innerWidth, win.innerHeight],
        hit: hit?.tagName, before: toggle.className };
      touchPoint = { x, y, id: 1 };
      return bounds.width > 0 && bounds.height > 0 && toggle.contains(hit);
    }, "anchoring toggle is available for touch input");
    await env.input("Input.dispatchTouchEvent", {type:"touchStart",touchPoints:[touchPoint]});
    await env.input("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
    await c.waitFor(()=>toggle.classList.contains("is-enabled"),"touch toggles anchoring without starting a drag");
  } finally { await env.input("Emulation.setTouchEmulationEnabled", {enabled:false}); }
  await apply(popup,true);
  for(const id of [first,"shared-copy",variant]){
    const el=get(id), source=view.excalidrawData.getFile(el.fileId);
    check(link(id).endsWith("|100%")&&el.customData.isAnchored,"100% state absent from link or derived canvas flag");
    check(Math.abs(el.width-source.size.width)<.01&&Math.abs(el.height-source.size.height)<.01,"anchored copy does not use intrinsic size");
  }
  const before=JSON.stringify(view.getViewElements()), beforeLinks=[first,"shared-copy",variant].map(link);
  const savedLinks=beforeLinks.map(value=>value.replace(/^[^#|]*/,app.metadataCache.fileToLinktext(drawing,view.file.path)));
  popup=await open(); await choosePadding(popup,9); await key("Escape","Escape",27);
  await c.waitFor(() => !popup.isConnected, "Escape closes the drawing preview popover");
  check(JSON.stringify(view.getViewElements())===before,"Escape wrote draft image settings");
  popup=await open(); await choosePadding(popup,11); await click(popup.querySelector(".modal-close-button, .modal-header-button"));
  await c.waitFor(() => !popup.isConnected, "close button closes the drawing preview popover");
  check(JSON.stringify(view.getViewElements())===before,"close button wrote draft settings");
  await view.drawingImagePreview.open(first); view.drawingImagePreview.reset();
  await new Promise(resolve=>window.setTimeout(resolve,30));
  check(!doc.querySelector(".excalidraw-drawing-preview-popover"),"quick close left a deferred floating modal behind");
  view=await env.saveReopen(view);
  c.caseTrace.imageLinks = { expected: savedLinks, after: [first,"shared-copy",variant].map(link) };
  check(JSON.stringify([first,"shared-copy",variant].map(link))===JSON.stringify(savedLinks),"reopen lost image preview links or anchoring");
  for(const id of [first,"shared-copy",variant])check(view.excalidrawData.getFile(get(id).fileId).file===drawing&&get(id).customData.isAnchored,"reopen changed image source or anchoring");
  check(view.getViewElements().filter(el=>el.type==='image').length===3,"settings created duplicate image elements");
  check(app.commands.executeCommandById("obsidian-excalidraw-plugin:universal-add-file"), "Insert Any File command unavailable");
  let suggestion;
  await c.waitFor(() => (suggestion = [...doc.querySelectorAll(".prompt .suggestion-item")].find(item => item.textContent.includes(drawing.basename))),
    "Insert Any File offers the thumbnail drawing");
  await click(suggestion);
  await pickWholeScene();
  const previousDrag = app.dragManager.draggable;
  try {
    const event = new win.DragEvent("drop", { dataTransfer: new win.DataTransfer(), clientX: 300, clientY: 300, cancelable: true, shiftKey: true });
    app.dragManager.draggable = app.dragManager.dragFile(event, drawing);
    check(view.dropManager.onDrop(event) === false, "drawing drop was not consumed");
  } finally { app.dragManager.draggable = previousDrag; }
  await pickWholeScene();
  return { assertions: ["selected drawing image opens owner-window configuration", "native frame/padding controls prompt once for all three source copies", "only-this-image isolates its link and preserves image area/center", "one native undo/redo restores references and geometry", "apply-all changes only edited fields across shared and distinct references", "100% persists in links and uses intrinsic dimensions", "floating modal drags by its title without blocking workspace or closing on blur", "live preview preserves dragged position", "Escape and close button cancel drafts", "quick close cancels deferred modal setup", "save/reopen preserves all links and three scene elements", "Insert Any File and File Explorer drops insert the whole scene in one step"] };
}
