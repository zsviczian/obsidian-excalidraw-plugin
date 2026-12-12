/** Exercise production discovery, curation, library ownership, and catalog operations. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import test from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

const base = "src/shared/visualResources/";
const model = await sourceHarness().importModule(base + "visualResourceModel.ts");
const candidate = { path: "Media/icon - Star.svg", folder: "Media", basename: "icon - Star",
  extension: "svg", size: 2300, image: true, drawing: false };

test("visual discovery combines AND rules, OR groups and the independent Images filter", () => {
  const strict = { name: "Tiny", pattern: "^icon - (.*)", folderPattern: "^Media$", extensions: ".SVG", maxKb: "1" };
  const match = model.compileVisualRules("icon", [strict, { ...strict, name: "Assets", maxKb: "4" }]);
  assert.deepEqual(match(candidate), [{ group: "icon:Assets", keyword: "Star" }]);
  assert.deepEqual(match({ ...candidate, folder: "Other" }), []);
  const roleMatch = model.compileVisualRules("frame", [{ name: "Marked", pattern: "^Review (.+)", frameType: "magicframe", property: "tags", value: "#approved" }]);
  assert.deepEqual(roleMatch({ ...candidate, frame: { name: "Review Phase 1" }, properties: { tags: ["approved"] } }),
    [{ group: "frame:Marked", keyword: "Phase 1" }], "indexed names have no role yet");
  assert.deepEqual(roleMatch({ ...candidate, frame: { name: "Review Phase 1", type: "frame" }, properties: { tags: ["approved"] } }), []);
  assert.deepEqual(roleMatch({ ...candidate, frame: { name: "Review Phase 1", type: "magicframe" }, properties: { tags: ["approved"] } }),
    [{ group: "frame:Marked", keyword: "Phase 1" }]);
  const vault = { locator: { provider: "vault", path: candidate.path }, kind: "icon", title: "Star", source: candidate.path, keywords: [], groups: ["icon:Assets"] };
  const lucide = { ...vault, locator: { provider: "lucide", icon: "lucide-star" }, groups: [] };
  const other = { ...vault, locator: { provider: "vault", path: "Media/unmatched.svg" }, kind: "image", groups: [] };
  const resources = [vault, lucide, other];
  assert.deepEqual(model.filterVisualResources(resources, "", ["image"]), [other]);
  assert.deepEqual(model.filterVisualResources(resources, "", ["other"], []), [other]);
  assert.deepEqual(model.filterVisualResources(resources, "star", ["lucide"]), [lucide]);
  assert.deepEqual(model.filterVisualResources(resources, "", ["icon"], []), []);
  assert.deepEqual(model.filterVisualResources(resources, "", ["icon", "image"], []), [other]);
  assert.deepEqual(model.filterVisualResources(resources, "", ["icon", "other"], ["icon:Assets"]), [vault, other]);
  assert.equal(model.compileVisualExclusions("Media, Templates\nSome Folder")(candidate.path), true);
  const old = model.readIconLibrarySettings({ filters: [strict], activeFilterNames: [], defaultIconWidth: 123 });
  assert.equal(old.iconWidth, 123);
  assert.deepEqual(old.groups, []);
  assert.equal(old.rules[0].maxKb, "", "preserve the distributed script's effective size handling");
  for (const darkBgColor of [undefined, "#ffffff60", "#FFFFFF80", "#ffffffa0", "#263547"]) {
    const appearance = model.readIconLibrarySettings({ lightBgColor: "#f4eedc", darkBgColor });
    assert.equal(appearance.lightBackground, "#f4eedc");
    assert.equal(appearance.darkBackground, undefined, "the script's dark color is scoped to the script");
  }
});

test("frame keywords surface only the parent and provider identities remain independent", () => {
  const locator = { provider: "vault", path: "One.md" };
  const child = { locator: { ...locator, frame: "r1" }, kind: "frame", source: locator.path, title: "Review plan", keywords: [] };
  const parent = { locator, kind: "drawing", source: locator.path, title: "Whole drawing", keywords: [], frames: [child] };
  assert.deepEqual(model.filterVisualResources([parent], "review plan", ["drawing"]), [parent]);
  assert.notEqual(model.visualResourceKey(locator), model.visualResourceKey(child.locator));
  assert.equal(model.visualResourceKey({ provider: "stencil", id: "same", path: "A" }),
    model.visualResourceKey({ provider: "stencil", id: "same", path: "B" }));
  assert.notEqual(model.visualResourceKey({ provider: "framework", id: "same", path: "A" }),
    model.visualResourceKey({ provider: "framework", id: "same", path: "B" }));
});

test("fine filters affect only their owning resource type or frame list", () => {
  const icon = { locator: { provider: "vault", path: "one.svg" }, kind: "icon", title: "Mark",
    source: "one.svg", keywords: [], groups: ["icon:Logo"] };
  const frame = { locator: { provider: "vault", path: "board.md", frame: "a" }, kind: "frame",
    title: "Interview", source: "board.md", keywords: [], groups: ["frame:Named frames"] };
  const drawing = { locator: { provider: "vault", path: "board.md" }, kind: "drawing",
    title: "Board", source: "board.md", keywords: [], groups: ["icon:Logo", "drawing:Boards", "frame:Named frames"], frames: [frame] };
  assert.deepEqual(model.filterVisualResources([icon, drawing], "", ["icon", "drawing"], ["drawing:Boards"]), [drawing]);
  assert.deepEqual(model.filterVisualResources([drawing], "interview", ["drawing"], ["drawing:Boards"]), [drawing]);
  assert.deepEqual(model.filterVisualResources([drawing], "interview", ["drawing"], ["drawing:Boards", "frame:Named frames"]), [drawing]);
  assert.deepEqual(model.filterVisualResources([drawing], "", ["drawing"], ["frame:Named frames"]), []);
  assert.deepEqual(model.filterVisualResources([icon, drawing], "", ["icon"], ["icon:Logo"]), [icon, drawing]);
  const withoutFrames = { ...drawing, frames: [] };
  assert.deepEqual(model.filterVisualResources([withoutFrames, drawing], "", ["drawing"], undefined, true), [drawing]);
});

test("drawing thumbnail geometry admits detailed drawings and separates asset loading from vector work", () => {
  assert.equal(model.admitDrawingPreview([{ type: "rectangle" }, { type: "image" }]), true);
  assert.equal(model.admitDrawingPreview(Array(1734).fill({ type: "ellipse" })), true);
  assert.equal(model.admitDrawingPreview([{ type: "freedraw", points: Array(49_000).fill([1, 1]) }]), true);
  assert.equal(model.admitDrawingPreview(Array(2401).fill({ type: "ellipse" })), false);
  assert.equal(model.admitDrawingPreview([{ type: "freedraw", points: Array(64_001).fill([1, 1]) }]), false);
  assert.equal(model.admitDrawingPreview([{ type: "text", text: "x".repeat(12_001) }]), false);
  const shared = model.drawingPreviewGeometryBudget();
  assert.equal(model.admitDrawingPreview([{ type: "freedraw", points: Array(49_000).fill([1, 1]) }], shared), true);
  assert.equal(model.admitDrawingPreview([{ type: "freedraw", points: Array(15_001).fill([1, 1]) }], shared), false);
  assert.equal(model.admitDrawingPreview([{ type: "freedraw", points: Array(15_000).fill([1, 1]) }], shared), true);
});

class Component { registerEvent() {} }
class TFolder {}
const vaultSetup = () => {
  const records = new Map(), folders = new Map(), listeners = new Map();
  const vault = {
    records,
    changes: 0,
    on(event, listener) { const bucket = listeners.get(event) ?? []; bucket.push(listener); listeners.set(event, bucket); },
    trigger(event, ...args) { for (const listener of listeners.get(event) ?? []) listener(...args); },
    getAbstractFileByPath(path) { return this.getFileByPath(path) ?? this.getFolderByPath(path); },
    getFileByPath(path) { return records.get(path)?.file ?? null; },
    getFolderByPath(path) { return folders.get(path) ?? null; },
    async createFolder(path) { const folder = Object.assign(new TFolder(), { path, children: [] }); folders.set(path, folder); return folder; },
    async create(path, text) {
      if (records.has(path)) throw Error("Collision");
      const name = path.split("/").at(-1);
      const parent = this.getFolderByPath(path.slice(0, path.lastIndexOf("/")));
      const file = { path, name, parent, extension: name.split(".").at(-1), stat: { mtime: ++this.changes } };
      records.set(path, { file, text });
      parent?.children.push(file);
      this.trigger("create", file);
      return file;
    },
    async read(file) { return records.get(file.path).text; },
    async cachedRead(file) { return this.read(file); },
    async process(file, update) {
      const record = records.get(file.path);
      const text = update(record.text);
      if (text !== record.text) { record.text = text; file.stat.mtime = ++this.changes; this.trigger("modify", file); }
      return text;
    },
    async modify(file, text) { return this.process(file, () => text); },
    async trash(file) {
      records.delete(file.path);
      file.parent.children = file.parent.children.filter(child => child !== file);
      this.trigger("delete", file);
    },
    getFiles: () => Array.from(records.values(), record => record.file),
  };
  return vault;
};
const obsidian = { Component, TFolder, normalizePath: path => path.replaceAll("//", "/"), Notice: class {} };
const makePlugin = vault => ({
  settings: { folder: "Drawings", libraryFolderPath: "Libraries", libraryFileName: "User", libraryStorageMode: "vault",
    frameworkFolder: "Frameworks", frameworkInstalls: {}, frameworkCatalog: [], frameworkCatalogCheckedAt: 0, showNewVersionNotification: false },
  app: { vault, workspace: { containerEl: { ownerDocument: { defaultView: { crypto: webcrypto, setTimeout, clearTimeout } } } },
    fileManager: { trashFile: file => vault.trash(file) } },
  register() {}, registerEvent() {}, async saveSettings() {},
  getLegacyStencilLibrary: () => ({ libraryItems: [] }),
});
const t = { t: key => key };

test("collections replay edits on the latest file and retain memberships through moves", async () => {
  const harness = sourceHarness({ obsidian });
  try {
    const { ResourceCollections } = await harness.importModule(base + "ResourceCollections.ts");
    const vault = vaultSetup(), plugin = makePlugin(vault);
    const store = new ResourceCollections(plugin);
    store.onload();
    await store.refresh();
    assert.equal(vault.getFileByPath("Drawings/resource-collections.json"), null);
    await store.savePlaylist("Parent", "parent");
    await store.savePlaylist("Child", "child", "parent");
    await store.savePlaylist("Other", "other");
    await assert.rejects(store.removePlaylist("parent"), /contains children/);
    const original = { provider: "vault", path: "Folder/drawing.md", frame: "frame-id" };
    await Promise.all([store.curate([original], { favorite: true }), store.curate([original], { playlist: "child", member: true }),
      store.curate([original], { playlist: "other", member: true })]);
    assert.deepEqual(store.state(original), { favorite: true, memberships: ["child", "other"] });
    const file = vault.getFileByPath("Drawings/resource-collections.json");
    await vault.process(file, raw => {
      const disk = JSON.parse(raw);
      disk.playlists.remote = { name: "Remote", members: ["dangling"] };
      return JSON.stringify(disk);
    });
    vault.trigger("rename", { path: "Renamed" }, "Folder");
    const moved = { ...original, path: "Renamed/drawing.md" };
    await store.curate([moved], { playlist: "other", member: false });
    const restored = new ResourceCollections(plugin);
    await restored.refresh();
    assert.deepEqual(restored.state(moved), { favorite: true, memberships: ["child"] });
    assert.deepEqual(restored.state(original), { favorite: false, memberships: [] });
    assert.deepEqual(restored.playlists.find(([id]) => id === "remote")[1].members, []);
    const replacement = { provider: "stencil", id: "s1", path: "Libraries/A.excalidrawlib" };
    await store.curate([replacement], { favorite: true, playlist: "other", member: true });
    vault.trigger("delete", { path: replacement.path });
    const destination = "Libraries/B.excalidrawlib";
    await store.moveStencils(["s1"], replacement.path, destination);
    assert.deepEqual(store.state({ ...replacement, path: destination }), { favorite: true, memberships: ["other"] });
    vault.trigger("delete", { path: moved.path });
    await store.curate([moved], { manual: true });
    assert.equal(store.state(moved).favorite, false);
    const beforeUnload = await vault.read(file);
    const retiredEdit = store.curate([moved], { favorite: true });
    store.onunload();
    await assert.rejects(retiredEdit, /retired/);
    assert.equal(await vault.read(file), beforeUnload);
  } finally { harness.close(); }
});

test("stencil moves keep empty files and can resume after source cleanup fails", async () => {
  const harness = sourceHarness({ obsidian, "src/lang/helpers": t,
    "src/constants/constants": { restoreLibraryItems: items => items },
    "src/constants/safeUrls": { URLs: { GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG: "release" } },
    "src/shared/Dialogs/StencilLibraryMigrationPrompt": { StencilLibraryMigrationPrompt: class {} },
    "src/utils/obsidianUtils": { getExcalidrawViews: () => [] },
  });
  const originalVersion = globalThis.PLUGIN_VERSION;
  globalThis.PLUGIN_VERSION = "test";
  try {
    const { StencilLibraryManager } = await harness.importModule("src/core/managers/StencilLibraryManager.ts");
    const vault = vaultSetup(), plugin = makePlugin(vault);
    const manager = new StencilLibraryManager(plugin);
    const source = await manager.createResourceLibrary("Source");
    const destination = await manager.createResourceLibrary("Destination");
    assert.ok((await manager.getResourceLibraries()).paths.includes(destination));
    const shape = { id: "keep-id", name: "Independent shape", created: 1, status: "unpublished", elements: [] };
    const envelope = items => JSON.stringify({ type: "excalidrawlib", version: 2, libraryItems: items });
    await vault.modify(vault.getFileByPath(source), envelope([shape]));
    manager.invalidate();
    const processFile = vault.process.bind(vault);
    vault.process = async (file, update) => {
      if (file.path === source) throw Error("Source write failed");
      return processFile(file, update);
    };
    await assert.rejects(manager.moveResourceStencils(source, destination, [shape.id]), /Source write failed/);
    const items = async path => JSON.parse(await vault.read(vault.getFileByPath(path))).libraryItems;
    assert.deepEqual(await items(source), [shape]);
    assert.deepEqual(await items(destination), [shape]);
    vault.process = processFile;
    await manager.moveResourceStencils(source, destination, [shape.id]);
    assert.deepEqual(await items(source), []);
    assert.equal((await manager.getResourceLibraries()).items.find(entry => entry.item.id === shape.id).path, destination);
    await vault.modify(vault.getFileByPath(source), envelope([{ ...shape, name: "Different" }]));
    await assert.rejects(manager.moveResourceStencils(source, destination, [shape.id]), /collision/);
    assert.equal((await items(source))[0].name, "Different");
    await manager.deleteResourceLibrary(source, null, [shape.id]);
    assert.equal(vault.getFileByPath(source), null);
    assert.deepEqual(await items(destination), [shape]);
  } finally { globalThis.PLUGIN_VERSION = originalVersion; harness.close(); }
});

test("stencil edits preserve other items and their library ownership in vault and legacy storage", async () => {
  const harness = sourceHarness({ obsidian, "src/lang/helpers": t,
    "src/constants/constants": { restoreLibraryItems: items => items },
    "src/constants/safeUrls": { URLs: { GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG: "release" } },
    "src/shared/Dialogs/StencilLibraryMigrationPrompt": { StencilLibraryMigrationPrompt: class {} },
    "src/utils/obsidianUtils": { getExcalidrawViews: () => [] },
  });
  const originalVersion = globalThis.PLUGIN_VERSION;
  globalThis.PLUGIN_VERSION = "test";
  try {
    const { StencilLibraryManager } = await harness.importModule("src/core/managers/StencilLibraryManager.ts");
    const vault = vaultSetup(), plugin = makePlugin(vault);
    const manager = new StencilLibraryManager(plugin);
    const owner = await manager.createResourceLibrary("Owner");
    const other = await manager.createResourceLibrary("Other");
    const stencil = { id: "generated", status: "unpublished", created: 1, elements: [{ id: "label", type: "text", text: "The shape", rawText: "" }] };
    const remote = { ...stencil, id: "remote", name: "Remote edit" };
    let legacy = { type: "excalidrawlib", version: 2, custom: "keep", libraryItems: [stencil] };
    const read = async path => JSON.parse(await vault.read(vault.getFileByPath(path)));
    await vault.modify(vault.getFileByPath(owner), JSON.stringify(legacy));
    await vault.modify(vault.getFileByPath(other), JSON.stringify(legacy));
    await manager.getResourceLibraries();
    // Sync changes the file after the browser has taken a snapshot.
    const edit = { ...legacy, libraryItems: [{ ...stencil, status: "published" }, remote] };
    await vault.modify(vault.getFileByPath(owner), JSON.stringify(edit));
    await manager.renameResourceStencil(owner, stencil.id, "  Tall shape  ");
    assert.deepEqual(await read(owner), { ...edit, libraryItems: [{ ...edit.libraryItems[0], name: "Tall shape" }, remote] });
    assert.deepEqual(await read(other), legacy);
    await assert.rejects(manager.renameResourceStencil(owner, "removed", "New"), /unique match/);
    await assert.rejects(manager.renameResourceStencil(owner, stencil.id, " "), /empty/);

    plugin.settings.libraryStorageMode = "data-json";
    plugin.getLegacyStencilLibrary = () => legacy;
    plugin.setLegacyStencilLibrary = async data => { legacy = data; };
    await manager.renameResourceStencil(undefined, stencil.id, "Legacy shape");
    assert.deepEqual(legacy, { type: "excalidrawlib", version: 2, custom: "keep", libraryItems: [{ ...stencil, name: "Legacy shape" }] });
    assert.equal((await manager.getResourceLibraries()).items[0].item.name, "Legacy shape");
    await manager.deleteResourceStencils(undefined, [stencil.id]);
    assert.deepEqual(legacy.libraryItems, []);
    assert.equal(legacy.custom, "keep");

    plugin.settings.libraryStorageMode = "vault";
    await assert.rejects(manager.deleteResourceStencils(owner, [stencil.id], () => false), /retired/);
    assert.equal((await read(owner)).libraryItems.length, 2);
    await manager.deleteResourceStencils(owner, [stencil.id]);
    assert.deepEqual(await read(owner), { ...edit, libraryItems: [remote] });
    assert.deepEqual(await read(other), { ...edit, libraryItems: [stencil] });
    await manager.deleteResourceStencils(other, [stencil.id]);
    assert.deepEqual(await read(other), { ...edit, libraryItems: [] });
    await manager.deleteResourceStencils(owner, [remote.id]);
    await manager.deleteResourceStencils(owner, [remote.id]);
    assert.deepEqual(await read(owner), { ...edit, libraryItems: [] });
  } finally { globalThis.PLUGIN_VERSION = originalVersion; harness.close(); }
});

test("framework catalog is local-first and coalesces checks for 24 hours", async () => {
  const folder = new URL("../../visual-frameworks/", import.meta.url);
  const directory = readFileSync(new URL("directory-info.json", folder), "utf8");
  const entries = JSON.parse(directory);
  const files = readdirSync(folder, { withFileTypes: true })
    .filter(file => file.isFile() && file.name.endsWith(".excalidrawlib"))
    .map(file => file.name);
  assert.deepEqual(entries.map(entry => entry.fname).sort(), files.sort());
  const downloads = new Map(files.map(fname => {
    const encoded = encodeURIComponent(fname);
    return ["files/" + encoded, readFileSync(new URL(encoded, folder), "utf8")];
  }));
  const [remote, second, third] = entries;
  const asset = downloads.get("files/" + encodeURIComponent(remote.fname));
  const requested = [];
  const diagnostics = [];
  let shutdown = false, current = directory, pendingAsset, rejectedUrl;
  let now = 1800000000000;
  const dateNow = Date.now;
  Date.now = () => now;
  const harness = sourceHarness({
    obsidian: { ...obsidian, Modal: class {}, Setting: class {}, requestUrl: async ({ url }) => {
      requested.push(url);
      if (shutdown || url === rejectedUrl) throw Error("Offline");
      if (url !== "catalog" && pendingAsset) return { text: await pendingAsset };
      if (url === "catalog") return { text: current };
      assert.ok(downloads.has(url), `Unexpected library request ${url}`);
      return { text: downloads.get(url) };
    }},
    "src/constants/constants": { restoreLibraryItems: items => items },
    "src/constants/safeUrls": { URLs: { VISUAL_FRAMEWORKS_CATALOG: "catalog", VISUAL_FRAMEWORKS_DIRECTORY: "files" } },
    "src/lang/helpers": t,
    "src/utils/coreUtils": { errorlog: detail => diagnostics.push(detail) },
  });
  try {
    const { FrameworkCatalog, parseFrameworkLibrary } = await harness.importModule(base + "FrameworkCatalog.ts");
    for (const library of downloads.values()) assert.ok(parseFrameworkLibrary(library).length);
    const custom = JSON.parse(asset);
    const { name, ...first } = custom.libraryItems[0];
    custom.libraryItems = [first, { ...first, id: "two", name }, { ...first, id: "three", name }];
    const items = parseFrameworkLibrary(JSON.stringify(custom));
    assert.deepEqual(items.map(item => item.name), ["", name, name]);
    assert.equal(model.frameworkResource("Frameworks/custom.excalidrawlib", items[0]).title, "");
    assert.throws(() => parseFrameworkLibrary('{"type":"excalidrawlib","version":2,"libraryItems":[null]}'));
    const vault = vaultSetup(), plugin = makePlugin(vault), catalog = new FrameworkCatalog(plugin);
    assert.deepEqual(await catalog.list(), []);
    assert.deepEqual(await catalog.updates(), []);
    assert.deepEqual(requested, []);
    const [available, sameCatalog] = await Promise.all([catalog.available(), catalog.available()]);
    assert.deepEqual(available, sameCatalog);
    assert.deepEqual(available, entries.map(entry => ({ ...entry, status: "download" })));
    assert.deepEqual(requested, ["catalog"]);
    const url = fname => "files/" + encodeURIComponent(fname);
    const install = (...selection) => catalog.install(selection, () => true);
    rejectedUrl = url(second.fname);
    assert.deepEqual(await install(remote, second, third), [second.fname]);
    assert.deepEqual(requested, ["catalog", url(remote.fname), url(second.fname), url(third.fname)]);
    assert.deepEqual(diagnostics.map(({ where, library, error }) => [where, library, error.message]),
      [["FrameworkCatalog.install", second.fname, "Offline"]]);
    rejectedUrl = undefined;
    const installed = await catalog.list();
    assert.deepEqual([...new Set(installed.map(({ path }) => path))].sort(), [remote, third].map(({ fname }) => "Frameworks/" + fname).sort());
    for (const { fname, mtime } of [remote, third]) {
      const path = "Frameworks/" + fname;
      assert.equal(await vault.read(vault.getFileByPath(path)), downloads.get(url(fname)));
      assert.equal(plugin.settings.frameworkInstalls[path].mtime, mtime);
      assert.ok(plugin.settings.frameworkInstalls[path].digest);
    }
    assert.deepEqual((await catalog.available()).slice(0, 3).map(entry => entry.status), ["installed", "download", "installed"]);
    const localPath = "Frameworks/" + second.fname;
    const local = await vault.create(localPath, asset);
    assert.equal((await catalog.available())[1].status, "local");
    const update = { ...remote, mtime: remote.mtime + 1 };
    current = JSON.stringify([update, ...entries.slice(1)]);
    plugin.settings.showNewVersionNotification = true;
    now += 24 * 60 * 60 * 1000 - 1;
    assert.deepEqual(await catalog.updates(), []);
    now++;
    const beforeCheck = requested.length;
    const updates = await Promise.all([catalog.updates(), catalog.updates()]);
    assert.deepEqual(updates, [[update], [update]]);
    assert.deepEqual(requested.slice(beforeCheck), ["catalog"], "daily checks coalesce and never download a library");
    assert.equal((await catalog.available())[0].status, "update");
    assert.deepEqual(await install(remote), [remote.fname], "an outdated selection cannot apply a revision the user has not selected");
    const path = "Frameworks/" + remote.fname;
    const file = vault.getFileByPath(path);
    const modified = asset + "\n";
    await vault.modify(file, modified);
    catalog.confirmReplace = async () => false;
    assert.deepEqual(await install(update, second), []);
    assert.equal(await vault.read(file), modified, "declining replacement keeps local edits");
    assert.equal(await vault.read(local), asset, "an unmanaged copy is also protected");
    assert.equal(plugin.settings.frameworkInstalls[path].mtime, remote.mtime);
    assert.equal(plugin.settings.frameworkInstalls[localPath], undefined);
    catalog.confirmReplace = async () => true;
    assert.deepEqual(await install(update), []);
    assert.equal(await vault.read(file), asset, "accepting replacement installs the validated revision");
    assert.equal(plugin.settings.frameworkInstalls[path].mtime, remote.mtime + 1);
    shutdown = true;
    now += 24 * 60 * 60 * 1000;
    assert.deepEqual(await catalog.updates(), []);
    assert.ok((await catalog.list()).length >= installed.length, "local frameworks remain available offline");
    assert.equal((await catalog.available())[0].status, "installed", "a failed check leaves the cached catalog usable");
    shutdown = false;
    let finishAsset;
    pendingAsset = new Promise(resolve => { finishAsset = resolve; });
    const retired = new FrameworkCatalog(plugin);
    await vault.trash(file);
    const previousRequests = requested.length;
    const download = retired.install([update], () => true);
    for (let turn = 0; turn < 12 && requested.length === previousRequests; turn++) await Promise.resolve();
    assert.ok(requested.length > previousRequests, "library download is in flight");
    retired.destroy();
    finishAsset(asset);
    await download;
    assert.equal(vault.getFileByPath(path), null, "a completed download cannot recreate a library after unload");
    const rejected = new FrameworkCatalog(makePlugin(vaultSetup()));
    current = JSON.stringify([{ ...remote, fname: "../outside.excalidrawlib" }]);
    const before = requested.length;
    await assert.rejects(rejected.available(), /Invalid framework catalog/);
    assert.deepEqual(requested.slice(before), ["catalog"]);
    assert.deepEqual(diagnostics.slice(1).map(({ where, error }) => [where, error.message]),
      [["FrameworkCatalog.available", "Invalid framework catalog"]],
      "report an unusable catalog and keep cached offline reads and canceled downloads quiet");
  } finally { Date.now = dateNow; harness.close(); }
});
