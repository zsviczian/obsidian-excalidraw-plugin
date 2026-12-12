/** Native Visual Resources gestures, curation, and blank-drawing framework workflow. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInAppTask } from "./inAppTask.mjs";
import { behaviorInputDriver } from "./behaviorMatrix.mjs";

export const visualResourceCaseIds = [
  "native:visual-resources:palette-and-insertion",
  "native:visual-resources:panel-controls",
  "native:visual-resources:stencils",
  "native:visual-resources:svg-strokes-and-curation",
  "native:visual-resources:document-targets-and-preview-budget",
  "native:visual-resources:popout-drop",
  "native:visual-resources:framework-picker",
  "native:visual-resources:reload",
];

export async function runVisualResourcesScenario({ cli, drawingPath, reportDir }) {
  const library = JSON.parse(readFileSync(new URL("../../../visual-frameworks/Ideation%20%26%20Brainstorming.excalidrawlib", import.meta.url), "utf8"));
  const catalog = JSON.parse(readFileSync(new URL("../../../visual-frameworks/directory-info.json", import.meta.url), "utf8"));
  library.libraryItems = library.libraryItems.slice(0, 1);
  const input = behaviorInputDriver(cli);
  const result = await runInAppTask({ cli, execute: exercise, args: [drawingPath, library, catalog], timeoutMs: 150000, cleanupMs: 60000,
    onRequest: request => {
      if (request.method !== "resource-settings-screenshot") return input(request);
      cli("dev:screenshot", "path=" + join(reportDir, "visual-resource-settings.png"));
      return { captured: true };
    },
    onProgress: phase => { if (phase) process.stdout.write("Visual Resources: " + phase + "\n"); } });
  assert.deepEqual(result.tests.map(test => test.testId), visualResourceCaseIds);
  return { id: "visual-resources-3074", status: "passed", ...result };
}

async function exercise(c, drawingPath, library, catalog) {
  const id = "obsidian-excalidraw-plugin";
  let plugin = app.plugins.plugins[id];
  const workspace = app.workspace, vault = app.vault;
  c.observations = {};
  const root = drawingPath.replace(/\.(excalidraw\.md|excalidraw|md)$/, "") + "_visual_resources";
  const check = (value, detail) => { if (!value) throw Error(detail); };
  const runCase = (testId, action) => {
    c.phase = testId;
    return c.case(testId, ["P08"], action);
  };
  check(root.startsWith("__excalidraw_cli_smoke_") && !vault.getAbstractFileByPath(root), "Unowned visual resources fixture root");
  const retireFixtureDrawings = async () => {
    for (const fixtureLeaf of workspace.getLeavesOfType("excalidraw")) {
      const path = fixtureLeaf.view.file?.path;
      if (path !== drawingPath && !path?.startsWith(root + "/")) continue;
      await fixtureLeaf.setViewState({ type: "empty", state: {} });
      fixtureLeaf.detach();
    }
  };
  const saved = {};
  for (const key of ["folder", "visualResources", "frameworkFolder", "frameworksOnBlank", "frameworkCatalog", "frameworkCatalogCheckedAt", "sidepanelOpenInPopout", "showNewVersionNotification", "templateFilePath", "libraryFolderPath", "libraryStorageMode", "libraryMigrationStatus"]) {
    saved[key] = plugin.settings[key];
  }
  c.defer(async () => {
    if (!app.plugins.plugins[id]) await app.plugins.enablePlugin(id);
    await c.waitForCleanup(() => app.plugins.plugins[id]?.isReady, "plugin ready for settings restoration");
    plugin = app.plugins.plugins[id];
    plugin.visualResourcePanel.tab?.close();
    for (const leaf of workspace.getLeavesOfType("excalidraw-sidepanel")) leaf.detach();
    await retireFixtureDrawings();
    Object.assign(plugin.settings, saved);
    plugin.stencilLibraryManager.invalidate();
    await plugin.saveSettings();
    const folder = vault.getFolderByPath(root);
    if (folder) await vault.delete(folder, true);
  });
  await vault.createFolder(root);
  const frameworkFolder = root + "/Frameworks";
  await vault.createFolder(frameworkFolder);
  const svg = await vault.create(root + "/icon - Resource probe.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32"><rect width="64" height="32" fill="#22aa66"/></svg>');
  await vault.create(frameworkFolder + "/Probe.excalidrawlib", JSON.stringify(library));
  Object.assign(plugin.settings, { folder: root, frameworkFolder, templateFilePath: "",
    frameworksOnBlank: true, sidepanelOpenInPopout: false,
    showNewVersionNotification: false, visualResources: { filters: ["icon", "lucide", "image", "drawing", "framework"] } });
  await plugin.saveSettings();
  const drawingData = await vault.read(vault.getFileByPath(drawingPath));
  const ownedDrawing = await plugin.createAndOpenDrawing("Visual Resource probe.excalidraw.md", "new-tab", root, drawingData);
  let leaf;
  await c.waitFor(() => (leaf = workspace.getLeavesOfType("excalidraw").find(leaf => leaf.view.file?.path === ownedDrawing))?.view.excalidrawAPI?.id,
    "owned drawing initialized");
  const view = leaf?.view, api = view?.excalidrawAPI;
  check(api, "Native probe drawing is not ready");
  workspace.setActiveLeaf(leaf, { focus: true });
  let panel;
  const search = query => {
    const input = panel.querySelector("input[type=search]");
    input.value = query;
    input.dispatchEvent(new (input.ownerDocument.defaultView.Event)("input", { bubbles: true }));
  };
  const card = () => [...panel.querySelectorAll(".excalidraw-resource-body")]
    .find(button => button.getAttribute("aria-label") === "Resource probe");
  const count = () => api.getSceneElements().length;
  const locator = { provider: "vault", path: svg.path };
  const frameworkCommands = ["thinking-frameworks-new-drawing", "thinking-frameworks-library"].map(name => id + ":" + name);
  const frameworkSettings = () => plugin.settingsTab.getGeneralDrawingFolderSpecs()
    .map(spec => spec.control?.key).filter(key => key === "frameworkFolder" || key === "frameworksOnBlank");
  let persistedThumbnail;
  let persistedFrame;
  await runCase("native:visual-resources:palette-and-insertion", async () => {
    const indexedResources = await plugin.visualResources.list();
    check(!plugin.frameworksEnabled && !indexedResources.some(resource => resource.locator.provider === "framework") &&
      !frameworkSettings().length && frameworkCommands.every(command => !app.commands.commands[command]),
      "Frameworks appeared in settings, discovery or the command palette by default");
    check((await plugin.prepareInteractiveDrawing()).kind === "ready" && !view.ownerDocument.querySelector(".excalidraw-framework-picker"),
      "Creating a drawing with the feature hidden should skip the picker");
    const indexed = indexedResources.find(resource => resource.source === svg.path);
    check(indexed?.kind === "icon", "Vault icon is absent from discovery results");
    const initial = count();
    check(app.commands.executeCommandById(id + ":visual-resources"), "Browser command was unavailable");
    await c.waitFor(() => (panel = workspace.getLeavesOfType("excalidraw-sidepanel")[0]?.view.containerEl.querySelector(".excalidraw-resource-browser")), "browser mounted");
    search("Resource probe");
    await c.waitFor(() => {
      c.observations.browser = { status: panel.querySelector(".excalidraw-resource-status")?.textContent,
        search: panel.querySelector("input[type=search]")?.value, rendered: !!card() };
      return card();
    }, "configured vault icon searchable");
    const win = panel.ownerDocument.defaultView;
    const doc = panel.ownerDocument;
    const contentsId = win.require("@electron/remote").getCurrentWebContents().id;
    const nativeMouse = params => c.requestHost("behavior-input", { contentsId, method: "Input.dispatchMouseEvent", params });
    const away = { type: "mouseMoved", x: win.innerWidth - 5, y: win.innerHeight - 5, buttons: 0 };
    const modifier = win.navigator.platform.startsWith("Mac") ? 4 : 2;
    const activePopover = () => [...doc.querySelectorAll(".hover-popover")].find(el => el.getClientRects().length);
    const events = [];
    const ref = workspace.on("hover-link", event => {
      if (event.source === "excalidraw-visual-resources") events.push(event.linktext);
    });
    const hover = async (find, modifiers) => {
      await nativeMouse(away);
      let position, scrolled;
      await c.waitFor(() => {
        const target = find();
        if (!target) return false;
        if (target !== scrolled) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
          scrolled = target;
        }
        const rect = target.getBoundingClientRect();
        position = { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 3) };
        const hit = doc.elementFromPoint(position.x, position.y);
        c.observations.hoverHit = { position, target: target.getAttribute("aria-label"), hit: hit?.className };
        return target.contains(hit);
      }, "uncovered resource card for native Page Preview");
      await nativeMouse({ type: "mouseMoved", ...position, buttons: 0, modifiers });
    };
    try {
      await hover(card, 0);
      await new Promise(resolve => win.setTimeout(resolve, 650));
      check(!activePopover(), "Resource Page Preview appeared without the default modifier");
      await hover(card, modifier);
      await c.waitFor(() => activePopover()?.querySelector("img")?.naturalWidth, "native hover preview renders the vault SVG");
      check(events.at(-1) === svg.path, "The vault icon hover targeted the wrong file");
      await nativeMouse(away);
      await c.waitFor(() => !activePopover(), "the vault icon preview closes after the pointer leaves");
      const drawing = indexedResources.find(resource => resource.source === view.file.path);
      const namedCard = title => [...panel.querySelectorAll(".excalidraw-resource-body")]
        .find(element => element.getAttribute("aria-label") === title);
      search(drawing.title);
      await hover(() => namedCard(drawing.title), modifier);
      await c.waitFor(() => activePopover(), "native hover preview opens for an Excalidraw file");
      check(events.at(-1) === view.file.path, "Drawing hover targeted the wrong file");
      await nativeMouse(away);
      await c.waitFor(() => !activePopover(), "the drawing preview closes after the pointer leaves");
      const lucide = indexedResources.find(resource => resource.locator.provider === "lucide");
      search(lucide.title);
      const countBeforeHover = events.length;
      await hover(() => namedCard(lucide.title), modifier);
      await new Promise(resolve => win.setTimeout(resolve, 650));
      check(events.length === countBeforeHover && !activePopover(), "Lucide should not open a file preview");
    } finally {
      workspace.offref(ref);
      await nativeMouse(away);
    }
    search("Resource probe");
    await c.waitFor(card, "icon available after Page Preview");
    card().dispatchEvent(new win.MouseEvent("click", { bubbles: true, detail: 1 }));
    card().dispatchEvent(new win.MouseEvent("click", { bubbles: true, detail: 2 }));
    card().dispatchEvent(new win.MouseEvent("dblclick", { bubbles: true, detail: 2 }));
    await c.waitFor(() => workspace.getLeavesOfType("image").some(leaf => leaf.view.file?.path === svg.path), "double click opens source");
    await new Promise(resolve => win.setTimeout(resolve, 525));
    check(count() === initial, "Double click inserted before opening");
    const opened = workspace.getLeavesOfType("image").find(leaf => leaf.view.file?.path === svg.path);
    opened.detach();
    workspace.setActiveLeaf(leaf, { focus: true });
    await plugin.visualResourcePanel.open(view);
    search("Resource probe");
    await c.waitFor(() => card()?.getAttribute("aria-disabled") === null, "drawing ready after source open");
    card().dispatchEvent(new win.MouseEvent("click", { bubbles: true, detail: 1 }));
    await plugin.visualResourcePanel.open(null);
    await new Promise(resolve => win.setTimeout(resolve, 525));
    check(count() === initial, "A delayed click published after the target changed");
    await plugin.visualResourcePanel.open(view, "Icon Library");
    check(workspace.getLeavesOfType("excalidraw-sidepanel").length === 1, "Icon preset duplicated the sidepanel");
    check(plugin.settings.visualResources.filters.includes("lucide"), "Icon preset replaced general filters");
    const filterButton = panel.querySelector('button[aria-label="' + plugin.getLabel("VR_FILTER") + '"]');
    filterButton.click();
    const presetTypes = () => [...panel.querySelectorAll(".excalidraw-resource-filter-popover input")];
    check(!presetTypes().some(input => input.dataset.filter === "framework"), "Frameworks appeared in the filter by default");
    plugin.ea.plugin.enableFrameworks(true);
    check(frameworkSettings().length === 2 && frameworkCommands.every(command => app.commands.commands[command]),
      "The console switch did not restore framework settings and commands");
    filterButton.click();
    check(presetTypes().some(input => input.dataset.filter === "lucide") &&
      presetTypes().some(input => input.dataset.filter === "framework") &&
      presetTypes().filter(input => !input.dataset.filter.includes(":") && input.checked).map(input => input.dataset.filter).join(",") === "icon",
      "The Icon Library command did not open the full category list with only Vault icons checked");
    panel.querySelector('[data-filter="done"]').click();
    search("Resource probe");
    await c.waitFor(() => card()?.getAttribute("aria-disabled") !== "true" && card()?.textContent.includes("Resource probe"), "icon preset is ready for insertion");
    card().click();
    await c.waitFor(() => count() === initial + 1, "single click inserted one linked image");
    const image = api.getSceneElements().find(element => element.type === "image");
    check(image && image.width === 180, "Vault icon did not keep the existing width");
    return { assertions: ["vault icon discovered and rendered", "native modifier hover previews vault SVG and drawing, and skips Lucide", "double-click opens without inserting",
      "changing target cancels pending insertion", "one panel serves both presets", "linked icon keeps its configured width",
      "frameworks stay hidden until enabled through ea.plugin"],
      linkedImage: image.id, samePanel: true, doubleClickInsertions: 0 };
  });
  await runCase("native:visual-resources:panel-controls", async () => {
    const doc = panel.ownerDocument, win = doc.defaultView;
    const preferences = structuredClone(plugin.settings.visualResources);
    const controller = plugin.visualResourcePanel;
    const showMenu = controller.show;
    controller.show = function(menu, ...args) { return showMenu.call(this, menu.setUseNativeMenu(false), ...args); };
    c.defer(() => { controller.show = showMenu; });
    const findTrigger = root => [...root.querySelectorAll(".ToolIcon")]
      .find(action => action.getAttribute("aria-label") === plugin.getLabel("VR_TITLE"));
    const trigger = findTrigger(view.containerEl);
    check(trigger, "Canvas toolbar is missing the Visual Resources action");
    const adjacent = trigger.previousElementSibling;
    check(win.getComputedStyle(trigger).backgroundColor === win.getComputedStyle(adjacent).backgroundColor,
      "The shapes button paints different button chrome from Insert Any File");
    check(trigger.getBoundingClientRect().height === adjacent.getBoundingClientRect().height,
      "The shapes button uses different toolbar sizing");
    const query = panel.querySelector("input[type=search]");
    const tab = controller.tab;
    const mobileToolbar = view.containerEl.querySelector(".excalidraw").createDiv("App-toolbar-content");
    const reactDOM = view.packages.reactDOM;
    const mobileRoot = reactDOM.createRoot(mobileToolbar);
    try {
      reactDOM.flushSync(() => mobileRoot.render(view.renderTopRightUI(true, api.getAppState())));
      const mobileTrigger = findTrigger(mobileToolbar);
      check(mobileTrigger, "Mobile toolbar is missing Visual Resources");
      const background = win.getComputedStyle(mobileTrigger).backgroundColor;
      const neighborBackground = win.getComputedStyle(mobileTrigger.previousElementSibling).backgroundColor;
      c.observations.mobileToolbar = { background, neighborBackground };
      check(background === neighborBackground && background !== "rgba(0, 0, 0, 0)",
        `Mobile Visual Resources background differs from Insert Any File: ${background} vs ${neighborBackground}`);
      mobileTrigger.click();
      await c.waitFor(() => controller.tab === tab && doc.activeElement === query, "mobile action shows Visual Resources");
    } finally {
      mobileRoot.unmount();
      mobileToolbar.remove();
    }
    trigger.focus();
    check(doc.activeElement === trigger && !trigger.hasAttribute("aria-pressed"),
      "Visual Resources is not a keyboard-focusable action");
    trigger.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await c.waitFor(() => doc.activeElement === query, "keyboard action focuses Visual Resources");
    trigger.click();
    await c.waitFor(() => controller.tab === tab && doc.activeElement === query,
      "repeated canvas activation keeps Visual Resources open");
    const toolbarButton = key => [...panel.querySelectorAll(".excalidraw-resource-search-tools button")]
      .find(button => button.getAttribute("aria-label") === plugin.getLabel(key));
    const filter = toolbarButton("VR_FILTER");
    const toolbarLabels = [...panel.querySelectorAll(".excalidraw-resource-search-tools button[aria-label]")].map(button => button.getAttribute("aria-label"));
    check(toolbarLabels.join("|") === ["VR_FILTER", "VR_COLLECTIONS", "VR_SELECT", "VR_LAYOUT", "VR_SETTINGS", "VR_POPOUT"]
      .map(key => plugin.getLabel(key)).join("|"), "Toolbar actions are out of order or still include the help button");
    const originalWidth = panel.style.width;
    try {
      panel.style.width = "720px";
      check(filter.getBoundingClientRect().top < query.getBoundingClientRect().bottom, "The wide toolbar wraps below search");
      panel.style.width = "285px";
      check(filter.getBoundingClientRect().top >= query.getBoundingClientRect().bottom, "The narrow toolbar does not wrap below search");
    } finally { panel.style.width = originalWidth; }
    const menuAction = async key => {
      let item;
      await c.waitFor(() => (item = [...doc.querySelectorAll(".menu-item-title")]
        .find(el => el.textContent === plugin.getLabel(key))), "rendered menu action " + key);
      item.closest(".menu-item").click();
    };
    const filterOption = key => panel.querySelector('.excalidraw-resource-filter-popover [data-filter="' + key + '"]');
    const groups = JSON.stringify(plugin.settings.visualResources.groups);
    filter.click();
    await c.waitFor(() => filterOption("none"), "filter popover opens");
    filterOption("none").click();
    check(!plugin.settings.visualResources.filters.length && JSON.stringify(plugin.settings.visualResources.groups) === groups,
      "Select none changed discovery groups or left resource types enabled");
    check(!panel.querySelector(".excalidraw-resource-card"), "Select none left visible results");
    check(filter.getAttribute("aria-expanded") === "true" && !filterOption("has-named-frames") &&
      !panel.querySelector(".excalidraw-resource-filter-section"), "Disabling resource types closed the popover or left fine filters visible");
    filterOption("all").click();
    check(plugin.settings.visualResources.filters.includes("image") && !filterOption("other") && JSON.stringify(plugin.settings.visualResources.groups) === groups,
      "Select all changed discovery groups or skipped a resource type");
    check(filter.getAttribute("aria-expanded") === "true" && filterOption("has-named-frames").parentElement.textContent.includes("2.29.4"),
      "The drawing facet was missing its requirement, or the popover closed after editing");
    filterOption("done").click();
    search("");
    const scroll = panel.querySelector(".excalidraw-resource-main");
    const pageButton = key => scroll.querySelector(`button[aria-label="${plugin.getLabel(key)}"]`);
    const firstResult = () => scroll.querySelector(".excalidraw-resource-body")?.getAttribute("aria-label");
    const firstPage = firstResult();
    const nextPage = pageButton("LUCIDE_NEXT");
    check(nextPage && !nextPage.disabled && scroll.scrollHeight > scroll.clientHeight, "The resource pagination fixture does not span multiple pages");
    // Reproduce a status bar that spans the width of the docked gallery.
    const maxHeight = scroll.style.maxHeight;
    scroll.style.maxHeight = "240px";
    const pane = scroll.getBoundingClientRect();
    const banner = doc.body.createDiv({ cls: "status-bar", text: "Status bar" });
    Object.assign(banner.style, { position: "fixed", top: `${pane.bottom - 40}px`, bottom: "auto", right: "auto",
      left: `${pane.left}px`, width: `${pane.width}px`, height: "40px", display: "block", pointerEvents: "auto", zIndex: "99" });
    const unobstructed = button => {
      const bounds = button.getBoundingClientRect();
      return bounds.bottom <= banner.getBoundingClientRect().top + 0.5 &&
        button.contains(doc.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
    };
    const toBottom = () => { scroll.scrollTop = scroll.scrollHeight; };
    const lastCard = () => [...scroll.querySelectorAll(".excalidraw-resource-card")].at(-1);
    try {
      toBottom();
      check(nextPage.getBoundingClientRect().top >= lastCard().getBoundingClientRect().bottom && unobstructed(nextPage),
        "Next page is not reachable below the results and above the status bar");
      nextPage.click();
      check(firstResult() && firstResult() !== firstPage, "Next page did not replace the first page");
      toBottom();
      const previousPage = pageButton("LUCIDE_PREVIOUS");
      check(unobstructed(previousPage), "Previous page is covered by the status bar");
      previousPage.click();
      check(firstResult() === firstPage, "Previous page did not restore the first page");

      search("chevron");
      check(!nextPage.getClientRects().length && lastCard() && scroll.scrollHeight > scroll.clientHeight,
        "The no-pagination fixture must have a scrollable single page");
      toBottom();
      const lastMenu = lastCard().querySelector(`button[aria-label="${plugin.getLabel("VR_ACTIONS")}"]`);
      check(lastMenu && unobstructed(lastMenu), "The last card menu is covered when the pager is hidden");
      lastMenu.click();
      await c.waitFor(() => [...doc.querySelectorAll(".menu-item-title")].some(el => el.textContent === plugin.getLabel("VR_RESOURCE_INFO")),
        "last resource menu opens with the status bar present");
      controller.menu?.hide();
    } finally { banner.remove(); scroll.style.maxHeight = maxHeight; }
    search("Resource probe");
    toolbarButton("VR_SETTINGS").click();
    let settings;
    await c.waitFor(() => (settings = doc.querySelector(".excalidraw-resource-settings-modal")), "settings opens the compact editor");
    const grids = settings.querySelector(".excalidraw-resource-settings-card .excalidraw-resource-settings-grid");
    const ruleName = () => settings.querySelector(".excalidraw-resource-settings-card-header input");
    check(settings.querySelectorAll(".excalidraw-resource-settings-card").length === 1 &&
      win.getComputedStyle(grids).gridTemplateColumns.split(" ").length === 2 &&
      settings.querySelectorAll('input[type="color"]').length === 2,
      "Settings did not show one paged rule, a two-column card, and color swatches");
    const firstRule = ruleName().value;
    settings.querySelector(".excalidraw-resource-settings-pager button:last-child").click();
    check(ruleName().value !== firstRule, "Rule navigation did not change the editable card");
    settings.querySelector(".excalidraw-resource-settings-pager button:first-child").click();
    await c.requestHost("resource-settings-screenshot", {});
    const closeSettings = settings.querySelector(".modal-close-button, .modal-header-button");
    if (closeSettings) closeSettings.click();
    else await c.requestHost("behavior-input", {
      contentsId: win.require("@electron/remote").getCurrentWebContents().id,
      method: "Input.dispatchKeyEvent",
      params: [{ type: "keyDown", key: "Escape", code: "Escape" }, { type: "keyUp", key: "Escape", code: "Escape" }],
    });
    await c.waitFor(() => !settings.isConnected, "settings dismissal completes");
    search("Resource probe");
    await c.waitFor(card, "resource visible after Select all");
    const before = count();
    toolbarButton("VR_SELECT").click();
    const checkbox = [...panel.querySelectorAll("input.excalidraw-resource-checkbox")]
      .find(input => input.getAttribute("aria-label") === "Resource probe");
    const selectionBar = panel.querySelector(".excalidraw-resource-selection");
    const selectedActions = selectionBar.querySelector("button");
    check(checkbox && !checkbox.checked && selectedActions.disabled, "Selection mode omitted checkboxes or initial state");
    checkbox.focus();
    checkbox.click();
    check(checkbox.isConnected && checkbox.checked && doc.activeElement === checkbox && !selectedActions.disabled,
      "Toggling a checkbox removed focus or failed to enable bulk actions");
    check(selectionBar.textContent.includes(plugin.getLabel("VR_SELECTION_COUNT").replace("{COUNT}", "1")),
      "Selection count did not update");
    selectedActions.click();
    await menuAction("VR_FAVORITES");
    await c.waitFor(() => plugin.visualResources.collections.state(locator).favorite, "bulk favorite applied without an existing playlist");
    await plugin.visualResources.collections.curate([locator], { favorite: false });
    await c.waitFor(() => !plugin.visualResources.collections.state(locator).favorite, "test favorite cleared");
    checkbox.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    check(!panel.querySelector(".excalidraw-resource-checkbox") && card() && count() === before,
      "Exiting selection mode changed the scene or left selection controls");

    await vault.create(root + "/icon - Resource probe second.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>');
    const actions = () => card().closest(".excalidraw-resource-card").querySelector(".excalidraw-resource-actions button:last-child");
    const isBusy = view.isPersistenceBusy;
    let busy = true;
    view.isPersistenceBusy = () => busy || isBusy.call(view);
    try {
      actions().click();
      await menuAction("VR_INSERT_SVG");
      check(count() === before, "Insertion published before its target finished saving");
      busy = false;
      await c.waitFor(() => count() === before + 1, "insertion requested during save publishes without canvas refocus");
      api.history.undo();
      await c.waitFor(() => count() === before, "one undo removes the single insertion");
    } finally { view.isPersistenceBusy = isBusy; }
    toolbarButton("VR_SELECT").click();
    const bulkFixtures = new Set(["Resource probe", "Resource probe second"]);
    const bulkInputs = () => [...panel.querySelectorAll(".excalidraw-resource-checkbox")]
      .filter(input => bulkFixtures.has(input.getAttribute("aria-label")));
    await c.waitFor(() => bulkInputs().length === bulkFixtures.size, "both bulk insert resources are listed");
    for (const input of bulkInputs()) input.click();
    selectedActions.click();
    await menuAction("VR_INSERT_SELECTED");
    await c.waitFor(() => count() === before + 2, "bulk insertion publishes both SVGs");
    api.history.undo();
    await c.waitFor(() => count() === before, "a single undo removes the bulk insertion");
    toolbarButton("VR_EXIT_SELECTION").click();

    const ea = plugin.ea.getAPI(view);
    try {
      const frameId = ea.addFrame(480, 310, 230, 160, "Divider test frame");
      ea.addElementsToFrame(frameId, [ea.addRect(500, 340, 55, 43)]);
      ea.addFrame(760, 310, 180, 160, "Second frame");
      ea.addFrame(980, 310, 180, 160, "Third frame");
      check(await ea.addElementsToView(false, true, true), "Could not save the owned frame fixture");
    } finally { ea.destroy(); }
    search("Divider test frame");
    let framesButton;
    await c.waitFor(() => (framesButton = [...panel.querySelectorAll(".excalidraw-resource-actions button")]
      .find(button => button.getAttribute("aria-label") === plugin.getLabel("VR_BROWSE_FRAMES") + " (3)" &&
        !button.classList.contains("excalidraw-display-none"))), "named-frame count in search results");
    framesButton.click();
    const divider = panel.querySelector(".excalidraw-resource-divider");
    const galleryPane = panel.querySelector(".excalidraw-resource-main");
    const framePane = panel.querySelector(".excalidraw-resource-frames");
    await c.waitFor(() => framePane.querySelector(".excalidraw-resource-body")?.textContent.includes("Divider test frame"),
      "frame selector with a visible split divider");
    check(framePane.querySelectorAll(".excalidraw-resource-body").length === 3, "The master query hid other frames from the selected drawing");
    const selectedCard = framesButton.closest(".excalidraw-resource-card");
    check(selectedCard.classList.contains("is-frame-source") && win.getComputedStyle(selectedCard).outlineWidth === "2px" &&
      framesButton.getAttribute("aria-pressed") === "true", "The drawing with an open frame pane did not get an accent outline");
    framesButton.click();
    check(!selectedCard.classList.contains("is-frame-source"), "The drawing kept its accent outline after closing its frames");
    framesButton.click();
    await c.waitFor(() => framePane.querySelectorAll(".excalidraw-resource-body").length === 3, "highlighted drawing reopens its frames");
    let x, y;
    await c.waitFor(() => {
      const start = divider.getBoundingClientRect();
      x = Math.round(start.left + start.width / 2);
      y = Math.round(start.top + start.height / 2);
      const hit = doc.elementFromPoint(x, y);
      c.observations.frameDivider = { x, y, hit: hit?.className, bounds: start.toJSON(),
        gallery: galleryPane.getBoundingClientRect().height, frames: framePane.getBoundingClientRect().height,
        ratio: win.devicePixelRatio, scale: win.visualViewport?.scale, events: [] };
      return hit === divider;
    }, "frame divider is unobstructed");
    const beforeHeight = galleryPane.getBoundingClientRect().height;
    const contentsId = win.require("@electron/remote").getCurrentWebContents().id;
    const record = event => c.observations.frameDivider.events.push({ type: event.type, x: event.clientX, y: event.clientY,
      target: event.target.className?.baseVal ?? event.target.className, trusted: event.isTrusted });
    for (const type of ["pointerdown", "pointermove", "pointerup"]) doc.addEventListener(type, record, true);
    try {
      await c.requestHost("behavior-input", { contentsId, method: "Input.dispatchMouseEvent", params: [
        { type: "mouseMoved", x, y, button: "none", buttons: 0 },
        { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 },
        { type: "mouseMoved", x, y: y - 45, button: "left", buttons: 1 },
        { type: "mouseReleased", x, y: y - 45, button: "left", buttons: 0, clickCount: 1 },
      ] });
      c.observations.frameDivider.after = { height: galleryPane.getBoundingClientRect().height, split: divider.getAttribute("aria-valuenow") };
    } finally {
      for (const type of ["pointerdown", "pointermove", "pointerup"]) doc.removeEventListener(type, record, true);
    }
    await c.waitFor(() => galleryPane.getBoundingClientRect().height < beforeHeight - 12, "pointer drag grows the frame pane");
    const afterPointer = Number(divider.getAttribute("aria-valuenow"));
    divider.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    check(Number(divider.getAttribute("aria-valuenow")) > afterPointer, "Divider keyboard input did not resize the panes");
    check(query.value === "Divider test frame" && framePane.querySelector(".excalidraw-resource-body"),
      "Resizing dropped search or frame context");
    search("second.svg");
    check(!framesButton.isConnected && galleryPane.querySelector('[aria-label="Resource probe second"]'),
      "A search for the unrelated SVG did not replace the selected drawing in the gallery");
    check(divider.classList.contains("excalidraw-display-none") && !framePane.querySelector(".excalidraw-resource-body"),
      "Leaving the selected drawing outside the search results left its frames visible");
    controller.show = showMenu;
    plugin.settings.visualResources = preferences;
    await plugin.saveSettings();
    return { assertions: ["canvas button uses neighboring toolbar styling", "toolbar shares the search row at wide widths and wraps when narrow",
      "bulk filter actions change resource types and preserve their fine filters",
      "bulk favorite works without a playlist, and selection preserves the scene",
      "bottom paging and the last card menu remain reachable above the status bar with or without a pager",
      "settings uses a paged compact editor and both background swatches",
      "context insertion remains available while the drawing saves, and bulk insertion has one undo",
      "frame pane shows the entire selection and follows the parent search results"] };
  });
  await runCase("native:visual-resources:stencils", async () => {
    const doc = panel.ownerDocument, win = doc.defaultView;
    const preferences = plugin.settings.visualResources;
    const libraryFolderPath = root + "/Stencils";
    Object.assign(plugin.settings, { libraryFolderPath, libraryStorageMode: "vault", libraryMigrationStatus: "not-required",
      visualResources: { ...preferences, filters: ["stencil"], list: false } });
    plugin.stencilLibraryManager.invalidate();
    await vault.createFolder(libraryFolderPath);
    const source = library.libraryItems[0].elements;
    const rectangle = source.find(element => element.type === "rectangle");
    const original = { id: "stencil-probe-generated-id", created: 1, status: "unpublished", elements: [
      { ...rectangle, id: "stencil-top", x: 0, y: 0, width: 90, height: 40, backgroundColor: "#ff2222", fillStyle: "solid" },
      { ...rectangle, id: "stencil-bottom", x: 0, y: 700, width: 90, height: 40, backgroundColor: "#22ff22", fillStyle: "solid" },
      { ...source.find(element => element.type === "text"), id: "stencil-text", x: 0, y: 340, width: 90, height: 24,
        fontSize: 20, text: "BRAIN", originalText: "BRAIN", rawText: "", autoResize: true },
    ] };
    const sibling = { ...original, id: "sibling", name: "stencil-probe-zz sibling", elements: [original.elements[0]] };
    const file = await vault.create(libraryFolderPath + "/Probe.excalidrawlib", JSON.stringify({
      ...library, source: "native-test", libraryItems: [original, sibling],
    }));
    await plugin.visualResourcePanel.open(view);
    search(original.id);
    const cardFor = title => [...panel.querySelectorAll(".excalidraw-resource-card")]
      .find(el => el.querySelector('[aria-label="' + title + '"]'));
    let tile, img;
    await c.waitFor(() => (img = (tile = cardFor(original.id))?.querySelector(".excalidraw-resource-preview img"))?.naturalHeight,
      "tall unnamed stencil thumbnail loads");
    const preview = img.parentElement.getBoundingClientRect(), image = img.getBoundingClientRect();
    const fits = image.top >= preview.top - 1 && image.bottom <= preview.bottom + 1 &&
      image.left >= preview.left - 1 && image.right <= preview.right + 1;
    const grip = tile.querySelector("[draggable=true]");
    await view.changeTextMode("parsed", false);
    await c.waitFor(() => plugin.visualResources.writable(view), "drawing prepared for the stencil drop");
    const before = new Set(api.getSceneElements().map(element => element.id));
    const transfer = new win.DataTransfer();
    grip.dispatchEvent(new win.DragEvent("dragstart", { dataTransfer: transfer, bubbles: true }));
    const state = api.getAppState();
    const event = new win.DragEvent("drop", { dataTransfer: transfer, clientX: state.offsetLeft + 120,
      clientY: state.offsetTop + 140, cancelable: true });
    check(view.dropManager.onDrop(event) === false && event.defaultPrevented, "Stencil drag did not reach the native scene drop path");
    let inserted;
    await c.waitFor(() => (inserted = api.getSceneElements().filter(element => !before.has(element.id))).length === 3, "stencil inserted");
    const text = inserted.find(element => element.type === "text");
    c.observations.stencil = { previewHeight: preview.height, imageHeight: image.height, text: text?.text, width: text?.width };
    check(fits && text?.text === "BRAIN" && text.width > 40,
      "Stencil preview or text regression: " + JSON.stringify(c.observations.stencil));
    check(view.excalidrawData.getRawText(text.id) === "BRAIN", "Inserted text lost its editable source");
    await c.waitFor(() => plugin.visualResources.writable(view), "stencil insertion saved");
    api.history.undo();
    await c.waitFor(() => api.getSceneElements().length === before.size, "one undo removes the stencil");
    const stencilLocator = { provider: "stencil", path: file.path, id: original.id };
    const diskItem = async () => JSON.parse(await vault.read(file)).libraryItems[0];
    check((await diskItem()).elements[2].rawText === "", "Dropping mutated the source stencil");
    await plugin.visualResources.collections.curate([stencilLocator], { favorite: true });
    await c.waitFor(() => cardFor(original.id)?.querySelector('button.is-active[aria-label="' + plugin.getLabel("VR_COLLECTIONS") + '"]'),
      "stencil in Favorites shows active collection membership");
    const nameInput = () => panel.querySelector(".excalidraw-resource-name-input");
    const key = (element, value) => element.dispatchEvent(new win.KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true }));
    cardFor(original.id).querySelector(".excalidraw-resource-rename").click();
    check(doc.activeElement === nameInput() && nameInput().selectionEnd === original.id.length,
      "Clicking a stencil name did not select the generated ID for editing");
    nameInput().value = "Canceled name";
    key(nameInput(), "Escape");
    check(!nameInput() && !((await diskItem()).name), "Cancel saved a stencil name or closed the panel");
    search("stencil-probe");
    const thumbnail = title => cardFor(title)?.querySelector(".excalidraw-resource-preview img");
    await c.waitFor(() => thumbnail(original.id)?.complete && thumbnail(sibling.name)?.complete, "both previews load");
    const originalCard = cardFor(original.id), originalPreview = thumbnail(original.id);
    const siblingCard = cardFor(sibling.name), siblingPreview = thumbnail(sibling.name);
    const resources = plugin.visualResources;
    const previewResource = resources.preview;
    const previewRequests = [];
    resources.preview = function(resource, dark) {
      if (resource.locator.provider === "stencil") previewRequests.push(resource.locator.id);
      return previewResource.call(this, resource, dark);
    };
    c.defer(() => { resources.preview = previewResource; });
    cardFor(original.id).querySelector(".excalidraw-resource-rename").click();
    nameInput().value = "Tall stencil";
    key(nameInput(), "Enter");
    await c.waitFor(() => cardFor("Tall stencil"), "rename stays in the original search results");
    check(cardFor("Tall stencil") === originalCard && originalCard.nextElementSibling === siblingCard &&
      doc.activeElement === originalCard.querySelector(".excalidraw-resource-rename"), "Rename changed tile position or keyboard focus");
    plugin.visualResourcePanel.reload();
    await c.waitFor(() => !panel.querySelector(".excalidraw-resource-status[aria-live]").textContent, "background refresh finishes");
    check(thumbnail("Tall stencil") === originalPreview && thumbnail(sibling.name) === siblingPreview,
      "Rename or background refresh recreated the loaded previews");
    search("");
    check(siblingCard.nextElementSibling === originalCard && thumbnail(sibling.name) === siblingPreview,
      "Changing the query should apply normal sort and reuse unmoved preview data");
    check(!previewRequests.length, "Rename, refresh, or sorting requested previews for unchanged stencils: " + previewRequests.join(", "));
    await vault.process(file, raw => {
      const data = JSON.parse(raw);
      data.libraryItems[1].elements[0].backgroundColor = "#3388ff";
      return JSON.stringify(data);
    });
    await c.waitFor(() => thumbnail(sibling.name) && thumbnail(sibling.name) !== siblingPreview, "edited stencil preview refreshes");
    check(thumbnail("Tall stencil") === originalPreview && previewRequests.every(id => id === sibling.id),
      "Editing one stencil requested unrelated stencil previews");
    resources.preview = previewResource;
    search("Tall stencil");
    await c.waitFor(() => cardFor("Tall stencil"), "inline name appears in search");
    check((await diskItem()).name === "Tall stencil", "Inline rename did not reach the owning library");

    const controller = plugin.visualResourcePanel;
    const showMenu = controller.show;
    controller.show = function(menu, ...args) { return showMenu.call(this, menu.setUseNativeMenu(false), ...args); };
    try {
      cardFor("Tall stencil").querySelector(".excalidraw-resource-actions button:last-child").click();
      let menuItem;
      await c.waitFor(() => (menuItem = [...doc.querySelectorAll(".menu-item-title")]
        .find(el => el.textContent === plugin.getLabel("VR_RENAME"))), "stencil action menu has Rename");
      menuItem.closest(".menu-item").click();
      let editor;
      await c.waitFor(() => (editor = doc.querySelector('.modal input[aria-label="' + plugin.getLabel("VR_NAME") + '"]')),
        "menu rename opens the name editor");
      check(editor.value === "Tall stencil", "Menu rename lost the current stencil name");
      editor.value = "Renamed stencil";
      editor.dispatchEvent(new win.Event("input", { bubbles: true }));
      key(editor, "Enter");
      search("Renamed stencil");
      await c.waitFor(() => cardFor("Renamed stencil"), "menu name appears in search");
    } finally { controller.show = showMenu; }
    const renamed = await diskItem();
    check(renamed.name === "Renamed stencil" && renamed.id === original.id &&
      JSON.stringify(renamed.elements) === JSON.stringify(original.elements), "Renaming changed stencil identity or contents");
    check(plugin.visualResources.collections.state(stencilLocator).favorite && count() === before.size,
      "Renaming lost the favorite or inserted another stencil");
    const alternate = { ...sibling, id: "separate-library", name: "Separate stencil" };
    const otherLibrary = await vault.create(libraryFolderPath + "/Other collection.excalidrawlib",
      JSON.stringify({ ...library, libraryItems: [alternate] }));
    search("");
    await c.waitFor(() => cardFor(alternate.name), "both stencil libraries load");
    const collection = panel.querySelector('.excalidraw-resource-search-tools button[aria-label="' + plugin.getLabel("VR_COLLECTIONS") + '"]');
    const browse = async title => {
      collection.click();
      let option;
      await c.waitFor(() => (option = [...doc.querySelectorAll(".menu-item-title")].find(item => item.textContent === title)),
        "stencil collection lists " + title);
      option.closest(".menu-item").click();
    };
    await browse("Other collection");
    await c.waitFor(() => cardFor(alternate.name) && !cardFor(renamed.name), "selected library limits stencil results");
    await browse(plugin.getLabel("VR_ALL"));
    await c.waitFor(() => cardFor(alternate.name) && cardFor(renamed.name), "All resources brings back both libraries");
    controller.show = function(menu, ...args) { return showMenu.call(this, menu.setUseNativeMenu(false), ...args); };
    try {
      const deleteDialog = async (trigger, labels) => {
        trigger.click();
        let action;
        await c.waitFor(() => (action = [...doc.querySelectorAll(".menu-item-title")].find(el => el.textContent === plugin.getLabel("VR_DELETE"))),
          "Delete is available in the resource action menu");
        action.closest(".menu-item").click();
        let dialog;
        await c.waitFor(() => (dialog = [...doc.querySelectorAll(".modal")].find(el =>
          el.textContent.includes(plugin.getLabel("VR_DELETE_RESOURCES_CONFIRM")))), "Delete asks for confirmation");
        check(JSON.stringify([...dialog.querySelectorAll("li")].map(item => item.textContent)) === JSON.stringify(labels),
          "Confirmation lists different resources from the action's targets");
        return dialog;
      };
      const clickDialogButton = (dialog, label) => [...dialog.querySelectorAll("button")]
        .find(button => button.textContent === plugin.getLabel(label)).click();
      const readLibrary = async owner => (JSON.parse(await vault.read(owner))).libraryItems;
      const single = () => cardFor(alternate.name).querySelector(".excalidraw-resource-actions button:last-child");
      const singleLabels = [alternate.name + " · " + otherLibrary.path];
      const cancelled = await deleteDialog(single(), singleLabels);
      clickDialogButton(cancelled, "PROMPT_BUTTON_CANCEL");
      check((await readLibrary(otherLibrary)).some(item => item.id === alternate.id), "Cancel removed a stencil");
      clickDialogButton(await deleteDialog(single(), singleLabels), "VR_DELETE");
      await c.waitFor(() => !cardFor(alternate.name), "individual Delete removes the stencil card");
      check(vault.getFileByPath(otherLibrary.path) === otherLibrary && !(await readLibrary(otherLibrary)).length,
        "Deleting the last stencil removed its library file or left the stencil in it");

      const picture = await vault.create(root + "/Delete probe picture.svg", await vault.read(svg));
      const drawing = await vault.create(root + "/Delete probe drawing.excalidraw.md", await vault.read(view.file));
      plugin.settings.visualResources.filters = ["stencil", "image", "drawing"];
      const selectionButton = panel.querySelector(`button[aria-label="${plugin.getLabel("VR_SELECT")}"]`);
      selectionButton.click();
      for (const name of [renamed.name, picture.basename, drawing.basename]) {
        search(name);
        let checkbox;
        await c.waitFor(() => (checkbox = cardFor(name)?.querySelector(".excalidraw-resource-checkbox")), "select a mixed resource for deletion");
        checkbox.click();
      }
      const selectedActions = panel.querySelector(".excalidraw-resource-selection button");
      const labels = [renamed.name + " · " + file.path, picture.path, drawing.path];
      clickDialogButton(await deleteDialog(selectedActions, labels), "PROMPT_BUTTON_CANCEL");
      check(!selectedActions.disabled && vault.getFileByPath(picture.path) === picture && vault.getFileByPath(drawing.path) === drawing &&
        (await readLibrary(file)).some(item => item.id === renamed.id), "Cancelling bulk Delete changed the selection or removed a source");
      clickDialogButton(await deleteDialog(selectedActions, labels), "VR_DELETE");
      await c.waitFor(() => !vault.getFileByPath(picture.path) && !vault.getFileByPath(drawing.path) && selectedActions.disabled,
        "confirmed bulk Delete trashes both files and clears the deleted selection");
      check((await readLibrary(file)).map(item => item.id).join() === sibling.id && vault.getFileByPath(svg.path) === svg,
        "Bulk Delete failed to preserve the other stencil and file");
      check(!plugin.visualResources.collections.state(stencilLocator).favorite, "The deleted stencil still has a visible favorite");
      selectionButton.click();
    } finally { controller.show = showMenu; }
    plugin.settings.visualResources = preferences;
    return { assertions: ["tall stencil thumbnail fits entirely", "drag inserts visible and editable text when rawText is empty",
      "one undo removes the stencil", "inline rename accepts Enter and cancels with Escape",
      "action menu rename preserves identity, elements and curation",
      "rename preserves search context, tile position and keyboard focus",
      "refresh and sort reuse loaded previews, while edits refresh only their own stencil",
      "named library collections filter stencils and All resources restores them",
      "single and mixed bulk Delete show the exact targets and support cancellation",
      "confirmed deletion removes stencil entries and vault files while preserving other resources and empty libraries"] };
  });
  await runCase("native:visual-resources:svg-strokes-and-curation", async () => {
    const resources = plugin.visualResources;
    const resource = (await resources.list()).find(item => item.source === svg.path);
    const before = count();
    await c.waitFor(() => resources.writable(view), "drawing is writable after linked insert");
    await resources.insertSvgStrokes(resource, view, () => true, true);
    await c.waitFor(() => count() > before, "editable SVG strokes published");
    check(api.getSceneElements().filter(element => element.type === "image").length === 1, "Editable import added an image element");
    await c.waitFor(() => app.metadataCache.getFileCache(view.file)?.frontmatter?.["excalidraw-svg-sources"]?.length === 1, "SVG source property cached");
    const doc = panel.ownerDocument, win = doc.defaultView, controller = plugin.visualResourcePanel;
    const previous = Object.getOwnPropertyDescriptor(win, "kplexApi");
    const showMenu = controller.show;
    Object.defineProperty(win, "kplexApi", { configurable: true, value: { version: 1, v1: {
      version: 1,
      capabilities: () => ({ ok: true, value: { operations: ["ontology"] } }),
      ontology: () => ({ ok: true, value: { fields: [
        { name: "Illustration parent", configured: true, roles: ["parent"] },
        { name: "Derived artwork", configured: true, roles: ["child"] },
      ] } }),
    } } });
    controller.show = function(menu, ...args) { return showMenu.call(this, menu.setUseNativeMenu(false), ...args); };
    try {
      await controller.open(view);
      search("Resource probe");
      await c.waitFor(() => card() && resources.writable(view), "SVG stroke options have an editable drawing");
      card().closest(".excalidraw-resource-card").querySelector(".excalidraw-resource-actions button:last-child").click();
      let strokes;
      await c.waitFor(() => (strokes = [...doc.querySelectorAll(".menu-item-title")]
        .find(el => el.textContent === plugin.getLabel("VR_INSERT_STROKES"))), "stroke insertion offers a property chooser");
      strokes.closest(".menu-item").click();
      let modal;
      await c.waitFor(() => (modal = [...doc.querySelectorAll(".modal")].find(el => el.querySelector(".modal-title")?.textContent ===
        plugin.getLabel("VR_INSERT_STROKES"))), "SVG stroke dialog opens");
      const setting = key => [...modal.querySelectorAll(".setting-item-name")]
        .find(el => el.textContent === plugin.getLabel(key))?.closest(".setting-item");
      setting("VR_SVG_RETAIN_LINK").querySelector(".checkbox-container").click();
      const direction = setting("VR_KPLEX_DIRECTION").querySelector("select");
      const fields = setting("VR_KPLEX_FIELD").querySelector("select");
      check([...fields.options].some(option => option.value === "Illustration parent") &&
        ![...fields.options].some(option => option.value === "Derived artwork"), "K-Plex fields did not follow the selected relationship direction");
      direction.value = "child";
      direction.dispatchEvent(new win.Event("change", { bubbles: true }));
      fields.value = "Derived artwork";
      fields.dispatchEvent(new win.Event("change", { bubbles: true }));
      check(setting("VR_SVG_PROPERTY").querySelector("input").value === "Derived artwork", "Chosen K-Plex property did not reach the editable field");
      modal.querySelector("button.mod-cta").click();
      await c.waitFor(() => app.metadataCache.getFileCache(view.file)?.frontmatter?.["Derived artwork"]?.length === 1,
        "stroke insertion writes the chosen K-Plex property");
    } finally {
      if (previous) Object.defineProperty(win, "kplexApi", previous);
      else Reflect.deleteProperty(win, "kplexApi");
      controller.show = showMenu;
    }
    await resources.collections.savePlaylist("Native playlist", "native-list");
    await resources.collections.curate([locator], { favorite: true, playlist: "native-list", member: true });
    await resources.collections.refresh();
    check(resources.collections.state(locator).favorite && resources.collections.state(locator).memberships.includes("native-list"), "Favorite and playlist membership did not persist");
    await resources.collections.curate([locator], { playlist: "native-list", member: false });
    check(resources.collections.state(locator).favorite && !resources.collections.state(locator).memberships.includes("native-list"), "Removing membership changed the independent favorite");
    return { assertions: ["SVG conversion publishes editable elements", "source link appears in the default and selected ontology properties",
      "playlist membership and favorite are independent"], sourceLinks: 1, nativeElements: count() - before };
  });
  await runCase("native:visual-resources:document-targets-and-preview-budget", async () => {
    const doc = panel.ownerDocument;
    const original = await vault.read(view.file);
    const large = await vault.create(root + "/Large frame preview probe.excalidraw.md", original + "\n" + " ".repeat(1024 * 1024 + 128));
    const medium = await vault.create(root + "/Medium linked preview probe.excalidraw.md", original + "\n" + " ".repeat(128 * 1024));
    const solidRaster = async color => {
      const canvas = doc.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
      return await blob.arrayBuffer();
    };
    const inside = await vault.createBinary(root + "/Preview inside.jpg", await solidRaster("#23c46e"));
    const outside = await vault.createBinary(root + "/Preview outside.jpg", await solidRaster("#b20a92"));
    const sourceImage = api.getSceneElements().find(el => el.type === "image");
    const sourceFrame = api.getSceneElements().find(el => el.type === "frame");
    check(sourceImage && sourceFrame, "Preview fixture is missing its native image and frame");
    const makeImage = (id, fileId, x) => ({ ...sourceImage, id, fileId, x, y: 0,
      frameId: null, angle: 0, width: 400, height: 300, crop: null, scale: [1, 1], index: null, groupIds: [], opacity: 100 });
    const previewFrame = { ...sourceFrame, id: "preview-frame", name: "Thumbnail", x: 0, y: 0, width: 400, height: 300 };
    const fence = String.fromCharCode(96).repeat(3);
    const savedDrawing = (elements, frontmatter = "", embedded = "") => {
      const json = JSON.stringify({ type: "excalidraw", version: 2, elements, appState: {}, files: {} });
      const compressed = plugin.ea.compressToBase64(json);
      return "---\nexcalidraw-plugin: parsed\n" + frontmatter + "---\n\n# Excalidraw Data\n\n" +
        embedded + "\n## Drawing\n" + fence + "compressed-json\n" + compressed + "\n" + fence + "\n";
    };
    const linked = await vault.create(root + "/Preview linked frame.excalidraw.md", savedDrawing([
      previewFrame, makeImage("preview-inside", "inside", 0), makeImage("preview-outside", "outside", 700),
    ], "excalidraw-thumbnail: Thumbnail\nexcalidraw-anchors: [Thumbnail]\n", "## Embedded Files\ninside: [[" + inside.path + "]]\n\noutside: [[" + outside.path + "]]\n"));
    const rectangle = library.libraryItems[0].elements.find(el => el.type === "rectangle");
    const tile = (id, x, width, color) => ({ ...rectangle, id, x, y: 0, width, height: 300, angle: 0,
      opacity: 100, frameId: null, index: null, groupIds: [], backgroundColor: color, strokeColor: color, fillStyle: "solid", roughness: 0 });
    const themeProbe = await vault.create(root + "/Preview theme probe.excalidraw.md", savedDrawing([
      { ...previewFrame, name: "Theme frame", frameRole: "marker" },
      tile("theme-tile", 0, 400, "#000000"),
    ]));
    const neutral = await vault.create(themeProbe.path.replace(/\.md$/, ".svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="black"/></svg>');
    const child = await vault.create(root + "/Preview linked drawing child.excalidraw.md", savedDrawing([
      { ...previewFrame, name: "card", frameRole: "marker" },
      tile("blue-tile", 0, 400, "#1266dc"),
      tile("pink-tile", 400, 410, "#db278f"),
    ]));
    const nested = await vault.create(root + "/Preview linked drawing parent.excalidraw.md", savedDrawing([
      { ...previewFrame, name: "Linked drawing frame", frameRole: "marker" },
      makeImage("nested-image", "nested", 0),
    ], "excalidraw-anchors: [Linked drawing frame]\n", "## Embedded Files\nnested: [[" + child.path + "#^frame=card|100%]]\n"));
    const line = library.libraryItems[0].elements.find(el => el.type === "line");
    const detailed = await vault.create(root + "/Preview detailed vectors.excalidraw.md", savedDrawing(
      Array.from({ length: 1734 }, (_, i) => ({ ...line, id: "preview-line-" + i, index: null, groupIds: [],
        x: (i % 40) * 32, y: Math.floor(i / 40) * 18, width: 29, height: 6,
        points: Array.from({ length: 30 }, (_, point) => [point, point % 2 * 6]), boundElements: null, angle: 0 }))));
    await c.waitFor(() => app.metadataCache.getFileCache(linked)?.frontmatter?.["excalidraw-thumbnail"] === "Thumbnail",
      "saved thumbnail frame is indexed");
    await c.waitFor(() => plugin.isExcalidrawFile(child) && plugin.isExcalidrawFile(nested), "nested drawing thumbnail fixtures are indexed");
    await c.waitFor(() => app.metadataCache.getFileCache(large)?.frontmatter?.["excalidraw-anchors"]?.includes("Divider test frame"),
      "large drawing has indexed frame metadata");
    const note = await vault.create(root + "/Destination note.md", "Test note\n");
    const canvas = await vault.create(root + "/Destination canvas.canvas", '{"nodes":[],"edges":[]}');
    const documentLeaf = workspace.getLeaf("tab");
    c.defer(() => documentLeaf.detach());
    await documentLeaf.setViewState({ type: "markdown", state: { file: note.path, mode: "source" }, active: true });
    await c.waitFor(() => documentLeaf.view.file === note && documentLeaf.view.getMode() === "source", "note editor is writable");
    workspace.setActiveLeaf(documentLeaf, { focus: true });
    check(app.commands.executeCommandById(id + ":visual-resources"), "Visual Resources command unavailable from Markdown");
    await c.waitFor(() => plugin.visualResourcePanel.target === documentLeaf.view, "Markdown is the insertion target");
    const filter = panel.querySelector('button[aria-label="' + plugin.getLabel("VR_FILTER") + '"]');
    filter.click();
    check(!panel.querySelector('[data-filter="lucide"], [data-filter="stencil"], [data-filter="framework"]'),
      "Markdown offered a resource that requires creating a new file or editable strokes");
    const restoreFilters = [...plugin.settings.visualResources.filters];
    panel.querySelector('[data-filter="none"]').click();
    panel.querySelector('[data-filter="image"]').click();
    panel.querySelector('[data-filter="done"]').click();
    search("Preview inside");
    await c.waitFor(() => panel.querySelector('.excalidraw-resource-body[aria-label="Preview inside"]'), "Images shows an ordinary vault JPEG");
    search("Resource probe");
    check(!card(), "An image classified as a Vault icon bypassed the selected resource type");
    const lucide = (await plugin.visualResources.list()).find(item => item.locator.provider === "lucide");
    const filesBeforeLucide = vault.getFiles().length;
    await plugin.visualResources.insertInto(lucide, documentLeaf.view, () => true);
    check(!plugin.visualResources.canInsertInto(lucide, documentLeaf.view) && vault.getFiles().length === filesBeforeLucide,
      "Lucide insertion into Markdown created an attachment");
    plugin.settings.visualResources.filters = restoreFilters;
    search("Resource probe");
    await c.waitFor(() => card()?.getAttribute("aria-disabled") === null, "SVG can be embedded in Markdown");
    card().click();
    await c.waitFor(() => documentLeaf.view.editor.getValue().includes("![[") &&
      documentLeaf.view.editor.getValue().includes("Resource probe"), "note has a linked SVG embed");
    const editor = documentLeaf.view.editor;
    editor.setValue("Above\nBelow");
    const cm = editor.cm;
    await c.waitFor(() => cm?.coordsAtPos(6), "Markdown editor has drop coordinates");
    const coords = cm.coordsAtPos(6);
    const win = cm.dom.ownerDocument.defaultView;
    const transfer = new win.DataTransfer();
    card().dispatchEvent(new win.DragEvent("dragstart", { dataTransfer: transfer, bubbles: true }));
    const dragEvent = type => new win.DragEvent(type, { dataTransfer: transfer, clientX: coords.left + 1,
      clientY: (coords.top + coords.bottom) / 2, bubbles: true, cancelable: true });
    const over = dragEvent("dragover"), drop = dragEvent("drop");
    cm.contentDOM.dispatchEvent(over);
    cm.contentDOM.dispatchEvent(drop);
    check(over.defaultPrevented && drop.defaultPrevented && editor.getValue().startsWith("Above\n![[") &&
      editor.getValue().endsWith("Below"), "Markdown drop did not insert the embed at the pointed-to position");
    const iconPreview = () => card()?.querySelector(".excalidraw-resource-preview");
    const darkBody = doc.body.hasClass("theme-dark"), lightBody = doc.body.hasClass("theme-light");
    const scriptSettings = plugin.settings.scriptEngineSettings;
    const resourceSettings = plugin.settings.visualResources;
    try {
      plugin.settings.scriptEngineSettings = { ...scriptSettings,
        "Icon Library": { ...scriptSettings["Icon Library"], darkBgColor: "#ffffffa0" } };
      doc.body.toggleClass("theme-dark", true);
      doc.body.toggleClass("theme-light", false);
      workspace.trigger("css-change");
      await c.waitFor(() => {
        const preview = iconPreview(), image = preview?.querySelector("img");
        const color = preview && /^rgba\(0, 0, 0, ([\d.]+)\)$/.exec(win.getComputedStyle(preview).backgroundColor);
        return image && win.getComputedStyle(image).filter.includes("invert") && color && Number(color[1]) >= 0.49;
      }, "dark thumbnails ignore the bright color from the Icon Library script");
      plugin.settings.visualResources = { ...resourceSettings, darkBackground: "#263547", darkBackgroundCustomized: true };
      workspace.trigger("css-change");
      await c.waitFor(() => iconPreview() && win.getComputedStyle(iconPreview()).backgroundColor === "rgb(38, 53, 71)",
        "an explicit dark thumbnail color set in Visual Resource Manager still applies");
    } finally {
      plugin.settings.scriptEngineSettings = scriptSettings;
      plugin.settings.visualResources = resourceSettings;
      doc.body.toggleClass("theme-dark", darkBody);
      doc.body.toggleClass("theme-light", lightBody);
      workspace.trigger("css-change");
    }
    const controller = plugin.visualResourcePanel;
    const show = controller.show;
    controller.show = function(menu, ...args) { return show.call(this, menu.setUseNativeMenu(false), ...args); };
    try {
      card().closest(".excalidraw-resource-card").querySelector(".excalidraw-resource-actions button:last-child").click();
      await c.waitFor(() => [...doc.querySelectorAll(".menu-item-title")].some(el => el.textContent === plugin.getLabel("VR_SVG_OPTIONS")),
        "stroke source defaults are available from Markdown");
      check(![...doc.querySelectorAll(".menu-item-title")].some(el => el.textContent === plugin.getLabel("VR_INSERT_STROKES")),
        "Markdown menu offered to insert editable strokes");
      controller.menu.hide();
    } finally { controller.show = show; }

    const read = vault.read;
    const cachedRead = vault.cachedRead;
    let largeReads = 0;
    vault.read = function(file) {
      if (file === large) largeReads++;
      return read.call(this, file);
    };
    vault.cachedRead = function(file) {
      if (file === large) largeReads++;
      return cachedRead.call(this, file);
    };
    try {
      search("Large frame preview probe");
      let browse;
      await c.waitFor(() => (browse = [...panel.querySelectorAll(".excalidraw-resource-main .excalidraw-resource-actions button")]
        .find(button => button.getAttribute("aria-label") === plugin.getLabel("VR_BROWSE_FRAMES") + " (3)")),
        "large drawing uses its indexed frame count");
      browse.click();
      await c.waitFor(() => panel.querySelector(".excalidraw-resource-frames .excalidraw-resource-body")?.textContent.includes("Divider test frame"),
        "large drawing lists frames from its metadata");
      const resources = plugin.visualResources;
      const descriptor = (await resources.list()).find(item => item.source === large.path);
      const mediumResource = (await resources.list()).find(item => item.source === medium.path);
      check((await resources.preview(mediumResource, false))?.startsWith("data:image/png"), "A medium drawing with linked assets did not produce a tiny raster preview");
      const previews = await resources.list();
      const linkedResource = previews.find(item => item.source === linked.path);
      const detailedResource = previews.find(item => item.source === detailed.path);
      const nestedResource = previews.find(item => item.source === nested.path);
      const readBinary = vault.readBinary, rasterReads = [];
      vault.readBinary = function(file) {
        if (file === inside || file === outside) rasterReads.push(file.path);
        return readBinary.call(this, file);
      };
      try {
        const url = await resources.preview(linkedResource, false);
        check(url?.startsWith("data:image/png"), "Cold linked thumbnail frame did not produce a PNG");
        const image = doc.createElement("img");
        image.src = url;
        await image.decode();
        check(image.naturalWidth === 256 && image.naturalHeight === 192, "Thumbnail did not preserve the chosen frame's bounds");
        const sample = doc.createElement("canvas");
        sample.width = sample.height = 1;
        const ctx = sample.getContext("2d");
        const brightness = async src => {
          const bitmap = doc.createElement("img");
          bitmap.src = src;
          await bitmap.decode();
          ctx.clearRect(0, 0, 1, 1);
          ctx.drawImage(bitmap, -Math.floor(bitmap.naturalWidth / 2), -Math.floor(bitmap.naturalHeight / 2));
          const [red, green, blue, alpha] = ctx.getImageData(0, 0, 1, 1).data;
          check(alpha === 255, "Theme probe did not paint the center pixel");
          return (red + green + blue) / 3;
        };
        const drawing = previews.find(item => item.source === themeProbe.path);
        check(await resources.preview(drawing, false) === vault.getResourcePath(neutral), "The light theme no longer reuses a matching export");
        const dark = await resources.preview(drawing, true);
        check(dark?.startsWith("data:image/png") && await brightness(dark) > 160,
          "A drawing used its unthemed sidecar in dark mode");
        const [themeFrame] = await resources.frames(drawing);
        check(await brightness(await resources.preview(themeFrame, false)) < 30 &&
          await brightness(await resources.preview(themeFrame, true)) > 160, "Frame thumbnails did not render in the requested theme");
        const stencil = { locator: { provider: "stencil", id: "theme-probe-stencil" }, kind: "stencil",
          previewElements: [tile("stencil-tile", 0, 400, "#000000")] };
        check(await brightness(await resources.preview(stencil, false)) < 30 &&
          await brightness(await resources.preview(stencil, true)) > 160, "Library thumbnails did not render in the requested theme");
        ctx.clearRect(0, 0, 1, 1);
        ctx.drawImage(image, -128, -96);
        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
        check(g > 165 && r < 75 && b < 145 && a === 255, "Linked JPEG pixels were replaced by a placeholder: " + [r, g, b, a]);
        check(await resources.preview(linkedResource, false) === url && rasterReads.join("|") === inside.path,
          "A warm request reloaded the raster or the renderer read assets outside the thumbnail frame");
        const oldKey = resources.previewKey(linkedResource, false);
        await vault.modifyBinary(inside, await solidRaster("#257ceb"));
        await c.waitFor(() => resources.previewKey(linkedResource, false) !== oldKey,
          "a linked image change invalidates the thumbnail key");
        const changed = await resources.preview(linkedResource, false);
        check(changed !== url && changed?.startsWith("data:image/png") && rasterReads.length === 2,
          "A stale thumbnail survived a linked image change");
        persistedThumbnail = { drawing: linked, attachment: inside, url: changed };
        const [namedFrame] = await resources.frames(nestedResource);
        check(namedFrame?.title === "Linked drawing frame", "The nested-drawing fixture has no named frame");
        const indexedFrame = { ...namedFrame.locator, frame: namedFrame.title };
        await resources.collections.curate([indexedFrame, namedFrame.locator], { favorite: true });
        try {
          const curated = await resources.curatedFrames();
          check(curated.some(item => item.locator.path === nested.path && item.locator.frame === indexedFrame.frame) &&
            curated.some(item => item.locator.path === nested.path && item.locator.frame === namedFrame.locator.frame),
            "Curated frame lookup lost a saved named reference or an exact frame ID");
        } finally { await resources.collections.curate([indexedFrame, namedFrame.locator], { favorite: false }); }
        const frameKey = JSON.stringify([nested.path, namedFrame.locator.frame, false]);
        const frameStamp = resources.previewKey(namedFrame, false);
        const oldPng = await (await win.fetch(url)).blob();
        await resources.thumbnailCache.put(frameKey, "png-v1" + frameStamp, oldPng);
        const frameUrl = await resources.preview(namedFrame, false);
        check(frameUrl?.startsWith("data:image/png") && frameUrl !== url, "The named frame did not render a fresh PNG");
        image.src = frameUrl;
        await image.decode();
        check(image.naturalWidth === 256 && image.naturalHeight === 192, "The named frame PNG exceeded its size or lost its aspect ratio");
        ctx.clearRect(0, 0, 1, 1);
        ctx.drawImage(image, -128, -96);
        const [nr, ng, nb, na] = ctx.getImageData(0, 0, 1, 1).data;
        check(nr < 40 && ng > 70 && nb > 190 && na === 255, "Named frame did not show the linked drawing's chosen frame: " + [nr, ng, nb, na]);
        check((await resources.thumbnailCache.get(frameKey, "png-v2" + frameStamp))?.type === "image/png",
          "The named frame PNG was not stored in the same thumbnail cache");
        persistedFrame = { drawing: nested, child, resource: namedFrame, url: frameUrl };
        check((await resources.preview(detailedResource, false))?.startsWith("data:image/png"),
          "The detailed cold drawing with 1,734 elements and 52,020 stroke points did not produce a PNG");
        const [whole, thumbnailFrame] = await resources.frames(linkedResource);
        check(whole?.title === plugin.getLabel("FRAME_WHOLE") && whole.locator.frame === "" && thumbnailFrame?.title === "Thumbnail",
          "A drawing with a custom thumbnail must offer Whole scene before its named frames");
        const wholeUrl = await resources.preview(whole, false);
        check(wholeUrl?.startsWith("data:image/png") && wholeUrl !== changed, "The whole-scene preview reused the thumbnail crop");
        image.src = wholeUrl;
        await image.decode();
        check(image.naturalWidth / image.naturalHeight > 3, "The whole-scene PNG omitted content outside the thumbnail frame");
      } finally { vault.readBinary = readBinary; }
      check(await resources.preview(descriptor, false) === null, "Cold large drawing was rendered");
      const frame = (await resources.frames(descriptor))[0];
      check(await resources.preview(frame, false) === null && largeReads === 0,
        "Listing a large drawing or frame read its full scene");
      const placeholder = [...panel.querySelectorAll(".excalidraw-resource-main .excalidraw-resource-card")]
        .find(el => el.textContent.includes("Large frame preview probe")).querySelector(".excalidraw-resource-preview svg");
      const registered = plugin.drawingCreationUI.ribbon.querySelector("svg");
      check(placeholder && placeholder.innerHTML === registered.innerHTML, "An uncached drawing did not use the ribbon icon");
      panel.querySelector(".excalidraw-resource-frames .excalidraw-resource-body").click();
      await c.waitFor(() => documentLeaf.view.editor.getValue().includes("#^frame="), "named frame embedded in Markdown");

      await documentLeaf.openFile(canvas);
      workspace.setActiveLeaf(documentLeaf, { focus: true });
      await c.waitFor(() => documentLeaf.view.getViewType() === "canvas" && plugin.visualResourcePanel.target === documentLeaf.view,
        "native Canvas is the insertion target");
      const frameCard = () => panel.querySelector(".excalidraw-resource-frames .excalidraw-resource-body");
      await c.waitFor(() => frameCard()?.getAttribute("aria-disabled") === null, "named frame can be added to Canvas");
      frameCard().click();
      await c.waitFor(async () => JSON.parse(await read.call(vault, canvas)).nodes.some(node =>
        node.type === "file" && node.file === large.path && node.subpath?.startsWith("#^frame=")), "Canvas saved a native frame file node");
    } finally { vault.read = read; vault.cachedRead = cachedRead; }
    await documentLeaf.setViewState({ type: "empty", state: {} });
    documentLeaf.detach();
    workspace.setActiveLeaf(leaf, { focus: true });
    await plugin.visualResourcePanel.open(view);
    check(doc === panel.ownerDocument, "document insertion changed the panel's owning document");
    search(linked.basename);
    let linkedBrowse;
    await c.waitFor(() => (linkedBrowse = panel.querySelector(`.excalidraw-resource-main button[aria-label="${plugin.getLabel("VR_BROWSE_FRAMES")} (1)"]`)),
      "thumbnail drawing offers its named frame without counting Whole scene as a frame");
    linkedBrowse.click();
    const wholeCard = () => panel.querySelector(`.excalidraw-resource-frames .excalidraw-resource-body[aria-label="${plugin.getLabel("FRAME_WHOLE")}"]`);
    await c.waitFor(wholeCard, "Whole scene appears in Visual Resource Manager");
    wholeCard().click();
    await c.waitFor(() => view.getViewElements().some(element => {
      if (element.type !== "image") return false;
      const source = view.excalidrawData.getFile(element.fileId);
      return source?.file === linked && source.linkParts.original.endsWith("#^frame=") && element.width / element.height > 3;
    }), "Whole scene card inserts the uncropped drawing");
    return { assertions: ["Markdown receives linked SVG and named-frame embeds, including drop at the pointer",
      "Canvas saves a native file node with its frame subpath",
      "low-resolution drawing and frame PNGs retain linked JPEGs and linked drawing frames, and skip out-of-frame assets",
      "Whole scene previews and inserts content outside the configured thumbnail without changing the named-frame count",
      "detailed vector scenes produce a PNG and over-budget cold files use the ribbon icon without reading the scene"] };
  });
  await runCase("native:visual-resources:popout-drop", async () => {
    const receivingFile = await plugin.createDrawing("Resource drop receiver.excalidraw.md", root, drawingData);
    const receivingLeaf = workspace.openPopoutLeaf();
    c.defer(() => {
      if (workspace.getLeafById(receivingLeaf.id) === receivingLeaf) receivingLeaf.detach();
    });
    await c.waitFor(() => receivingLeaf.view.containerEl.ownerDocument !== view.ownerDocument, "receiving leaf migrated to its popout");
    await receivingLeaf.setViewState({ type: "excalidraw", state: { file: receivingFile.path }, active: true });
    await c.waitFor(() => {
      const receiver = receivingLeaf.view;
      c.observations.receiver = { sameDocument: receiver.ownerDocument === view.ownerDocument,
        loaded: !!receiver.isLoaded, hasEditor: !!receiver.excalidrawAPI,
        fileMatches: receiver.file === receivingFile };
      return receiver.file === receivingFile && receiver.ownerDocument !== view.ownerDocument && plugin.visualResources.writable(receiver);
    }, "writable receiving popout");
    const receiver = receivingLeaf.view;
    await plugin.visualResourcePanel.open(view, "Icon Library");
    search("Resource probe");
    await c.waitFor(card, "draggable icon card in the main window sidebar");
    const receiveApi = receiver.excalidrawAPI;
    receiveApi.updateScene({ appState: { zoom: { value: 1.35 }, scrollX: 33, scrollY: -24 },
      captureUpdate: "NEVER", forceFlushSync: true });
    const state = receiveApi.getAppState();
    const clientX = state.offsetLeft + 115, clientY = state.offsetTop + 125;
    const expectedX = (clientX - state.offsetLeft) / state.zoom.value - state.scrollX;
    const expectedY = (clientY - state.offsetTop) / state.zoom.value - state.scrollY;
    const before = new Set(receiveApi.getSceneElements().map(element => element.id));
    const sourceCount = count();
    const sourceWindow = panel.ownerDocument.defaultView;
    const transfer = new sourceWindow.DataTransfer();
    card().dispatchEvent(new sourceWindow.DragEvent("dragstart", { dataTransfer: transfer, bubbles: true }));
    const event = new receiver.ownerWindow.DragEvent("drop", { dataTransfer: transfer, clientX, clientY, cancelable: true });
    check(receiver.dropManager.onDrop(event) === false && event.defaultPrevented, "The receiving drop manager did not consume the resource");
    let inserted;
    await c.waitFor(() => (inserted = receiveApi.getSceneElements().find(element => !before.has(element.id))), "resource inserted into receiving popout");
    check(inserted.type === "image" && receiver.excalidrawData.getFile(inserted.fileId)?.file?.path === svg.path,
      "Dropped SVG lost its source link");
    check(Math.abs(inserted.x + inserted.width / 2 - expectedX) < 1 && Math.abs(inserted.y + inserted.height / 2 - expectedY) < 1,
      "Resource drop lost the receiving view's zoom or pan");
    check(count() === sourceCount && receiveApi.getSceneElements().length === before.size + 1,
      "Drop inserted in the wrong drawing or added more than one element");
    receiveApi.history.undo();
    await c.waitFor(() => receiveApi.getSceneElements().length === before.size, "one undo removes the dropped resource");
    await receiver.leaf.setViewState({ type: "empty", state: {} });
    receiver.leaf.detach();
    return { assertions: ["resource drop reaches the receiving popout", "linked image uses receiving scene coordinates",
      "source scene is unchanged", "one undo removes the insertion"] };
  });
  await runCase("native:visual-resources:framework-picker", async () => {
    workspace.setActiveLeaf(leaf, { focus: true });
    const doc = view.ownerDocument;
    const firstUseFolder = root + "/First run frameworks";
    Object.assign(plugin.settings, { frameworkFolder: firstUseFolder, frameworkCatalog: catalog, frameworkCatalogCheckedAt: Date.now() });
    const firstDrawing = plugin.prepareInteractiveDrawing();
    let browse;
    const findButton = (parent, key) => [...parent.querySelectorAll("button")]
      .find(button => button.textContent === plugin.getLabel(key));
    await c.waitFor(() => {
      const current = doc.querySelector(".excalidraw-framework-picker");
      return current && (browse = findButton(current, "VR_BROWSE_FRAMEWORK_LIBRARIES"))?.getClientRects().length;
    }, "first-use download offer in the framework picker");
    check(browse.closest(".setting-item"), "The first-use action does not use a native Obsidian setting row");
    browse.click();
    let store;
    const dismissCatalog = async () => {
      const close = store.closest(".modal").querySelector(".modal-close-button, .modal-header-button");
      if (close) close.click();
      else await c.requestHost("behavior-input", {
        contentsId: doc.defaultView.require("@electron/remote").getCurrentWebContents().id,
        method: "Input.dispatchKeyEvent",
        params: [{ type: "keyDown", key: "Escape", code: "Escape" }, { type: "keyUp", key: "Escape", code: "Escape" }],
      });
      await c.waitFor(() => !store.isConnected, "framework catalog dismissal completes");
    };
    await c.waitFor(() => (store = doc.querySelector(".excalidraw-framework-library"))?.querySelectorAll(".checkbox-container").length === catalog.length,
      "published libraries are individually selectable in the catalog");
    const apply = findButton(store, "VR_FRAMEWORK_APPLY_SELECTED");
    check(apply?.disabled && apply.classList.contains("mod-cta"), "The native apply button should require a selection");
    store.querySelector(".checkbox-container").click();
    check(!apply.disabled && !vault.getFolderByPath(firstUseFolder), "Selecting a catalog row wrote to the vault or did not enable the action");
    await dismissCatalog();
    const empty = doc.querySelector(".excalidraw-framework-picker .excalidraw-resource-body");
    empty.click();
    check((await firstDrawing).kind === "ready" && !vault.getFolderByPath(firstUseFolder), "The first-use catalog interfered with a blank drawing");
    plugin.settings.frameworkFolder = frameworkFolder;

    const templateFolder = await vault.createFolder(root + "/Templates");
    const templateBody = (await vault.read(view.file)).replace(/^---\r?\n/, "---\nframework-test: alpha\n");
    const alpha = await vault.create(templateFolder.path + "/Alpha.excalidraw.md", templateBody);
    const beta = await vault.create(templateFolder.path + "/Beta.excalidraw.md",
      templateBody.replace("framework-test: alpha", "framework-test: beta"));
    await c.waitFor(() => plugin.isExcalidrawFile(alpha) && plugin.isExcalidrawFile(beta), "template metadata indexed");
    const templateScene = await plugin.ea.getSceneFromFile(alpha);
    plugin.settings.templateFilePath = alpha.path;
    const prepared = plugin.prepareInteractiveDrawing();
    let picker;
    const tiles = () => [...picker?.querySelectorAll(".excalidraw-resource-grid .excalidraw-resource-body") ?? []];
    await c.waitFor(() => (picker = doc.querySelector(".excalidraw-framework-picker")) && tiles().length > 1,
      "automatic picker follows the configured single template");
    check(tiles()[0].getAttribute("aria-label") === plugin.getLabel("VR_EMPTY_CANVAS"), "Empty canvas is the first tile");
    tiles()[1].click();
    const result = await prepared;
    check(result.kind === "ready" && result.data.includes("framework-test: alpha"), "Framework selection discarded the template properties");
    const path = await plugin.createAndOpenDrawing("Framework probe.excalidraw.md", "new-tab", root, result.data);
    await c.waitFor(() => workspace.getLeavesOfType("excalidraw").some(leaf => leaf.view.file?.path === path && leaf.view.excalidrawAPI?.getSceneElements().length > 0), "framework drawing renders with editable elements");
    const combined = workspace.getLeavesOfType("excalidraw").find(leaf => leaf.view.file?.path === path).view.excalidrawAPI.getSceneElements();
    const templateIds = new Set(templateScene.elements.map(element => element.id));
    const additions = combined.filter(element => !templateIds.has(element.id));
    check(templateScene.elements.every(element => combined.some(current => current.id === element.id)) &&
      additions.length === library.libraryItems[0].elements.length &&
      additions.some(element => element.type === "text" && element.text),
      "The created drawing lost template elements or editable framework text");
    check(new Set(combined.map(element => element.id)).size === combined.length, "A framework ID collided with a template ID");
    const { name: _name, ...unnamed } = library.libraryItems[0];
    await vault.create(frameworkFolder + "/Additional.excalidrawlib", JSON.stringify({ ...library, libraryItems: [
      { ...unnamed, id: "untitled-framework-probe" },
      { ...unnamed, id: "repeat-one", name: "Repeated framework" },
      { ...unnamed, id: "repeat-two", name: "Repeated framework" },
    ] }));
    plugin.settings.templateFilePath = templateFolder.path;
    const explicit = plugin.prepareInteractiveDrawing(true);
    let templateChoice;
    await c.waitFor(() => (templateChoice = [...doc.querySelectorAll(".prompt .suggestion-item")]
      .find(element => element.textContent.includes("Beta"))), "framework command offers regular templates before the framework");
    templateChoice.click();
    const pickerButton = (key, parent = picker) => [...parent.querySelectorAll("button")]
      .find(button => button.getAttribute("aria-label") === plugin.getLabel(key));
    const openCollection = async (label, anchor) => {
      anchor.click();
      let option;
      await c.waitFor(() => (option = [...doc.querySelectorAll(".menu-item-title")]
        .find(item => item.textContent === label)), "collection menu offers " + label);
      option.closest(".menu-item").click();
    };
    const unnamedSelector = '.excalidraw-resource-body[aria-label="' + plugin.getLabel("VR_UNNAMED_FRAMEWORK") + '"]';
    await c.waitFor(() => (picker = doc.querySelector(".excalidraw-framework-picker"))?.querySelector(unnamedSelector),
      "The picker displays the unnamed item from the additional library");
    const toolbar = picker.querySelector(".excalidraw-resource-search-tools");
    const collectionButton = pickerButton("VR_COLLECTIONS", toolbar);
    check(collectionButton && pickerButton("VR_SETTINGS", toolbar) && pickerButton("VR_LAYOUT", toolbar) &&
      pickerButton("VR_FRAMEWORK_LIBRARY", toolbar) && !pickerButton("VR_FILTER", toolbar),
      "The picker with local frameworks did not offer the expected toolbar controls");
    check(!findButton(picker, "VR_BROWSE_FRAMEWORK_LIBRARIES")?.getClientRects().length,
      "The first-use download offer was visible alongside installed frameworks");
    const listButton = pickerButton("VR_LAYOUT", toolbar);
    const wasList = picker.querySelector(".excalidraw-resource-grid").classList.contains("is-list");
    listButton.click();
    check(picker.querySelector(".excalidraw-resource-grid").classList.contains("is-list") !== wasList,
      "Framework picker layout button did not switch the gallery layout");
    listButton.click();
    await openCollection("Additional", collectionButton);
    const unnamedCard = picker.querySelector(unnamedSelector).closest(".excalidraw-resource-card");
    check(!unnamedCard.textContent.includes("untitled-framework-probe") &&
      tiles().length === 4 &&
      picker.querySelectorAll('.excalidraw-resource-body[aria-label="Repeated framework"]').length === 2,
      "Filtering by library lost duplicate names or displayed a generated ID");
    await openCollection(plugin.getLabel("VR_FAVORITES"), pickerButton("VR_COLLECTIONS", unnamedCard));
    await c.waitFor(() => pickerButton("VR_COLLECTIONS", unnamedCard).classList.contains("is-active"), "unnamed framework was added to Favorites");
    await openCollection(plugin.getLabel("VR_FAVORITES"), collectionButton);
    check(tiles().length === 2 && picker.querySelector(unnamedSelector) &&
      tiles()[0].getAttribute("aria-label") === plugin.getLabel("VR_EMPTY_CANVAS"),
      "Favorites did not filter the framework picker");
    await openCollection(plugin.getLabel("VR_NEW_COLLECTION"), collectionButton);
    let collectionInput;
    await c.waitFor(() => (collectionInput = doc.querySelector(".modal .excalidraw-resource-dialog-input")), "new collection input");
    const collectionDialog = collectionInput.closest(".modal-container");
    c.defer(() => { if (collectionDialog?.isConnected) collectionDialog.querySelector(".modal-bg")?.click(); });
    check(collectionInput.getBoundingClientRect().width >= collectionInput.parentElement.getBoundingClientRect().width - 1 &&
      collectionInput.closest(".modal").textContent.includes(plugin.getLabel("VR_NEW_COLLECTION")),
      "New collection did not use the correct title and full-width input");
    collectionInput.value = "Framework shortlist";
    collectionInput.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
    collectionInput.dispatchEvent(new doc.defaultView.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    await c.waitFor(() => !collectionInput.isConnected && plugin.visualResources.collections.playlists.some(([, item]) =>
      item.name === "Framework shortlist"), "new collection saves and returns to the framework picker");
    tiles()[0].click();
    const only = await explicit;
    check(only.kind === "ready" && only.data.includes("framework-test: beta"), "Empty canvas ignored the chosen template");
    plugin.settings.templateFilePath = "";
    const before = vault.getFiles().length;
    const cancelled = plugin.createAndOpenInteractiveDrawing("Cancelled.excalidraw.md", "new-tab", root);
    await c.waitFor(() => (picker = doc.querySelector(".excalidraw-framework-picker")), "interactive new drawing picker");
    picker.dispatchEvent(new (doc.defaultView.KeyboardEvent)("keydown", { key: "Escape", bubbles: true }));
    const close = picker.closest(".modal")?.querySelector(".modal-close-button");
    close?.click();
    check(await cancelled === "" && vault.getFiles().length === before, "Dismissal created a drawing");
    const beforeDisable = plugin.prepareInteractiveDrawing();
    await c.waitFor(() => (picker = doc.querySelector(".excalidraw-framework-picker")) && tiles().length > 1, "picker before turning off automatic prompts");
    const promptSetting = [...picker.querySelectorAll(".setting-item-name")].find(el => el.textContent === plugin.getLabel("VR_DONT_SHOW"));
    promptSetting.closest(".setting-item").querySelector(".checkbox-container").click();
    tiles()[0].click();
    check((await beforeDisable).kind === "ready", "Changing the preference did not allow the current blank drawing");
    check((await plugin.prepareInteractiveDrawing()).kind === "ready" && !doc.querySelector(".excalidraw-framework-picker"),
      "The picker still opened after disabling automatic prompts");
    check(app.commands.executeCommandById(id + ":thinking-frameworks-library"), "The command could not browse the catalog independently");
    await c.waitFor(() => (store = doc.querySelector(".excalidraw-framework-library")), "standalone framework catalog");
    await dismissCatalog();
    return { assertions: ["the automatic framework picker follows a single template", "the explicit command offers regular templates",
      "template properties and elements survive adding an editable framework",
      "dismissal writes nothing", "one preference controls automatic prompts",
      "first-use setup offers the selectable catalog and native button controls without writing to the vault",
      "framework library collections retain unnamed items and duplicate names",
      "Favorites, gallery layout, and full-width collection input work inside the picker"],
      item: library.libraryItems[0].id, cancelledWithoutFile: true, catalogEntries: catalog.length };
  });
  await runCase("native:visual-resources:reload", async () => {
    // The scene assertions are complete. Reload with the resource dialogs as the active fixtures.
    await retireFixtureDrawings();
    plugin.settings.visualResources = { ...plugin.settings.visualResources, filters: ["lucide", "other"],
      darkBackground: "#ffffffa0", unknownPreference: "retain" };
    await plugin.saveSettings();
    const settingsPath = plugin.manifest.dir + "/data.json";
    const disk = JSON.parse(await vault.adapter.read(settingsPath));
    check(disk.visualResources.unknownPreference === "retain" && disk.frameworksOnBlank === false,
      "New preferences did not persist on disk");
    const previous = plugin;
    const pendingFramework = plugin.prepareInteractiveDrawing(true);
    const owner = workspace.containerEl.ownerDocument;
    await c.waitFor(() => owner.querySelector(".excalidraw-framework-picker"), "framework picker present before unloading the plugin");
    const pendingCatalog = plugin.visualResources.openFrameworkLibrary();
    await c.waitFor(() => owner.querySelector(".excalidraw-framework-library"), "framework catalog present before unloading the plugin");
    await app.plugins.disablePlugin(id);
    await pendingCatalog;
    check((await pendingFramework).kind === "cancel" && !owner.querySelector(".excalidraw-framework-picker, .excalidraw-framework-library"),
      "Plugin unload did not close and settle both framework dialogs");
    await app.plugins.enablePlugin(id);
    await c.waitFor(() => app.plugins.plugins[id]?.isReady && app.plugins.plugins[id] !== previous, "fresh plugin startup");
    plugin = app.plugins.plugins[id];
    check(!plugin.frameworksEnabled && !frameworkSettings().length && frameworkCommands.every(command => !app.commands.commands[command]),
      "The console switch persisted across plugin reload");
    plugin.ea.plugin.enableFrameworks(true);
    plugin.ea.plugin.enableFrameworks(false);
    check(frameworkCommands.every(command => !app.commands.commands[command]), "Disabling frameworks left commands registered");
    await plugin.visualResources.collections.refresh();
    check(plugin.settings.visualResources.filters.join(",") === "lucide,other", "General browser filters changed after startup");
    check(plugin.visualResourcePanel.filters.includes("image") && !plugin.visualResourcePanel.filters.includes("other"),
      "Legacy Other visuals preferences did not enable the Images facet");
    check(plugin.settings.visualResources.darkBackground === undefined, "The old light thumbnail default survived migration");
    check(plugin.settings.visualResources.unknownPreference === "retain" && plugin.settings.frameworksOnBlank === false,
      "The automatic prompt preference or unknown preferences were lost during startup");
    check(plugin.visualResources.collections.state(locator).favorite, "Vault-wide favorite was lost after plugin reload");
    const service = plugin.visualResources;
    const thumbnail = (await service.list()).find(resource => resource.source === persistedThumbnail?.drawing.path);
    check(thumbnail, "The drawing thumbnail fixture is missing after reload");
    const cachedRead = vault.cachedRead, readBinary = vault.readBinary;
    let renderedAgain = 0;
    vault.cachedRead = function(file) {
      if ([persistedThumbnail.drawing, persistedFrame?.drawing, persistedFrame?.child].includes(file)) renderedAgain++;
      return cachedRead.call(this, file);
    };
    vault.readBinary = function(file) {
      if (file === persistedThumbnail.attachment) renderedAgain++;
      return readBinary.call(this, file);
    };
    try {
      check(await service.preview(thumbnail, false) === persistedThumbnail.url && !renderedAgain,
        "The PNG was regenerated after restarting the plugin");
      check(persistedFrame && await service.preview(persistedFrame.resource, false) === persistedFrame.url && !renderedAgain,
        "The named frame PNG reread its drawing or nested drawing after plugin restart");
      const cache = service.thumbnailCache;
      const key = JSON.stringify([persistedThumbnail.drawing.path, null, false]);
      const stamp = "png-v2" + service.previewKey(thumbnail, false);
      check((await cache.get(key, stamp))?.type === "image/png", "IndexedDB did not store the preview as a PNG blob");
      await service.clearThumbnailCache();
      check(!await cache.get(key, stamp), "Purge Cache left a Visual Resources thumbnail in IndexedDB");
      check(await service.preview(thumbnail, false) === persistedThumbnail.url && renderedAgain > 0,
        "The thumbnail did not rebuild after purging both cache tiers");
    } finally { vault.cachedRead = cachedRead; vault.readBinary = readBinary; }
    const win = workspace.containerEl.ownerDocument.defaultView;
    const name = "Excalidraw Visual Resources test " + root;
    let housekeeping;
    const host = { indexedDB: win.indexedDB, IDBKeyRange: win.IDBKeyRange,
      setTimeout(callback, delay) {
        check(delay === 60_000, "Cache housekeeping is not deferred");
        housekeeping = callback;
        return 1;
      },
      clearTimeout() { housekeeping = null; } };
    const probe = new service.thumbnailCache.constructor(host, name, () => 1);
    const idb = request => new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const png = new win.Blob([new Uint8Array(300 * 1024)], { type: "image/png" });
      await probe.put("expired", "budget", png);
      const entries = mode => probe.database.transaction("entries", mode).objectStore("entries");
      const record = await idb(entries("readonly").get("expired"));
      await idb(entries("readwrite").put({ ...record, used: Date.now() - 172_800_000 }, "expired"));
      check(housekeeping && await probe.get("expired", "budget") === null, "An expired cache entry was returned");
      housekeeping();
      await c.waitFor(async () => !await idb(entries("readonly").get("expired")), "timed purge removes the expired PNG metadata");
      check(!await idb(probe.database.transaction("pngs").objectStore("pngs").get("expired")), "Timed purge left the PNG payload behind");
      await probe.put("oldest", "budget", png);
      const oldest = await idb(entries("readonly").get("oldest"));
      await idb(entries("readwrite").put({ ...oldest, used: Date.now() - 86_000_000 }, "oldest"));
      for (let i = 0; i < 342; i++) await probe.put("new-" + i, "budget", png);
      const size = await idb(probe.database.transaction("totals").objectStore("totals").get("size"));
      check(size.bytes <= 100 * 1024 * 1024 && size.count < 343 && !await probe.get("oldest", "budget") &&
        (await probe.get("new-341", "budget"))?.size === png.size, "Cache exceeded its limit or kept the oldest PNG in place of the newest");
    } finally {
      probe.destroy();
      await idb(win.indexedDB.deleteDatabase(name));
    }
    return { assertions: ["both framework dialogs close and settle on plugin unload",
      "settings and unknown keys survive full plugin reload", "vault collection reload restores favorites",
      "binary PNGs survive plugin reload without reading the source, purge cleanly and rebuild on demand",
      "timed retention removes both records and least-recently-used eviction enforces the 100 MiB budget"] };
  });
  return { tests: c.tests, observations: c.observations };
}
