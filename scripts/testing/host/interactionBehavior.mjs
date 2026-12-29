/** Trusted CDP input reaches command palette, toolbar, context menu and real shortcuts. */
export async function exerciseInteractionBehavior(c, env, rows, modifier) {
  const { p, check, doc, key, click } = env;
  for (const row of rows)
    await c.case(row.testId, row.featureIds, async () => {
      const checkColorShortcut = row.id === "toolbar-context-shortcuts" &&
        ["main", "popout"].includes(row.context);
      Object.assign(p.settings, {
        defaultMode: "normal",
        disableContextMenu: false,
        penModeSingleFingerPanning: false,
      });
      if (checkColorShortcut) p.settings.desktopUIMode = "full";
      let view = await env.openDrawing(row.id),
        api = view.excalidrawAPI;
      const events = [],
        listener = (e) =>
          events.push({
            type: e.type,
            key: e.key,
            altKey: e.altKey,
            at: e.timeStamp,
            trusted: e.isTrusted,
            pointerType: e.pointerType,
            x:e.clientX,y:e.clientY,target:e.target?.outerHTML?.slice(0,250),
          });
      const toolsPanelLayouts = [];
      const toolsPanelChecks = {};
      const imagePanelLayouts = [];
      const flowchartHotkeys = [];
      if (checkColorShortcut) {
        // Match the reported core-Obsidian conflict without persisting hotkeys.
        for (const [id, arrow] of [["editor:swap-line-up", "ArrowUp"], ["editor:swap-line-down", "ArrowDown"]]) {
          check(app.commands.commands[id], "Missing core move-line command");
          flowchartHotkeys.push({id, prior: structuredClone(app.hotkeyManager.getHotkeys(id))});
          app.hotkeyManager.setHotkeys(id, [{modifiers: ["Alt"], key: arrow}]);
        }
        p.registerHotkeyOverrides();
      }
      for (const type of ["keydown", "pointerdown", "contextmenu"])
        doc.addEventListener(type, listener, true);
      try {
        if (row.id === "command-palette-selection-cancel") {
          const command =
            app.commands.commands["obsidian-excalidraw-plugin:fullscreen"];
          check(command, "Fullscreen command missing");
          const before = JSON.stringify(api.getSceneElements()),
            wasFullscreen = view.isFullscreen();
          const search = async (selected = command) => {
            await key("p", "KeyP", 80, modifier);
            await c.waitFor(
              () => doc.querySelector(".prompt input.prompt-input"),
              "trusted command-palette opening",
            );
            let input;
            await click(()=>doc.querySelector(".prompt input.prompt-input"));
            await c.waitFor(
              () => {
                input=doc.querySelector(".prompt input.prompt-input");
                c.caseTrace={paletteFocus:{input:input?.outerHTML,active:doc.activeElement?.outerHTML?.slice(0,500),focused:doc.hasFocus(),events}};
                return input && doc.activeElement === input;
              },
              "palette input focus",
            );
            await env.input("Input.insertText", { text: selected.name });
            let item;
            await c.waitFor(() => {
              c.caseTrace = {
                command: selected.name,
                query: input.value,
                items: [
                  ...doc.querySelectorAll(".prompt .suggestion-item"),
                ].map((el) => el.textContent),
              };
              item = [...doc.querySelectorAll(".prompt .suggestion-item")].find(
                // Obsidian renders the command's namespace and label in separate
                // spans, without the colon/space in the registered command name.
                (el) =>
                  el.querySelector(".suggestion-content")?.textContent ===
                  selected.name.replace(": ", ""),
              );
              return item;
            }, "command-palette search result");
            return item;
          };
          await click(await search());
          await c.waitFor(
            () =>
              view.isFullscreen() !== wasFullscreen &&
              !doc.querySelector(".prompt input.prompt-input"),
            "palette command changes target view",
          );
          const state = view.isFullscreen();
          await search();
          await key("Escape", "Escape", 27);
          await c.waitFor(
            () => !doc.querySelector(".prompt input.prompt-input"),
            "palette cancellation",
          );
          check(
            view.isFullscreen() === state &&
              JSON.stringify(api.getSceneElements()) === before,
            "Cancelled palette command changed view or scene",
          );
          if (view.isFullscreen() !== wasFullscreen) {
            if (wasFullscreen) view.gotoFullscreen();
            else view.exitFullscreen();
          }
          const first = api.getSceneElements()[0],
            expectedX = first.x + 19;
          api.updateScene({
            elements: api.getSceneElements().map((el) =>
              el.id === first.id
                ? {
                    ...el,
                    x: expectedX,
                    version: el.version + 1,
                    versionNonce: el.versionNonce + 1,
                  }
                : el,
            ),
            captureUpdate: "IMMEDIATELY",
          });
          await c.waitFor(() => view.isDirty(), "palette-save dirty edit");
          await click(
            await search(
              app.commands.commands["obsidian-excalidraw-plugin:save"],
            ),
          );
          await c.waitFor(
            async () =>
              (await p.ea.getSceneFromFile(view.file)).elements.find(
                (el) => el.id === first.id,
              )?.x === expectedX && !view.isDirty(),
            "trusted palette save reaches the correct physical file",
          );
          check(
            events.some((e) => e.type === "keydown" && e.trusted),
            "Palette input was not trusted",
          );
        } else {
          if (checkColorShortcut) {
            // Flowchart navigation must receive all four Alt/Option+Arrow keys.
            const graph = view.packages.excalidrawLib.convertToExcalidrawElements(
              [
                {
                  id: "nav-center",
                  type: "rectangle",
                  x: 300,
                  y: 300,
                  width: 100,
                  height: 60,
                },
                {
                  id: "nav-up",
                  type: "rectangle",
                  x: 300,
                  y: 100,
                  width: 100,
                  height: 60,
                },
                {
                  id: "nav-down",
                  type: "rectangle",
                  x: 300,
                  y: 500,
                  width: 100,
                  height: 60,
                },
                {
                  id: "nav-left",
                  type: "rectangle",
                  x: 100,
                  y: 300,
                  width: 100,
                  height: 60,
                },
                {
                  id: "nav-right",
                  type: "rectangle",
                  x: 500,
                  y: 300,
                  width: 100,
                  height: 60,
                },
                ...[
                  ["up", 0, -200],
                  ["down", 0, 200],
                  ["left", -200, 0],
                  ["right", 200, 0],
                ].map(([direction, x, y]) => ({
                  type: "arrow",
                  x: 350,
                  y: 330,
                  width: Math.abs(x),
                  height: Math.abs(y),
                  points: [
                    [0, 0],
                    [x, y],
                  ],
                  start: { id: "nav-center" },
                  end: { id: "nav-" + direction },
                })),
              ].map((el) =>
                el.type === "rectangle"
                  ? { ...el, label: { text: el.id, fontFamily: 2 } }
                  : el
              ),
              { regenerateIds: false }
            );
            check(
              graph
                .filter((el) => el.type === "arrow")
                .every(
                  (el) =>
                    el.startBinding?.elementId === "nav-center" &&
                    el.endBinding?.elementId
                ),
              "Flowchart fixture has incomplete bindings"
            );
            const positions = graph.map(({ id, x, y }) => ({ id, x, y }));
            const originalGraphScene = api.getSceneElements();
            const navigationMode = api.getEditorInterface().desktopUIMode;
            try {
              for (const mode of ["full", "tray", "compact"]) {
                p.settings.desktopUIMode = mode;
                view.setUIMode(mode);
                await c.waitFor(
                  () => api.getEditorInterface().desktopUIMode === mode,
                  "flowchart UI mode"
                );
                for (const [direction, keyCode] of [
                  ["up", 38],
                  ["down", 40],
                  ["left", 37],
                  ["right", 39],
                ]) {
                  api.updateScene({
                    elements: graph,
                    appState: {
                      selectedElementIds: {},
                      selectedGroupIds: {},
                      activeTool: {
                        type: "selection",
                        customType: null,
                        locked: false,
                        lastActiveTool: null,
                      },
                      viewModeEnabled: false,
                      openPopup: null,
                    },
                    captureUpdate: "NEVER",
                  });
                  api.setViewport({ target: graph, animation: false });
                  const canvas = view.containerEl.querySelector("canvas.interactive");
                  let point, pointSignature, stableSince;
                  await c.waitFor(() => {
                    const st = api.getAppState();
                    point = {
                      x: (300 + st.scrollX) * st.zoom.value + st.offsetLeft,
                      y: (310 + st.scrollY) * st.zoom.value + st.offsetTop,
                    };
                    // Viewport/selection layout commits can follow the public
                    // scene update. Measure the settled node before CDP input.
                    const signature = JSON.stringify([point.x, point.y, st.zoom.value]);
                    if (signature !== pointSignature) {
                      pointSignature = signature;
                      stableSince = Date.now();
                    }
                    return doc.elementFromPoint(point.x, point.y) === canvas && Date.now() - stableSince >= 180;
                  }, "settled uncovered flowchart node");
                  c.caseTrace = {flowchart: {mode, direction, phase: "mouse selection", point, selected: api.getAppState().selectedElementIds, events}};
                  await env.input(
                    "Input.dispatchMouseEvent",
                    ["mousePressed", "mouseReleased"].map((type) => ({
                      type,
                      ...point,
                      button: "left",
                      buttons: type === "mousePressed" ? 1 : 0,
                      clickCount: 1,
                    }))
                  );
                  await c.waitFor(
                    () => api.getAppState().selectedElementIds["nav-center"],
                    "mouse-selected flowchart center"
                  );
                  const arrow = "Arrow" + direction[0].toUpperCase() + direction.slice(1);
                  await env.input("Input.dispatchKeyEvent", {
                    type: "keyDown",
                    key: "Alt",
                    code: "AltLeft",
                    windowsVirtualKeyCode: 18,
                    modifiers: 1,
                  });
                  try {
                    await key(arrow, arrow, keyCode, 1);
                  } finally {
                    await env.input("Input.dispatchKeyEvent", {
                      type: "keyUp",
                      key: "Alt",
                      code: "AltLeft",
                      windowsVirtualKeyCode: 18,
                      modifiers: 0,
                    });
                  }
                  c.caseTrace = {
                    flowchart: {
                      mode,
                      direction,
                      selected: api.getAppState().selectedElementIds,
                      activeElement: doc.activeElement?.outerHTML?.slice(0, 600),
                      events,
                    },
                  };
                  await c.waitFor(
                    () => api.getAppState().selectedElementIds["nav-" + direction],
                    "Alt/Option+" + arrow + " selects the flowchart neighbor"
                  );
                  check(
                    positions.every((el) => {
                      const live = api
                        .getSceneElements()
                        .find((item) => item.id === el.id);
                      return live?.x === el.x && live?.y === el.y;
                    }),
                    "Flowchart navigation moved scene elements"
                  );
                }
              }
            } finally {
              api.updateScene({
                elements: originalGraphScene,
                appState: { selectedElementIds: {}, openPopup: null },
                captureUpdate: "NEVER",
              });
              p.settings.desktopUIMode = navigationMode;
              view.setUIMode(navigationMode);
            }
            // Re-registering the active view must replace its root handlers.
            const scope = app.keymap.getRootScope(), handlerCount = scope.keys.length;
            p.registerHotkeyOverrides();
            p.registerHotkeyOverrides();
            check(scope.keys.length === handlerCount, "Flowchart scope handlers accumulated");

            // The same configured keys must retain core Markdown line movement.
            view = await env.saveReopen(view);
            api = view.excalidrawAPI;
            const drawing = view.file, leaf = view.leaf;
            const note = await env.create("flowchart-hotkey-scope.md", "one\ntwo\nthree");
            await leaf.openFile(note);
            await c.waitFor(() => leaf.view.getViewType() === "markdown" && leaf.view.editor, "Markdown hotkey target");
            app.workspace.setActiveLeaf(leaf, {focus: true});
            leaf.view.editor.setCursor({line: 1, ch: 0});
            leaf.view.editor.focus();
            await c.waitFor(() => leaf.view.containerEl.contains(doc.activeElement) && doc.activeElement?.closest(".cm-editor"), "Markdown editor focus");
            await env.input("Input.dispatchKeyEvent", {type: "keyDown", key: "Alt", code: "AltLeft", windowsVirtualKeyCode: 18, modifiers: 1});
            try {
              await key("ArrowUp", "ArrowUp", 38, 1);
              await c.waitFor(() => leaf.view.editor.getValue() === "two\none\nthree", "Alt+Up still moves Markdown lines");
              await key("ArrowDown", "ArrowDown", 40, 1);
              await c.waitFor(() => leaf.view.editor.getValue() === "one\ntwo\nthree", "Alt+Down still moves Markdown lines");
            } finally {
              await env.input("Input.dispatchKeyEvent", {type: "keyUp", key: "Alt", code: "AltLeft", windowsVirtualKeyCode: 18, modifiers: 0});
            }
            await leaf.view.save();
            await leaf.openFile(drawing);
            await env.ready(leaf);
            view = leaf.view;
            api = view.excalidrawAPI;
            app.workspace.setActiveLeaf(leaf, {focus: true});
            await c.waitFor(() => p.activeExcalidrawView === view, "restored active drawing scope");
            check(scope.keys.length === handlerCount, "Drawing scope was not restored exactly once");
            // #3061: native keys must stay inside a color picker in its own document.
            const priorMode = api.getEditorInterface().desktopUIMode;
            const originalElements = api.getSceneElements();
            view.setUIMode("full");
            await c.waitFor(() => api.getEditorInterface().desktopUIMode === "full", "desktop color-picker mode");
            const probe = view.packages.excalidrawLib.convertToExcalidrawElements([
              { type: "text", text: "Color shortcut probe", x: 30, y: 30, fontFamily: 2, strokeColor: "#e03131" },
            ])[0];
            try {
              api.updateScene({elements: [probe], appState: {selectedElementIds: {[probe.id]: true}, viewModeEnabled: false, openPopup: null}, captureUpdate: "NEVER"});
              await c.waitFor(() => api.getAppState().selectedElementIds[probe.id], "selected color shortcut text");
              view.excalidrawContainer.focus();
              await key("s", "KeyS", 83);
              await c.waitFor(() => api.getAppState().openPopup === "elementStroke" && doc.querySelector(".color-picker-content"), "S opens stroke palette");
              const picker = doc.querySelector(".color-picker-content");
              const choice = picker.querySelector('.color-picker-content--default button[aria-label$="— s"]');
              check(choice, "S palette entry missing");
              const expected = choice.title.match(/#[0-9a-f]{6}/i)?.[0];
              check(expected && expected !== probe.strokeColor, "Color shortcut fixture is ambiguous");
              c.caseTrace = {colorShortcut: {context: row.context, expected, activeElement: doc.activeElement?.outerHTML?.slice(0, 800), pickerDocument: picker.ownerDocument === doc}};
              await key("s", "KeyS", 83);
              await c.waitFor(() => api.getSceneElements().find(el => el.id === probe.id)?.strokeColor === expected, "second S applies palette color to selected text");
              check(api.getAppState().activeTool.type === "selection", "Palette shortcut reached tool selection");
              await key("Escape", "Escape", 27);
              await c.waitFor(() => !doc.querySelector(".color-picker-content"), "palette Escape closes in owning window");
            } finally {
              api.updateScene({elements: originalElements, appState: {selectedElementIds: {}, openPopup: null}, captureUpdate: "NEVER"});
              view.setUIMode(priorMode);
            }

            const wrapper = view.excalidrawWrapperRef.current;
            const priorWidth = wrapper.style.width;
            const priorMenu = api.getAppState().openMenu;
            const priorDesktopPreference = p.settings.desktopUIMode;
            const getPanel = () => wrapper.querySelector('.App-menu__left[data-viewport-ui-name="stylesPanel"]');
            const ea = p.ea.getAPI(view);
            try {
              const pixel = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL1sAAAAASUVORK5CYII=";
              const imageId = await ea.addImage(30, 30, pixel, false);
              check(imageId, "Image properties fixture failed to load");
              api.addFiles(Object.values(ea.imagesDict));
              api.updateScene({
                elements: ea.getElements(),
                appState: {selectedElementIds: {[imageId]: true}},
                captureUpdate: "NEVER",
              });
              for (const mode of ["full", "tray"]) {
                p.settings.desktopUIMode = mode;
                view.setUIMode(mode);
                api.updateScene({appState: {openMenu: "shape"}, captureUpdate: "NEVER"});
                for (const paneWidth of [1200, 800, 640]) {
                  wrapper.style.width = `${paneWidth}px`;
                  await c.waitFor(
                    () => api.getAppState().width === paneWidth &&
                      api.getEditorInterface().desktopUIMode === mode &&
                      view.excalidrawContainer.classList.contains("excalidraw--tray") === (mode === "tray") &&
                      getPanel()?.querySelector('button[aria-label="Crop image"]'),
                    `${mode} image properties at ${paneWidth}px`,
                  );
                  const panel = getPanel();
                  const buttonRows = [...panel.querySelectorAll(".buttonList")].map(
                    list => new Set([...list.children].map(button => button.getBoundingClientRect().top)).size,
                  );
                  imagePanelLayouts.push({
                    mode, paneWidth, buttonRows, panelWidth: panel.getBoundingClientRect().width,
                  });
                }
              }
              c.caseTrace = {imagePanelLayouts};
              for (const mode of ["full", "tray"]) {
                const [wide, ...narrower] = imagePanelLayouts.filter(layout => layout.mode === mode);
                check(
                  wide.panelWidth > 0 && wide.buttonRows.length > 0 &&
                    narrower.every(layout => Math.abs(layout.panelWidth - wide.panelWidth) < 1 &&
                      JSON.stringify(layout.buttonRows) === JSON.stringify(wide.buttonRows)),
                  `${mode} image properties change width or wrap as the pane narrows: ${JSON.stringify(imagePanelLayouts)}`,
                );
              }
            } finally {
              wrapper.style.width = priorWidth;
              api.updateScene({elements: originalElements, appState: {selectedElementIds: {}, openMenu: priorMenu}, captureUpdate: "NEVER"});
              p.settings.desktopUIMode = priorDesktopPreference;
              view.setUIMode(priorMode);
              ea.destroy();
            }
          }
          const panel = view.toolsPanelRef.current;
          const wasVisible = panel.state.visible;
          const toggleTools = () => view.containerEl.querySelector('[aria-label="Obsidian Tools Panel"]');
          if (wasVisible) {
            await click(toggleTools);
            await c.waitFor(() => !panel.state.visible, "Tools panel closes before reopening");
          }
          await click(toggleTools);
          try {
            const wrapper = panel.containerRef.current;
            const handle = wrapper.querySelector(".excalidraw-toolsPanel-dragHandle");
            const body = wrapper.querySelector(".Island.App-menu__left.scrollbar");
            await c.waitFor(() => body.getBoundingClientRect().height > 0, "expanded Obsidian tools panel");
            await click(() => body.querySelector('button[title="Insert ANY file"]'));
            await c.waitFor(() => doc.querySelector(".prompt .prompt-input"), "first Tools panel click opens the vault file picker");
            if (checkColorShortcut) {
              await env.input("Input.insertText", {text: "Uncompressed"});
              await c.waitFor(() => [...doc.querySelectorAll(".prompt .suggestion-title")].some(title =>
                title.textContent === "Uncompressed.excalidraw.md" &&
                title.querySelector(".suggestion-highlight")?.textContent === "Uncompressed" &&
                title.nextElementSibling?.textContent === "Drawings/Uncompressed.excalidraw.md"),
              "file picker displays a highlighted filename and its full vault path");
            }
            await key("Escape", "Escape", 27);
            await c.waitFor(() => !doc.querySelector(".prompt .prompt-input"), "vault file picker closes");
            if (checkColorShortcut) {
              const ea = p.ea.getAPI(view);
              const field = doc.body.createEl("input");
              const suggester = ea.attachInlineLinkSuggester(field, field);
              try {
                let popup;
                for (const term of ["Uncom", "Uncompressed"]) {
                  field.value = "[[" + term;
                  field.setSelectionRange(field.value.length, field.value.length);
                  field.dispatchEvent(new env.win.Event("input", {bubbles: true}));
                  await c.waitFor(() => suggester.suggestEl.isConnected &&
                    [...suggester.suggestEl.querySelectorAll(".suggestion-highlight")].some(el => el.textContent === term),
                  "inline filename highlight for " + term);
                  popup ??= suggester.popper;
                  check(popup && popup === suggester.popper && suggester.suggestEl.ownerDocument === doc,
                    "inline link typing must reuse the popup in its owning window");
                }
                suggester.close();
                check(!suggester.suggestEl.isConnected && !suggester.popper, "inline popup did not close");
              } finally {
                field.remove();
                suggester.close();
                ea.destroy();
              }
            }
            const aligned = () => {
              const headerRect = handle.getBoundingClientRect();
              const bodyRect = body.getBoundingClientRect();
              const layout = {
                handle: {left: headerRect.left, right: headerRect.right},
                body: {left: bodyRect.left, right: bodyRect.right},
              };
              check(Math.abs(headerRect.left - bodyRect.left) < 0.5 &&
                Math.abs(headerRect.right - bodyRect.right) < 0.5,
                "Tools panel edges differ: " + JSON.stringify(layout));
              toolsPanelLayouts.push(layout);
            };
            aligned();
            await click(handle);
            await c.waitFor(() => body.getBoundingClientRect().height === 0, "tools panel collapse");
            await click(handle);
            await c.waitFor(() => body.getBoundingClientRect().height > 0, "tools panel expand");
            aligned();
            if (checkColorShortcut) {
              const {win, input} = env;
              const rect = handle.getBoundingClientRect();
              const x = rect.left + rect.width / 2;
              const y = rect.top + rect.height / 2;
              let pointerId;
              handle.addEventListener("pointerdown", event => { pointerId = event.pointerId; }, {once: true});
              const sendMouse = (type, dx) => input("Input.dispatchMouseEvent", {
                type, x: x + dx, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1,
              });
              const pointer = (type, id, dx) => handle.dispatchEvent(new win.PointerEvent(type, {
                bubbles: true, cancelable: true, pointerId: id, clientX: x + dx, clientY: y, buttons: 1,
              }));
              await sendMouse("mousePressed", 0);
              try {
                await sendMouse("mouseMoved", -35);
                await c.waitFor(() => handle.getBoundingClientRect().left < rect.left - 25, "dragging the panel");
                check(pointerId != null, "The handle did not receive the pointer");
                const left = handle.getBoundingClientRect().left;
                const foreign = pointer("pointermove", pointerId + 10, -70);
                pointer("pointercancel", pointerId, -35);
                const canceled = pointer("pointermove", pointerId, -90);
                await new Promise(resolve => window.setTimeout(resolve, 50));
                check(!panel.state.minimized, "drag keeps panel expanded");
                toolsPanelChecks.drag = {foreign, canceled, drift: handle.getBoundingClientRect().left - left};
              } finally {
                await sendMouse("mouseReleased", -35);
              }

              // Reopen inside a short split and check both the handle and the scrolling body.
              const pane = view.excalidrawWrapperRef.current;
              const {width, height} = pane.style;
              try {
                await click(toggleTools);
                await c.waitFor(() => !panel.state.visible, "panel closed before resizing");
                pane.setCssStyles({width: "320px", height: "260px"});
                await c.waitFor(() => wrapper.clientWidth === 320 && wrapper.clientHeight === 260, "narrow panel host");
                panel.toggleVisibility(false);
                await c.waitFor(() => body.clientHeight > 0, "panel open in a narrow split");
                const bounds = wrapper.getBoundingClientRect();
                const island = handle.parentElement.getBoundingClientRect();
                toolsPanelChecks.split = {
                  left: island.left - bounds.left, top: island.top - bounds.top,
                  right: bounds.right - island.right, bottom: bounds.bottom - island.bottom,
                };
                body.scrollTop = body.scrollHeight;
                toolsPanelChecks.scrolled = body.scrollTop > 0;
                const handleTop = handle.getBoundingClientRect().top;
                await click(handle);
                await c.waitFor(() => body.clientHeight === 0, "collapse in a short split");
                await new Promise(resolve => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)));
                toolsPanelChecks.collapseShift = handle.getBoundingClientRect().top - handleTop;
                await click(handle);
                await c.waitFor(() => body.clientHeight > 0, "expand in a short split");
              } finally {
                pane.setCssStyles({width, height});
              }
              c.caseTrace = {toolsPanelChecks};
              const {drag, split, scrolled, collapseShift} = toolsPanelChecks;
              check(drag.foreign && drag.canceled && Math.abs(drag.drift) < 1 &&
                Object.values(split).every(gap => gap >= -1) && scrolled && Math.abs(collapseShift) < 1,
              "Tools panel drag or bounds failed: " + JSON.stringify(toolsPanelChecks));
            }
          } finally {
            if (!wasVisible && panel.state.visible) panel.toggleVisibility(true);
          }
          api.updateScene({
            appState: { penMode: false, viewModeEnabled: false },
            captureUpdate: "NEVER",
          });
          let tool;
          await c.waitFor(() => {
            tool = [
              ...view.containerEl.querySelectorAll(
                '[data-testid="toolbar-rectangle"]',
              ),
            ].find(
              (el) =>
                el.getBoundingClientRect().width > 0 &&
                !el.closest(".tool-popover-content"),
            );
            return tool;
          }, "visible rectangle toolbar");
          await click(tool);
          await c.waitFor(
            () => api.getAppState().activeTool.type === "rectangle",
            "trusted rectangle tool",
          );
          const canvas = view.containerEl.querySelector("canvas.interactive"),
            r = canvas.getBoundingClientRect();
          let a, b;
          await c.waitFor(() => {
            for (const [x, y] of [
              [0.7, 0.55],
              [0.65, 0.7],
              [0.55, 0.5],
            ]) {
              const start = { x: r.x + r.width * x, y: r.y + r.height * y },
                end = { x: start.x + 45, y: start.y + 30 };
              if (
                doc.elementFromPoint(start.x, start.y) === canvas &&
                doc.elementFromPoint(end.x, end.y) === canvas
              ) {
                a = start;
                b = end;
                return true;
              }
            }
          }, "uncovered drawing area in this context");
          const before = api.getSceneElements().length;
          if (row.context === "phone" || row.context === "tablet") {
            await env.input("Input.dispatchTouchEvent", {
              type: "touchStart",
              touchPoints: [{ ...a, id: 1 }],
            });
            await env.input("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ ...b, id: 1 }],
            });
            await env.input("Input.dispatchTouchEvent", {
              type: "touchEnd",
              touchPoints: [],
            });
          } else {
            for (const [type, point, buttons] of [
              ["mousePressed", a, 1],
              ["mouseMoved", b, 1],
              ["mouseReleased", b, 0],
            ])
              await env.input("Input.dispatchMouseEvent", {
                type,
                ...point,
                button: "left",
                buttons,
                clickCount: 1,
              });
          }
          await c.waitFor(
            () => api.getSceneElements().length === before + 1,
            "trusted toolbar authoring",
          );
          view.containerEl.querySelector(".excalidraw").focus();
          await key("v", "KeyV", 86);
          await c.waitFor(
            () => api.getAppState().activeTool.type === "selection",
            "selection shortcut",
          );
          let menuPoint;
          const scene = api.getSceneElements(),
            state = api.getAppState();
          for (const [x, y] of [0.1, 0.3, 0.5, 0.7, 0.9].flatMap((x) =>
            [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((y) => [x, y]),
          )) {
            // Native contextmenu events use integer coordinates; hit-test that same point.
            const point = {
              x: Math.round(r.x + r.width * x),
              y: Math.round(r.y + r.height * y),
            };
            const sx = (point.x - r.x) / state.zoom.value - state.scrollX,
              sy = (point.y - r.y) / state.zoom.value - state.scrollY;
            if (
              doc.elementFromPoint(point.x, point.y) === canvas &&
              !scene.some(
                (el) =>
                  sx >= el.x - 5 &&
                  sx <= el.x + el.width + 5 &&
                  sy >= el.y - 5 &&
                  sy <= el.y + el.height + 5,
              )
            ) {
              menuPoint = point;
              break;
            }
          }
          check(menuPoint, "No empty canvas point for the canvas context menu");
          // Send one native click sequence without a CLI round trip between
          // press/release, which can turn a click into a long right-button hold.
          const rightClick=await env.input("Input.dispatchMouseEvent",["mousePressed", "mouseReleased"].map(type=>({
              type,
              ...menuPoint,
              button: "right",
              buttons: type === "mousePressed" ? 2 : 0,
              clickCount: 1,
            })));
          let selectAll;
          await c.waitFor(() => {
            c.caseTrace = {
              menuPoint,
              rightClick,
              contextMenu: api.getAppState().contextMenu,
              menuHTML: doc
                .querySelector(".context-menu")
                ?.outerHTML.slice(0, 3000),
              events,
            };
            selectAll = doc.querySelector(
              '.context-menu button[data-testid="selectAll"], .context-menu [data-testid="selectAll"] button',
            );
            return selectAll;
          }, "trusted context-menu selection action");
          await click(selectAll);
          await c.waitFor(
            () =>
              api
                .getSceneElements()
                .every((el) => api.getAppState().selectedElementIds[el.id]),
            "context select-all scene state",
          );
          const ids = api.getSceneElements().map((e) => e.id);
          await key("Delete", "Delete", 46);
          await c.waitFor(
            () => api.getSceneElements().length === 0,
            "delete shortcut",
          );
          await key("z", "KeyZ", 90, modifier);
          await c.waitFor(
            () =>
              JSON.stringify(api.getSceneElements().map((e) => e.id)) ===
              JSON.stringify(ids),
            "trusted undo restores exact scene IDs",
          );
          await key("Escape", "Escape", 27);
          check(
            events.some((e) => e.type === "pointerdown" && e.trusted),
            "Authoring pointer was not trusted",
          );
          view = await env.saveReopen(view);
        }
        return {
          assertions: row.assertions.filter(assertion => checkColorShortcut ||
            !assertion.startsWith("desktop ")),
          actual: env.geometry(),
          input:
            "trusted CDP mouse/touch/keyboard; context menu uses mouse compatibility input in mobile emulation",
          events,
          toolsPanelLayouts,
          toolsPanelChecks,
          imagePanelLayouts,
        };
      } finally {
        for (const {id, prior} of flowchartHotkeys) {
          if (prior === undefined) app.hotkeyManager.removeHotkeys(id);
          else app.hotkeyManager.setHotkeys(id, prior);
        }
        for (const type of ["keydown", "pointerdown", "contextmenu"])
          doc.removeEventListener(type, listener, true);
        if (doc.querySelector(".prompt input.prompt-input, .context-menu"))
          await key("Escape", "Escape", 27);
      }
    });
}
