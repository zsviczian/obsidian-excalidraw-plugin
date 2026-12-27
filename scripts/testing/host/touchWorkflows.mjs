/** Trusted touch checks in the device runner's owned vault, after actual mobile reload. */
export async function exerciseTouchWorkflows(c, env) {
  const { path, fixture, profile, p, doc, leaf, view, api, tap, obsidianMenu, isToolsPanelVisible, check, codeImage } = env;
  const touch = (type, points) => c.requestHost("cdp", {
    method: "Input.dispatchTouchEvent",
    params: { type, touchPoints: points.map(([x, y], i) => ({ x, y, id: i + 1 })) },
  });
  const pause = ms => new Promise(resolve => doc.defaultView.setTimeout(resolve, ms));
  const hit = control => {
    const area = control.getBoundingClientRect();
    const left = Math.max(5, area.left), right = Math.min(innerWidth - 5, area.right);
    const top = Math.max(12, area.top), bottom = Math.min(innerHeight - 12, area.bottom);
    if (left >= right || top >= bottom) return null;
    for (const xf of [0.5, 0.25, 0.75]) for (const yf of [0.5, 0.25, 0.75]) {
      const x = left + (right - left) * xf, y = top + (bottom - top) * yf;
      if (control.contains(doc.elementFromPoint(x, y))) return [x, y];
    }
    return null;
  };
  const waitForHit = async (control, label) => {
    let point;
    await c.waitFor(() => {
      const area = control.getBoundingClientRect();
      c.observations.hitTarget = { label, bounds: area.toJSON(), topElement: doc.elementFromPoint(area.x + area.width / 2, area.y + area.height / 2)?.outerHTML.slice(0, 300) };
      point = hit(control);
      return point !== null;
    }, label);
    return point;
  };
  const swipe = async ([x, y], dy, slow) => {
    await touch("touchStart", [[x, y]]);
    for (const fraction of [0.2, 0.45, 0.75, 1]) {
      if (slow) await pause(80);
      await touch("touchMove", [[x, y + dy * fraction]]);
    }
    await touch("touchEnd", []);
  };
  const events = [];
  const trace = event => {
    if (event.pointerType === "touch" || event.type === "wheel") events.push({
      type: event.type, trusted: event.isTrusted, id: event.pointerId,
      x: event.clientX, y: event.clientY, target: event.target?.tagName,
    });
  };
  const eventTypes = ["pointerdown", "pointercancel", "pointerup", "wheel"];
  for (const type of eventTypes) doc.addEventListener(type, trace, true);
  c.defer(() => { for (const type of eventTypes) doc.removeEventListener(type, trace, true); });
  const run = async (id, exercise) => {
    const start = events.length;
    c.observations.touchWorkflows = { profile: profile.id, id, events };
    try {
      await c.case(id + profile.id, ["P08"], async () => ({ ...await exercise(), events: events.slice(start) }));
    } catch (error) {
      const failed = c.tests.find(test => test.testId === id + profile.id && test.status === "failed");
      if (c.cancelled || !failed) throw error;
      const { markdownImageFocus, pinchTransitions } = c.observations;
      failed.observations = { events: events.slice(start), hitTarget: c.observations.hitTarget, markdownImageFocus, pinchTransitions };
    }
  };
  await run("native:touch-tools-scroll:", async () => {
    const panel = view.containerEl.querySelector(".excalidraw-toolsPanel-island");
    const scroller = panel.querySelector(".scrollbar");
    const script = scroller.querySelector('button[title="Toolbar Probe"]');
    check(script, "Owned script button missing from the Tools panel");
    const previousMaxHeight = scroller.style.maxHeight;
    // Apply the fixture height before the panel measures its opening position.
    // Shrinking a bottom-aligned panel afterward moves it behind the phone toolbar.
    scroller.style.maxHeight = "130px";
    const pins = JSON.stringify(p.settings.pinnedScripts);
    delete view.containerEl.dataset.toolbarProbe;
    try {
      if (!isToolsPanelVisible()) await tap(obsidianMenu);
      await c.waitFor(isToolsPanelVisible, "Tools panel opens for touch scrolling");
      for (const slow of [false, true]) {
        script.scrollIntoView({ block: "nearest" });
        await c.waitFor(() => scroller.scrollTop > 35, "Tools panel has overflowing script content");
        const before = scroller.scrollTop;
        const [x, y] = await waitForHit(script, "Uncovered Tools panel script button");
        await swipe([x, y], Math.min(42, innerHeight - y - 5), slow);
        await pause(1550);
        check(scroller.scrollTop < before, "A swipe starting on a script button did not scroll");
        check(JSON.stringify(p.settings.pinnedScripts) === pins && !view.containerEl.dataset.toolbarProbe, "Scrolling pinned or ran the script");
      }
      script.scrollIntoView({ block: "nearest" });
      await tap(script);
      await c.waitFor(() => view.containerEl.dataset.toolbarProbe === "ran", "Next short tap runs the script");
    } finally {
      scroller.style.maxHeight = previousMaxHeight;
      if (isToolsPanelVisible()) await tap(obsidianMenu);
    }
    return { assertions: ["fast and slow swipes scroll without pinning or running a script", "next short tap runs the installed script"] };
  });

  view.exitFullscreen();
  // This is a first-shortcut probe for a mounted local image. Keep the results
  // visible even if the historical intermittent defect cannot be reproduced.
  if (profile.touchInvestigations) await run("native:markdown-image-first-hotkey-3081:", async () => {
    const key = async (label, code, windowsVirtualKeyCode) => {
      for (const type of ["keyDown", "keyUp"]) await c.requestHost("cdp", {
        method: "Input.dispatchKeyEvent",
        params: { type, key: label, code, windowsVirtualKeyCode, modifiers: profile.shortcutModifier },
      });
    };
    api.selectElements([codeImage]);
    const panel = await p.openSidepanel(false);
    const previousTabs = new Set(panel.tabs.keys());
    await view.openMarkdownImageEditor(codeImage.id);
    const tab = [...panel.tabs.values()].find(candidate => !previousTabs.has(candidate.id));
    check(tab, "Owned Markdown image editor tab missing");
    const trace = [], attempts = [];
    const editor = () => tab.contentEl.querySelector(".excalidraw-markdown-fragment-view .cm-content");
    const cm = () => {
      const content = editor();
      return content?.cmTile?.view ?? content?.cmView?.rootView?.view;
    };
    const observe = event => {
      if (!editor()?.contains(event.target)) return;
      trace.push({ at: event.timeStamp, type: event.type, key: event.key, trusted: event.isTrusted,
        activeEditor: app.workspace.activeEditor?.containerEl?.classList.contains("excalidraw-markdown-fragment-view") ?? false });
    };
    const ownerWindow = doc.defaultView;
    for (const type of ["focusin", "focusout", "keydown"]) ownerWindow.addEventListener(type, observe, true);
    try {
      await c.waitFor(() => editor()?.getClientRects().length && cm()?.state, "Mounted Markdown image editor is visible");
      const source = "Markdown focus probe.\nSecond line.";
      const editorView = cm();
      editorView.dispatch({ changes: { from: 0, to: editorView.state.doc.length, insert: source } });
      for (let cycle = 0; cycle < 30; cycle++) {
        const from = trace.length;
        const content = editor();
        content.blur();
        const firstLine = content.querySelector(".cm-line") ?? content;
        firstLine.scrollIntoView({ block: "nearest" });
        const point = await waitForHit(firstLine, "Uncovered Markdown editor line");
        await touch("touchStart", [point]);
        await touch("touchEnd", []);
        await key("b", "KeyB", 66);
        const changed = cm().state.doc.toString();
        const commandEvents = trace.slice(from);
        const focus = commandEvents.find(event => event.type === "focusin");
        const shortcut = commandEvents.find(event => event.type === "keydown" && event.key?.toLowerCase() === "b");
        const applied = changed.length === source.length + 4 && changed.replace("****", "") === source;
        attempts.push({ cycle, applied, focused: !!focus, shortcut, after: changed, focusToKeyMs: focus && shortcut ? shortcut.at - focus.at : null });
        c.observations.markdownImageFocus = { profile: profile.id, attempts, trace };
        if (changed !== source) {
          await key("z", "KeyZ", 90);
          await c.waitFor(() => cm()?.state.doc.toString() === source, "Undo restores the local Markdown image editor");
        }
      }
    } finally {
      for (const type of ["focusin", "focusout", "keydown"]) ownerWindow.removeEventListener(type, observe, true);
      tab.close();
      await c.waitForCleanup(() => !view.isSameFileEditingActive() && !view.isSaveInProgress(), "Markdown hotkey probe editor teardown");
      app.workspace.rightSplit.collapse();
    }
    check(attempts.every(attempt => attempt.focused && attempt.shortcut?.trusted), "The probe missed actual editor focus or trusted shortcut delivery");
    return { assertions: ["trusted first shortcut was sampled immediately after a mounted editor received touch focus"], investigation: true, attempts,
      unapplied: attempts.filter(attempt => !attempt.applied).length };
  });
  app.workspace.setActiveLeaf(leaf, { focus: true });
  const base = path.slice(0, -".excalidraw.md".length);
  const ownFile = async (name, contents) => {
    check(!app.vault.getFileByPath(name), "Touch workflow fixture collision: " + name);
    const file = await app.vault.create(name, contents);
    c.defer(async () => { if (app.vault.getFileByPath(name) === file) await app.vault.delete(file, true); });
    return file;
  };
  const ownTab = () => {
    const tab = app.workspace.getLeaf("tab");
    c.defer(async () => {
      await tab.setViewState({ type: "empty", state: {} });
      tab.detach();
    });
    return tab;
  };
  await run("native:touch-embed-scroll:", async () => {
    const previous = { longPressMobile: p.settings.longPressMobile, longPressDesktop: p.settings.longPressDesktop };
    Object.assign(p.settings, { longPressMobile: 600, longPressDesktop: 600 });
    c.defer(() => Object.assign(p.settings, previous));
    const paragraph = "Scroll fixture paragraph.\n\n";
    const note = await ownFile(base + "-touch-embed.md", paragraph.repeat(4) + `![[${view.file.path}|160]]\n\n` + paragraph.repeat(80));
    const tab = ownTab();
    await tab.setViewState({ type: "markdown", state: { file: note.path, mode: "preview" }, active: true });
    app.workspace.setActiveLeaf(tab, { focus: true });
    const selector = ".excalidraw-embedded-img";
    await c.waitFor(() => tab.view.contentEl.querySelector(selector)?.getBoundingClientRect().height > 0, "visible Reading view drawing embed");
    const embed = tab.view.contentEl.querySelector(selector);
    const scroller = embed.closest(".markdown-preview-view");
    check(scroller, "Reading view scroll surface missing");
    for (const slow of [false, true]) {
      embed.scrollIntoView({ block: "center" });
      const [x, y] = await waitForHit(embed.querySelector("svg") ?? embed, "Uncovered drawing image surface");
      const before = { scrollTop: scroller.scrollTop, top: embed.getBoundingClientRect().top };
      await swipe([x, y], -Math.min(60, y - 5), slow);
      await pause(700);
      check(tab.view.file === note && app.workspace.activeLeaf === tab, "Scrolling over the drawing navigated away from the note");
      const after = { scrollTop: scroller.scrollTop, top: embed.getBoundingClientRect().top };
      check(after.scrollTop > before.scrollTop && after.top < before.top, "Swiping on the drawing did not scroll the note: " + JSON.stringify({ before, after }));
    }
    embed.scrollIntoView({ block: "center" });
    const point = await waitForHit(embed.querySelector("svg") ?? embed, "Drawing image surface can receive a stationary touch");
    await touch("touchStart", [point]);
    try {
      await c.waitFor(() => app.workspace.activeLeaf?.view.file === view.file && app.workspace.activeLeaf.view.getViewType() === "excalidraw", "Stationary hold opens the drawing");
    } finally { await touch("touchEnd", []); }
    return { assertions: ["fast and slow swipes scroll the Reading note without navigation", "stationary hold opens the linked drawing"] };
  });

  if (!profile.touchInvestigations || !profile.id.startsWith("tablet-")) return;
  await run("native:pinch-between-drawings-3025:", async () => {
    const secondFile = await ownFile(base + "-second.excalidraw.md", fixture);
    const second = ownTab();
    await c.waitFor(() => p.isExcalidrawFile(secondFile), "Second drawing metadata is indexed");
    await second.setViewState({ type: "excalidraw", state: { file: secondFile.path }, active: true });
    await c.waitFor(() => second.view.excalidrawAPI && !second.view.semaphores.justLoaded, "Second drawing has its own mounted API");
    const secondAPI = second.view.excalidrawAPI;
    check(secondAPI !== api && leaf.view.excalidrawAPI === api, "Expected two distinct mounted drawings");
    const observations = [];
    for (const [penMode, allowPinchZoom] of [[false, true], [false, false], [true, true], [true, false]]) {
      for (const [target, other, start, otherZoom, cancel] of [[leaf, second, 0.4, 2, false], [second, leaf, 2, 0.4, true]]) {
        const targetAPI = target.view.excalidrawAPI, otherAPI = other.view.excalidrawAPI;
        app.workspace.setActiveLeaf(other, { focus: true });
        otherAPI.updateScene({ appState: { zoom: { value: otherZoom } }, captureUpdate: "NEVER", forceFlushSync: true });
        app.workspace.setActiveLeaf(target, { focus: true });
        targetAPI.setActiveTool({ type: penMode ? "freedraw" : "selection" });
        await c.waitFor(() => targetAPI.getAppState().activeTool.type === (penMode ? "freedraw" : "selection"), "Pinch target tool committed");
        targetAPI.updateScene({ appState: { zoom: { value: start }, scrollConstraints: null, penMode, allowPinchZoom }, captureUpdate: "NEVER", forceFlushSync: true });
        const canvas = target.view.containerEl.querySelector("canvas.interactive");
        await c.waitFor(() => canvas?.getBoundingClientRect().width > 220, "Pinch target canvas visible after tab switch");
        const [x, y] = await waitForHit(canvas, "Uncovered active canvas for two contacts");
        const contacts = [[x - 30, y], [x + 30, y]];
        const startEvents = events.length;
        await touch("touchStart", contacts);
        await touch("touchEnd", []);
        const afterTap = targetAPI.getAppState().zoom.value;
        await touch("touchStart", contacts);
        await touch("touchMove", [[x - 45, y], [x + 45, y]]);
        await touch(cancel ? "touchCancel" : "touchEnd", []);
        await new Promise(resolve => doc.defaultView.requestAnimationFrame(() => doc.defaultView.requestAnimationFrame(resolve)));
        const result = { penMode, allowPinchZoom, cancel, start, afterTap, afterPinch: targetAPI.getAppState().zoom.value, otherZoom, inactive: otherAPI.getAppState().zoom.value };
        observations.push(result);
        c.observations.pinchTransitions = observations;
        const down = events.slice(startEvents).filter(event => event.type === "pointerdown");
        check(down.length >= 4 && down.every(event => event.trusted) && new Set(down.map(event => event.id)).size >= 2, "Two trusted pointer contacts were not received");
        check(Math.abs(afterTap - start) < 0.01 && Math.abs(result.inactive - otherZoom) < 0.01, "Tap or pinch leaked zoom between editors");
        const expected = penMode && !allowPinchZoom ? start : start * 1.5;
        check(Math.abs(result.afterPinch - expected) < 0.04, "Pinch did not use the target drawing's own scale: " + JSON.stringify(result));
      }
    }
    return { assertions: ["two distinct mounted drawings preserve independent scales after tab switches", "short two-contact tap and pinch, including cancellation and pen settings"], observations };
  });
}
