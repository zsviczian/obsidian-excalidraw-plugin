import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { readFile } from "node:fs/promises";
import { deflateSync } from "node:zlib";
import test from "node:test";
import { DOMParser } from "@xmldom/xmldom";
import { sourceHarness } from "./sourceHarness.mjs";
import { embedTestDOM } from "./embedTestDOM.mjs";

const exactBuffer = (buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
const unavailableWoff2 = async () => { throw Error("Unexpected WOFF2 decode"); };

function fontTables(weight, variation = false, postScriptName = "FixtureSans-Face") {
  const head = Buffer.alloc(54);
  head.writeUInt16BE(1000, 18);
  const hhea = Buffer.alloc(36);
  hhea.writeInt16BE(800, 4);
  hhea.writeInt16BE(-200, 6);
  hhea.writeInt16BE(150, 8);
  const os2 = Buffer.alloc(96);
  os2.writeUInt16BE(weight, 4);
  const names = [ [1, "Fixture Sans"], [4, "Fixture Sans"], [6, postScriptName], [256, "Fixture Weight"] ];
  const name = Buffer.alloc(6 + names.length * 12 + 128);
  name.writeUInt16BE(names.length, 2);
  name.writeUInt16BE(6 + names.length * 12, 4);
  let length = 0;
  for (const [index, [id, value]] of names.entries()) {
    const bytes = Buffer.from(value, "utf16le").swap16();
    const record = 6 + index * 12;
    name.writeUInt16BE(3, record);
    name.writeUInt16BE(0x409, record + 4);
    name.writeUInt16BE(id, record + 6);
    name.writeUInt16BE(bytes.length, record + 8);
    name.writeUInt16BE(length, record + 10);
    bytes.copy(name, 6 + names.length * 12 + length);
    length += bytes.length;
  }
  const tables = { head, hhea, "OS/2": os2, name };
  if (variation) {
    const axes = Buffer.alloc(44);
    for (const [offset, value] of [[4, 16], [8, 1], [10, 20], [12, 1], [14, 8], [36, 256]]) {
      axes.writeUInt16BE(value, offset);
    }
    axes.write("wght", 16);
    axes.writeInt32BE(100 * 65536, 20);
    axes.writeInt32BE(400 * 65536, 24);
    axes.writeInt32BE(900 * 65536, 28);
    axes.writeInt32BE(700 * 65536, 40);
    tables.fvar = axes;
  }
  return tables;
}

function wrap(tables, format) {
  const woff = format === "woff";
  const entries = Object.entries(tables);
  const header = woff ? 44 : 12;
  const record = woff ? 20 : 16;
  const directory = Buffer.alloc(header + entries.length * record);
  if (woff) {
    directory.write("wOFF", 0);
    directory.writeUInt32BE(0x00010000, 4);
    directory.writeUInt16BE(entries.length, 12);
  } else {
    directory.writeUInt32BE(format === "otf" ? 0x4f54544f : 0x00010000, 0);
    directory.writeUInt16BE(entries.length, 4);
  }
  let position = directory.length;
  const content = entries.map(([tag, data], index) => {
    const found = header + index * record;
    directory.write(tag, found);
    const deflated = woff ? deflateSync(data) : data;
    const output = deflated.length < data.length ? deflated : data;
    directory.writeUInt32BE(position, found + (woff ? 4 : 8));
    directory.writeUInt32BE(output.length, found + (woff ? 8 : 12));
    if (woff) directory.writeUInt32BE(data.length, found + 12);
    position += output.length;
    return output;
  });
  if (woff) directory.writeUInt32BE(position, 8);
  return exactBuffer(Buffer.concat([directory, ...content]));
}

test("registered font identity derives from internal metadata and the full fingerprint", async (t) => {
  const harness = sourceHarness();
  t.after(() => harness.close());
  const { inspectVaultFont, localFontIdentity } = await harness.importModule("src/utils/fontMetadata.ts");
  const regular = await inspectVaultFont(wrap(fontTables(400), "ttf"), unavailableWoff2);
  const bold = await inspectVaultFont(wrap(fontTables(700), "ttf"), unavailableWoff2);
  assert.equal(regular.postScriptName, bold.postScriptName);
  assert.notEqual(localFontIdentity(regular), localFontIdentity(bold));
  assert.equal(localFontIdentity(regular), localFontIdentity(await inspectVaultFont(wrap(fontTables(400), "ttf"), unavailableWoff2)));
  assert.deepEqual(regular.metrics, { unitsPerEm: 1000, ascender: 800, descender: -200, lineHeight: 1 });
  assert.equal(regular.lineGap, 150);
});

test("WOFF reads compressed metadata and unsupported collections and malformed bounds fail closed", async (t) => {
  const harness = sourceHarness();
  t.after(() => harness.close());
  const { inspectVaultFont } = await harness.importModule("src/utils/fontMetadata.ts");
  for (const container of ["woff", "otf"]) {
    const font = await inspectVaultFont(wrap(fontTables(200, true), container), unavailableWoff2);
    assert.equal(font.weight, 200);
    assert.equal(font.metrics.ascender, 800);
    assert.equal(font.axes[0].default, 400);
    assert.deepEqual(font.namedInstances, ["Fixture Weight"]);
  }
  const bytes = wrap(fontTables(400), "woff");
  new DataView(bytes).setUint32(48, bytes.byteLength + 1);
  await assert.rejects(inspectVaultFont(bytes, unavailableWoff2), /bounds/);
  await assert.rejects(inspectVaultFont(exactBuffer(Buffer.from("ttcf\0\0\0\0\0\0\0\0")), unavailableWoff2), /collection/);
  const real = await readFile(new URL("../../tests/fixtures/local-font-zero-height.otf", import.meta.url));
  const font = await inspectVaultFont(exactBuffer(real), unavailableWoff2);
  assert.equal(font.metrics, null);
});

test("managed vault font paths repair by fingerprint while local aliases stay stable", async (t) => {
  const harness = sourceHarness({obsidian: {normalizePath: (path) => path}});
  t.after(() => harness.close());
  const { VaultFontRegistry } = await harness.importModule("src/core/managers/VaultFontRegistry.ts");
  const bytes = exactBuffer(Buffer.from("font bytes"));
  const supplied = exactBuffer(Buffer.from("other font"));
  const fingerprint = Buffer.from(await crypto.subtle.digest("SHA-256", bytes)).toString("hex");
  const fileAt = (path) => ({path, extension: "ttf", stat: {size: bytes.byteLength}});
  const destination = fileAt("Excalidraw/Fonts/Local/Fixture.ttf");
  const collision = fileAt("Excalidraw/Fonts/Local/Collision.ttf");
  const makeEntry = (name, source = "local") => {
    const path = "Old/" + name + ".ttf";
    return {id: "provider:" + name, source, aliases: [path], assets: [{path, fingerprint, size: bytes.byteLength}]};
  };
  const entry = makeEntry("Fixture");
  const incorrect = makeEntry("Collision");
  const google = makeEntry("Fixture", "google");
  let saved = 0;
  const settings = {folder: "Excalidraw", userFonts: {registry: [entry, incorrect, google],
    legacyIdentity: entry.id, offered: [entry.id], favorites: [entry.id]}};
  const files = new Map([[collision.path, collision]]);
  let actual = destination;
  const registry = new VaultFontRegistry({
    settings,
    saveSettings: async () => { saved++; },
    app: {vault: {getFileByPath: (path) => files.get(path), getFiles: () => [...files.values()],
      readBinary: async (file) => file === actual ? bytes : supplied}},
  }, unavailableWoff2);
  assert.equal(await registry.reconcileManagedLocalPaths(), false);
  assert.equal(saved, 0);
  files.set(destination.path, destination);
  assert.equal(await registry.reconcileManagedLocalPaths(destination.path), true);
  assert.equal(entry.assets[0].path, destination.path);
  assert.deepEqual(entry.aliases, ["Old/Fixture.ttf"]);
  assert.equal(settings.userFonts.legacyIdentity, entry.id);
  assert.deepEqual(settings.userFonts.offered, [entry.id]);
  assert.deepEqual(settings.userFonts.favorites, [entry.id]);
  assert.equal(incorrect.assets[0].path, "Old/Collision.ttf");
  assert.equal(google.assets[0].path, "Old/Fixture.ttf");
  assert.equal(await registry.reconcileManagedLocalPaths(), false);
  assert.equal(saved, 1);
  files.delete(destination.path);
  assert.equal(await registry.reconcileMovedLocalFiles(), false, "same-size collisions cannot relink a font");
  actual = fileAt("Other folder/Renamed font.ttf");
  files.set(actual.path, actual);
  assert.equal(await registry.reconcileMovedLocalFiles(), true, "opening management revisits paths previously looked up");
  assert.equal(entry.assets[0].path, actual.path);
  assert.deepEqual(entry.aliases, ["Old/Fixture.ttf"]);
  assert.equal(google.assets[0].path, "Old/Fixture.ttf");
  assert.deepEqual(settings.userFonts.offered, [entry.id]);
});

test("hidden vault font moves do not register files and a name conflict leaves only that move pending", async (t) => {
  const harness = sourceHarness({
    obsidian: {normalizePath: (path) => path, TFile: class {}, Notice: class {}, requestUrl: () => {}},
    "src/constants/constants": {CJK_STYLE_ID: "", DEVICE: {}},
    "src/lang/helpers": {t: (key) => key},
    "src/utils/CJKLoader": {getXiaolaiSubsets() {}, matchesCJKRange() {}, preloadXiaolaiSubsets() {}},
    "src/utils/embeddedAssetUtils": {getVaultFontDataURL() {}},
    "src/utils/fontMetrics": {getFontMetrics() {}},
    "src/utils/coreUtils": {getDataURL() {}, errorlog() {}},
  });
  t.after(() => harness.close());
  const {FontManager} = await harness.importModule("src/core/managers/FontManager.ts");
  const bytes = wrap(fontTables(400, true), "ttf");
  const folder = "Excalidraw/Fonts/Local";
  const paths = new Map();
  for (const path of ["Elsewhere/Variable.ttf", "Elsewhere/Conflict.ttf", folder + "/Conflict.ttf"]) {
    paths.set(path, {path, name: path.split("/").pop(), extension: "ttf", stat: {size: bytes.byteLength, mtime: 1}});
  }
  const vault = {
    on() {},
    adapter: {exists: async (path) => folder === path || folder.startsWith(path + "/") || paths.has(path)},
    getFileByPath: (path) => paths.get(path),
    readBinary: async () => bytes,
  };
  const renameFile = async (file, path) => {
    assert.ok(!paths.has(path), "a move must not replace an existing file");
    paths.delete(file.path);
    file.path = path;
    paths.set(path, file);
  };
  const manager = new FontManager({
    app: {vault, fileManager: {renameFile}, loadLocalStorage: () => null}, settings: {folder: "Excalidraw"},
    registerEvent() {}, async saveSettings() {},
  }, () => {});
  const conflict = "Elsewhere/Conflict.ttf";
  const variable = "Elsewhere/Variable.ttf";
  const changes = new Map([[variable, {path: variable, move: true}], [conflict, {path: conflict, move: true}]]);
  const originalDestination = paths.get(folder + "/Conflict.ttf");
  const failures = await manager.applyVaultFontChanges(changes);
  assert.equal(paths.has(variable), false, "moving a hidden variable font must not require picker registration");
  assert.ok(paths.has(folder + "/Variable.ttf"));
  assert.deepEqual(manager.registry.settings.registry, []);
  assert.deepEqual(failures, [{key: conflict, path: conflict, reason: "FONT_VAULT_MOVE_CONFLICT"}]);
  assert.equal(paths.get(folder + "/Conflict.ttf"), originalDestination);
  assert.ok(paths.has(conflict));
  paths.delete(folder + "/Conflict.ttf");
  assert.deepEqual(await manager.applyVaultFontChanges(new Map([[conflict, changes.get(conflict)]])), []);
  assert.ok(paths.has(folder + "/Conflict.ttf"));
});

test("Google CSS only accepts the corresponding regular face and a validated subset URL", async (t) => {
  const harness = sourceHarness({
    obsidian: { normalizePath: (path) => path, requestUrl: async () => { throw Error("Unexpected catalog request"); } },
    "src/utils/coreUtils": { getDataURL: async () => "" },
    "src/lang/helpers": { t: (key) => key },
  });
  t.after(() => harness.close());
  const { parseGoogleRegularFaces } = await harness.importModule("src/core/managers/GoogleVaultFonts.ts");
  const face = (url, weight = 400) =>
    `@font-face { font-family: 'Fixture Sans'; font-style: normal; font-weight: ${weight};
    src: url(${url}) format('woff2'); unicode-range: U+0-FF; }`;
  const valid = "https://fonts.gstatic.com/s/fixturesans/v1/ok.woff2";
  assert.deepEqual(parseGoogleRegularFaces(face(valid), "Fixture Sans"), [{ uri: valid, unicodeRange: "U+0-FF" }]);
  assert.throws(() => parseGoogleRegularFaces(face(valid, 300), "Fixture Sans"), /No usable/);
  assert.throws(() => parseGoogleRegularFaces(face(valid.replace("fonts.gstatic.com", "fonts.gstatic.com.attacker.test")), "Fixture Sans"), /No usable/);
  assert.throws(() => parseGoogleRegularFaces(face(valid).replace("U+0-FF", "U+12FFFF"), "Fixture Sans"), /No usable/);
});

test("system fonts keep device consent separate from picker visibility and load exact faces lazily", async (t) => {
  const harness = sourceHarness({obsidian: {normalizePath: path => path},
    "src/utils/coreUtils": {getDataURL: async (_, mime) => `data:${mime};base64,AA==`},
    "src/lang/helpers": {t: key => key}});
  t.after(() => harness.close());
  const {SystemFonts} = await harness.importModule("src/core/managers/SystemFonts.ts");
  let saved, queries = 0, reads = 0;
  const regular = {postscriptName: "FixtureSans-Face", fullName: "Fixture Sans", family: "Fixture Sans", style: "Regular"};
  const bold = {postscriptName: "FixtureSans-Bold", fullName: "Fixture Sans Bold", family: "Fixture Sans", style: "Bold"};
  const font = (face, weight, flags) => ({...face, blob: async () => {
    reads++;
    const tables = fontTables(weight);
    const original = Buffer.from(regular.postscriptName, "utf16le").swap16();
    Buffer.from(face.postscriptName, "utf16le").swap16().copy(tables.name, tables.name.indexOf(original));
    tables["OS/2"].writeUInt16BE(flags, 8);
    return new Blob([wrap(tables, "ttf")]);
  }});
  const permission = Object.assign(new EventTarget(), {state: "prompt"});
  let faces = [font(regular, 400, 0), font(bold, 700, 2)];
  const owner = Object.assign(new EventTarget(), {navigator: {permissions: {query: async () => permission}}, queryLocalFonts: async () => {
    queries++;
    if (permission.state === "denied") throw new DOMException("Denied", "NotAllowedError");
    return faces;
  }});
  const invalidations = [];
  const open = (onChanged = () => {}) => new SystemFonts({loadLocalStorage: () => saved, saveLocalStorage: (_, value) => { saved = value; }},
    () => owner, unavailableWoff2, () => Error("unavailable"), names => {
      invalidations.push(names);
      onChanged();
    });
  const listed = system => system.provider().availableFonts.map(({id}) => id);
  const system = open();
  t.after(() => system.destroy());
  assert.equal(system.supported({}), false);
  await assert.rejects(system.resolve(regular.postscriptName), /unavailable/);
  assert.equal(queries, 0);
  permission.state = "denied";
  await system.requestAccess(owner);
  assert.equal(system.status, "denied");
  assert.equal(saved, undefined);
  permission.state = "granted";
  await system.requestAccess(owner);
  assert.equal(system.status, "ready");
  assert.deepEqual(saved, {consent: true, shown: true, embed: false, pickerFaces: []});
  const signal = new AbortController().signal;
  assert.deepEqual((await system.provider().search("fixture", {signal})).fonts, []);
  assert.deepEqual(listed(system), []);
  assert.deepEqual((await system.pickerChoices(owner)).map(({shown}) => shown), [false, false]);
  saved.futurePreference = "preserved";
  system.setPickerChoices(new Map([[regular.postscriptName, true]]));
  assert.deepEqual(listed(system), [regular.postscriptName]);
  assert.deepEqual((await system.provider().search("bold", {signal})).fonts, []);
  assert.deepEqual((await system.pickerChoices(owner)).map(({shown}) => shown), [false, true]);
  assert.equal(saved.futurePreference, "preserved");
  assert.equal(reads, 0);
  const [first, second] = await Promise.all([system.resolve(regular.postscriptName), system.resolve(regular.postscriptName)]);
  assert.equal(first, second);
  assert.equal(reads, 1);
  await system.resolve(bold.postscriptName);
  assert.equal(system.exportFace(bold.postscriptName).weight, 700);
  assert.equal(system.canEmbed(regular.postscriptName), false);
  system.setEmbedding(true);
  assert.equal(system.canEmbed(regular.postscriptName), true);
  assert.equal(system.canEmbed(bold.postscriptName), false);
  system.setShown(false);
  assert.deepEqual(listed(system), []);
  assert.equal((await system.resolve(bold.postscriptName)).label, "Fixture Sans Bold");
  const reopened = open();
  t.after(() => reopened.destroy());
  assert.equal(queries, 2);
  assert.equal(reopened.shown, false);
  assert.ok(await reopened.resolve(regular.postscriptName));
  assert.equal(queries, 3);
  reopened.setShown(true);
  assert.deepEqual(listed(reopened), [regular.postscriptName]);
  faces = [];
  await reopened.requestAccess(owner);
  assert.equal(reopened.status, "empty");
  await assert.rejects(reopened.resolve(regular.postscriptName), /unavailable/);
  faces = [font(regular, 400, 0)];
  await reopened.requestAccess(owner);
  assert.ok(await reopened.resolve(regular.postscriptName));
  permission.state = "denied";
  permission.dispatchEvent(new Event("change"));
  assert.ok(invalidations.some(names => names?.includes(regular.postscriptName)));
  assert.equal(reopened.canEmbed(regular.postscriptName), false);
  await assert.rejects(reopened.resolve(regular.postscriptName), /unavailable/);
  reopened.disconnect();
  assert.deepEqual(saved, {consent: false, shown: false, embed: false, pickerFaces: [], futurePreference: "preserved"});
  saved = {consent: true, shown: true, embed: false};
  permission.state = "granted";
  const withoutSelections = open();
  t.after(() => withoutSelections.destroy());
  assert.deepEqual(listed(withoutSelections), []);
  assert.equal((await withoutSelections.pickerChoices(owner))[0]?.shown, false);
  saved.pickerFaces = [regular.postscriptName];
  const refreshed = Promise.withResolvers();
  const coldPicker = open(refreshed.resolve);
  t.after(() => coldPicker.destroy());
  const before = reads;
  assert.deepEqual(listed(coldPicker), []);
  await refreshed.promise;
  assert.deepEqual(listed(coldPicker), [regular.postscriptName]);
  assert.equal(reads, before, "the base list reads only face names");
});

async function permissionFixture(t) {
  const graph = sourceHarness({obsidian: {normalizePath: path => path},
    "src/utils/coreUtils": {getDataURL() { throw Error("Unexpected font read"); }}});
  t.after(() => graph.close());
  const {SystemFonts} = await graph.importModule("src/core/managers/SystemFonts.ts");
  const writes = [], lateCalls = [];
  const createWindow = () => {
    const owner = Object.assign(new EventTarget(), {
      closed: false,
      queryLocalFonts: async () => [{postscriptName: "Example", fullName: "Example", family: "Example", blob() {}}],
    });
    const permission = Object.assign(new EventTarget(), {state: "granted"});
    owner.navigator = {permissions: {query: async () => {
      if (owner.closed) lateCalls.push("query");
      return permission;
    }}};
    for (const method of ["addEventListener", "removeEventListener"]) {
      const original = permission[method].bind(permission);
      permission[method] = (...args) => {
        if (owner.closed) lateCalls.push(method);
        else original(...args);
      };
    }
    return {owner, permission, listeners: () => [
      getEventListeners(owner, "pagehide").length, getEventListeners(permission, "change").length,
    ]};
  };
  const main = createWindow(), settings = createWindow();
  const manager = new SystemFonts({loadLocalStorage: () => undefined, saveLocalStorage: (_, value) => writes.push(value)},
    () => main.owner, unavailableWoff2, () => Error("Not available"), () => {});
  t.after(() => manager.destroy());
  return {manager, main, settings, writes, lateCalls};
}

test("closing detached Settings retires its system font listener before disconnect or unload", async (t) => {
  const {manager, settings, writes, lateCalls} = await permissionFixture(t);
  await manager.requestAccess(settings.owner);
  settings.owner.dispatchEvent(new Event("pagehide"));
  assert.deepEqual(settings.listeners(), [0, 0]);
  settings.owner.closed = true;
  assert.equal(manager.status, "ready");
  assert.equal(manager.hasConsent, true);
  assert.equal(writes.length, 1);
  manager.disconnect();
  manager.destroy();
  assert.deepEqual(lateCalls, []);
});

test("refresh transfers system font revocation to the live owner until disconnect or unload", async (t) => {
  const {manager, settings, main} = await permissionFixture(t);
  await manager.requestAccess(settings.owner);
  await manager.requestAccess(main.owner);
  assert.deepEqual(settings.listeners(), [0, 0]);
  settings.owner.dispatchEvent(new Event("pagehide"));
  settings.permission.state = "denied";
  settings.permission.dispatchEvent(new Event("change"));
  assert.equal(manager.status, "ready");
  main.permission.state = "denied";
  main.permission.dispatchEvent(new Event("change"));
  assert.equal(manager.status, "denied");
  manager.disconnect();
  assert.deepEqual(main.listeners(), [0, 0]);
  main.permission.state = "granted";
  await manager.requestAccess(main.owner);
  assert.deepEqual(main.listeners(), [1, 1]);
  manager.destroy();
  assert.deepEqual(main.listeners(), [0, 0]);
});

test("disconnect never touches a disposed system font renderer when pagehide was missed", async (t) => {
  const {manager, settings, main, lateCalls} = await permissionFixture(t);
  await manager.requestAccess(settings.owner);
  settings.owner.closed = true;
  manager.disconnect();
  await manager.requestAccess(main.owner);
  settings.owner.dispatchEvent(new Event("pagehide"));
  settings.permission.state = "denied";
  settings.permission.dispatchEvent(new Event("change"));
  assert.equal(manager.status, "ready");
  manager.destroy();
  assert.deepEqual(main.listeners(), [0, 0]);
  assert.deepEqual(lateCalls, []);
});

for (const stage of ["enumeration", "permission"]) {
  test("system font " + stage + " finishing after Settings closes cannot attach a listener or grant consent", async (t) => {
    const {manager, settings, main, writes, lateCalls} = await permissionFixture(t);
    const started = Promise.withResolvers(), release = Promise.withResolvers();
    const delay = () => { started.resolve(); return release.promise; };
    if (stage === "enumeration") settings.owner.queryLocalFonts = delay;
    else settings.owner.navigator.permissions.query = delay;
    const pending = manager.requestAccess(settings.owner);
    await started.promise;
    settings.owner.closed = true;
    release.resolve(stage === "enumeration" ? [] : settings.permission);
    await pending;
    assert.deepEqual(lateCalls, []);
    assert.deepEqual(writes, []);
    assert.equal(manager.status, "idle");
    await manager.requestAccess(main.owner);
    assert.equal(manager.status, "ready");
  });
}

test("a named system face keeps its variable coordinates in chooser previews and drawing registration", async (t) => {
  const graph = sourceHarness({obsidian: {normalizePath: path => path},
    "src/utils/coreUtils": {getDataURL: async (_, mime) => `data:${mime};base64,AA==`}});
  t.after(() => graph.close());
  const {SystemFonts} = await graph.importModule("src/core/managers/SystemFonts.ts");
  const base = {postscriptName: "FixtureSans-Face", fullName: "Fixture Sans", family: "Fixture Sans", style: "Regular",
    blob: async () => new Blob([wrap(fontTables(400, true), "ttf")])};
  const instance = {...base, postscriptName: "FixtureSans-Weight", fullName: "Fixture Sans Fixture Weight",
    style: "Fixture Weight", blob: async () => { throw Error("The browser exposes an instance only through its base file"); }};
  let settingsClosed = false;
  const settings = {navigator: {}, queryLocalFonts: async () => [base, instance].map(font => ({
    ...font,
    blob: async () => {
      assert.equal(settingsClosed, false, "used a font handle from a closed settings window");
      return font.blob();
    },
  }))};
  const queried = [];
  const owner = {navigator: {permissions: {query: async () => ({state: "granted"})}},
    queryLocalFonts: async ({postscriptNames}) => {
      queried.push(...postscriptNames);
      return [base, instance].filter(font => postscriptNames.includes(font.postscriptName));
    }};
  const manager = new SystemFonts({loadLocalStorage: () => undefined, saveLocalStorage() {}}, () => owner,
    unavailableWoff2, () => Error("Not available"), () => {});
  t.after(() => manager.destroy());
  await manager.requestAccess(settings);
  const preview = await manager.preview(instance.postscriptName, settings);
  settingsClosed = true;
  const definition = await manager.resolve(instance.postscriptName);
  assert.equal(definition.label, instance.fullName);
  assert.equal(definition.fontFaces[0].descriptors.variationSettings, '"wght" 700');
  assert.deepEqual(preview.descriptors, definition.fontFaces[0].descriptors);
  assert.deepEqual(queried, [instance.postscriptName, base.postscriptName]);
  assert.equal(manager.exportFace(instance.postscriptName).weight, 700);
  manager.setEmbedding(true);
  assert.equal(manager.canEmbed(instance.postscriptName), false);
});

test("system collections select the requested PostScript face and rebase its tables", async (t) => {
  const graph = sourceHarness();
  t.after(() => graph.close());
  const {prepareSystemFont, inspectVaultFont} = await graph.importModule("src/utils/fontMetadata.ts");
  const regular = Buffer.from(wrap(fontTables(400), "ttf"));
  const bold = Buffer.from(wrap(fontTables(700, false, "FixtureSans-Bold"), "ttf"));
  const header = Buffer.alloc(20);
  header.write("ttcf");
  header.writeUInt32BE(0x00010000, 4);
  header.writeUInt32BE(2, 8);
  let offset = header.length;
  for (const [index, font] of [regular, bold].entries()) {
    header.writeUInt32BE(offset, 12 + 4 * index);
    for (let table = 0; table < font.readUInt16BE(4); table++) {
      const location = 12 + 16 * table + 8;
      font.writeUInt32BE(font.readUInt32BE(location) + offset, location);
    }
    offset += font.length;
  }
  const collection = exactBuffer(Buffer.concat([header, regular, bold]));
  const face = {postscriptName: "FixtureSans-Bold", fullName: "Fixture Sans Bold", family: "Fixture Sans", style: "Bold"};
  const selected = await prepareSystemFont(collection, face, unavailableWoff2);
  const faceMetadata = await inspectVaultFont(selected.bytes, unavailableWoff2);
  assert.equal(faceMetadata.postScriptName, face.postscriptName);
  assert.equal(faceMetadata.weight, 700);
  assert.equal(selected.embeddable, false);
  await assert.rejects(prepareSystemFont(collection, {...face, postscriptName: "Unknown"}, unavailableWoff2), /No matching/);
});

test("system font settings ask for acknowledgment before discovery and offer the same disclosure from Info", async (t) => {
  const {Element, document, window} = embedTestDOM();
  Element.prototype.addEventListener = function (event, listener) { this.events.set(event, [listener]); };
  const dialogDocument = {defaultView: {name: "dialog window"}};
  class Modal {
    modalEl = new Element();
    contentEl = new Element();
    constructor() { this.modalEl.ownerDocument = dialogDocument; }
    setTitle(title) { this.title = title; }
    close() { this.closed = true; }
  }
  class Setting {
    constructor(container) { this.controls = container.createDiv(); this.descEl = container.createEl("p"); }
    setName() { return this; }
    setDesc(text) { this.descEl.setText(text); return this; }
    addToggle() { return this; }
    addButton(build) {
      const el = this.controls.createEl("button");
      const button = {
        buttonEl: el,
        setButtonText(text) { el.setText(text); return this; },
        setDisabled(disabled) { el.disabled = disabled; return this; },
        onClick(click) { el.addEventListener("click", () => { if (!el.disabled) click(); }); return this; },
        setCta() { return this; }, setTooltip() { return this; }, setIcon() { return this; },
      };
      build(button);
      return this;
    }
  }
  const graph = sourceHarness({obsidian: {Modal, Setting}, "src/lang/helpers": {t: key => key}});
  t.after(() => graph.close());
  const {renderSystemFontSettings} = await graph.importModule("src/core/settings/SystemFontSettings.ts");
  const requested = [];
  const system = {
    hasConsent: false,
    status: "idle",
    supported: owner => owner === window,
    async requestAccess(owner) { requested.push(owner); this.hasConsent = true; this.status = "ready"; },
  };
  const host = new Element();
  assert.equal(host.ownerDocument, document);
  let modal;
  const allow = "FONT_SYSTEM_ALLOW";
  const byText = (root, text) => root.querySelectorAll("button").find(button => button.text === text);
  renderSystemFontSettings(host, {}, system, dialog => { modal = dialog; });
  assert.ok(!host.querySelectorAll("p").some(paragraph => paragraph.text === "FONT_SYSTEM_ACCESS_DESC"));
  byText(host, allow).fire("click");
  const confirm = () => byText(modal.contentEl, allow);
  assert.equal(confirm().disabled, true);
  confirm().fire("click");
  modal.close();
  assert.deepEqual(requested, []);
  byText(host, allow).fire("click");
  const texts = root => root.querySelectorAll("p").map(paragraph => paragraph.text).filter(Boolean);
  const disclosure = texts(modal.contentEl);
  assert.deepEqual(disclosure, ["FONT_SYSTEM_ACCESS_DESC", "FONT_SYSTEM_SHARING_DESC", "FONT_SYSTEM_SVG_DESC"]);
  const input = modal.contentEl.querySelector("input");
  input.checked = true;
  input.fire("change");
  assert.equal(confirm().disabled, false);
  confirm().fire("click");
  await Promise.resolve();
  assert.equal(modal.closed, true);
  assert.deepEqual(requested, [dialogDocument.defaultView]);
  const refresh = byText(host, "FONT_SYSTEM_REFRESH");
  const info = host.querySelectorAll("button").find(button => button.getAttribute("aria-label") === "FONT_SYSTEM_INFO");
  assert.equal(info.parentElement, refresh.parentElement);
  info.fire("click");
  assert.deepEqual(texts(modal.contentEl), disclosure);
  assert.equal(modal.contentEl.querySelector("input"), null);
  assert.equal(requested.length, 1);
});

test("SVGs preserve eligible system font data and use a real family name for unembedded faces", async (t) => {
  const harness = sourceHarness({obsidian: {normalizePath: path => path},
    "src/utils/coreUtils": {getDataURL() {}}, "src/lang/helpers": {t: key => key}});
  t.after(() => harness.close());
  const {applySystemFontSvgPolicy} = await harness.importModule("src/utils/systemFontSvg.ts");
  const {SYSTEM_FONT_PROVIDER} = await harness.importModule("src/core/managers/SystemFonts.ts");
  const entry = name => ({type: "text", fontFamily: `${SYSTEM_FONT_PROVIDER}:${name}`});
  const elements = [entry("fixture-regular"), entry("fixture-bold"), entry("fixture-missing")];
  const svg = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg"><defs><style class="style-fonts">
  @font-face { font-family: "xf-fixture-regular"; src: url(data:font/ttf;base64,eligible); }
  @font-face { font-family: "xf-fixture-bold"; src: url(data:font/ttf;base64,restricted); }
  @font-face { font-family: "other"; src: url(data:font/woff2;base64,unchanged); }
</style></defs><text font-family="xf-fixture-regular, sans-serif"/><text font-family="xf-fixture-bold, sans-serif"/>
<text font-family="xf-fixture-missing, sans-serif"/></svg>`, "image/svg+xml").documentElement;
  svg.querySelector = () => svg.getElementsByTagName("style")[0];
  svg.querySelectorAll = () => Array.from(svg.getElementsByTagName("text"));
  const fonts = {canEmbed: name => name !== "fixture-bold", exportFace: name => ({
    family: "Fixture Sans", fullName: name === "fixture-bold" ? "Fixture Sans Bold" : "Fixture Sans", weight: 700, italic: true,
  })};
  applySystemFontSvgPolicy(svg, elements, fonts, family => `xf-${family.split(":")[1]}, sans-serif`);
  const serialized = svg.toString();
  assert.match(serialized, /data:font\/ttf;base64,eligible/);
  assert.doesNotMatch(serialized, /base64,restricted|font-family="xf-fixture-(bold|missing)/);
  assert.match(serialized, /base64,unchanged/);
  const [regular, bold, missing] = svg.getElementsByTagName("text");
  assert.equal(regular.getAttribute("font-family"), "xf-fixture-regular, sans-serif");
  assert.equal(bold.getAttribute("font-family"), '"Fixture Sans Bold", "Fixture Sans", sans-serif');
  assert.equal(bold.getAttribute("font-weight"), "700");
  assert.equal(bold.getAttribute("font-style"), "italic");
  assert.equal(missing.getAttribute("font-family"), '"Fixture Sans", sans-serif');
});

test("Google resolves once per concurrent family and obeys offline, on-demand and cache policy", async (t) => {
  const harness = sourceHarness({
    obsidian: { normalizePath: (path) => path, requestUrl: async () => { throw Error("Unexpected catalog request"); } },
    "src/utils/coreUtils": { getDataURL: async () => "data:font/woff2;base64,AA==" },
    "src/lang/helpers": { t: (key) => key },
  });
  t.after(() => harness.close());
  const { GoogleVaultFonts } = await harness.importModule("src/core/managers/GoogleVaultFonts.ts");
  const font = Buffer.alloc(48);
  font.write("wOF2");
  font.writeUInt32BE(0x00010000, 4);
  font.writeUInt32BE(font.length, 8);
  const bytes = exactBuffer(font);
  const disk = new Map();
  const adapter = {
    stat: async () => null,
    exists: async (path) => disk.has(path),
    mkdir: async (path) => disk.set(path, null),
    read: async (path) => {
      if (!disk.has(path)) throw Error("missing");
      return disk.get(path);
    },
    write: async (path, data) => disk.set(path, data),
    writeBinary: async (path, data) => disk.set(path, data),
  };
  const settings = { network: "offline", setupComplete: false, registry: [], offered: [] };
  let settingsWrites = 0;
  const registry = {
    settings, folder: "Excalidraw/Fonts",
    getFile: (path) => disk.has(path),
    find: (id) => settings.registry.find((entry) => entry.id === id),
    readAsset: async ({path}) => disk.get(path),
    persist: async () => { settingsWrites++; },
  };
  const plugin = { app: { vault: {
    adapter,
    getFolderByPath: (path) => disk.has(path) && disk.get(path) === null,
    getFileByPath: (path) => disk.has(path) && disk.get(path) instanceof ArrayBuffer,
    createFolder: async (path) => disk.set(path, null),
    createBinary: async (path, data) => disk.set(path, data),
  } } };
  const css = "@font-face { font-family: 'Fixture Sans'; font-style: normal; font-weight: 400;" +
    " src: url(https://fonts.gstatic.com/s/fixturesans/v1/ok.woff2) format('woff2'); unicode-range: U+0-FF; }";
  const originalWindow = globalThis.window;
  globalThis.window = globalThis;
  t.after(() => { globalThis.window = originalWindow; });
  const request = t.mock.method(globalThis, "fetch", async (url) =>
    new Response(url.startsWith("https://fonts.googleapis.com/") ? css : bytes));
  const fresh = () => {
    const service = new GoogleVaultFonts(plugin, registry,
      async () => wrap(fontTables(400), "ttf"), () => Error("unavailable"), () => {});
    service.setCurated([{name: "Fixture Sans", kind: "normal"}]);
    return service;
  };
  const service = fresh();
  const picker = () => service.provider().availableFonts.map(({id}) => id);
  assert.deepEqual(picker(), []);
  assert.equal(service.provider().canPreloadPreview("Fixture Sans"), false);
  await assert.rejects(service.resolve("Fixture Sans"), /unavailable/);
  assert.equal(request.mock.callCount(), 0);
  settings.network = "on-demand";
  service.cancel();
  await assert.rejects(service.resolve("Fixture Sans"), /unavailable/);
  assert.equal(request.mock.callCount(), 0);
  settings.setupComplete = true;
  service.cancel();
  assert.deepEqual(picker(), ["Fixture Sans"]);
  settings.network = "manual";
  service.cancel();
  assert.deepEqual(picker(), []);
  await assert.rejects(service.resolve("Fixture Sans"), /unavailable/);
  assert.equal(request.mock.callCount(), 0);
  settings.network = "on-demand";
  service.cancel();
  const [first, second] = await Promise.all([service.resolve("Fixture Sans"), service.resolve("Fixture Sans")]);
  assert.equal(first, second);
  assert.equal(request.mock.callCount(), 2);
  assert.equal(disk.size, 0);
  settings.network = "cache";
  await service.resolve("Fixture Sans");
  assert.equal(request.mock.callCount(), 4);
  assert.equal(settings.registry[0].id, "google:Fixture Sans");
  assert.equal(settings.registry[0].assets[0].unicodeRange, "U+0-FF");
  const familyFolder = "Excalidraw/Fonts/Google Fonts/Fixture Sans";
  const asset = settings.registry[0].assets[0];
  assert.equal(asset.path, `${familyFolder}/${asset.fingerprint}.woff2`);
  assert.ok(disk.has(asset.path));
  assert.equal(JSON.parse(disk.get(`${familyFolder}/manifest.json`)).assets[0].path, asset.path);
  settings.registry.length = 0;
  settings.network = "offline";
  assert.deepEqual(picker(), []);
  const restarted = await fresh().resolve("Fixture Sans");
  assert.deepEqual(restarted.fontFaces, first.fontFaces);
  assert.deepEqual(picker(), ["Fixture Sans"]);
  assert.equal(request.mock.callCount(), 4);

  const cached = settings.registry[0];
  const [managed] = cached.assets;
  const trashed = [];
  const file = {path: managed.path, stat: {mtime: 1}};
  registry.getFile = (path) => disk.has(path) ? path === managed.path ? file : {path} : null;
  plugin.app.vault.readBinary = async ({path}) => disk.get(path);
  plugin.app.fileManager = { trashFile: async ({path}) => { trashed.push(path); disk.delete(path); } };
  const manager = fresh();
  assert.equal(manager.offlineState("Fixture Sans"), "stored");
  disk.set(managed.path, new ArrayBuffer(managed.size));
  await assert.rejects(manager.setOfflineStorage("Fixture Sans", false), /unavailable/);
  assert.deepEqual(trashed, []);
  disk.set(managed.path, bytes);
  await manager.setOfflineStorage("Fixture Sans", false);
  assert.deepEqual(trashed, [managed.path]);
  assert.equal(manager.offlineState("Fixture Sans"), "missing");
  assert.equal(settings.registry[0], cached);
  assert.equal(request.mock.callCount(), 4);
  settings.network = "manual";
  await manager.setOfflineStorage("Fixture Sans", true);
  assert.equal(manager.offlineState("Fixture Sans"), "stored");
  assert.equal(request.mock.callCount(), 5);
  settings.network = "offline";
  const syncedPath = "Excalidraw/Fonts/device-synced.woff2";
  cached.assets.push({ ...cached.assets[0], path: syncedPath, unicodeRange: "U+400-4FF" });
  const syncing = fresh();
  assert.equal((await syncing.resolve("Fixture Sans")).fontFaces.length, 1);
  assert.deepEqual(syncing.reconcileSyncedFile("unrelated.woff2"), []);
  disk.set(syncedPath, bytes);
  assert.deepEqual(syncing.reconcileSyncedFile(syncedPath), ["Fixture Sans"]);
  assert.equal((await syncing.resolve("Fixture Sans")).fontFaces.length, 2);
  assert.deepEqual(syncing.reconcileSyncedFile(syncedPath), []);
  assert.equal(syncing.offlineState("Fixture Sans"), "linked");
  await assert.rejects(syncing.setOfflineStorage("Fixture Sans", false), /unavailable/);
  assert.ok(disk.has(syncedPath));
  assert.ok(disk.has(managed.path));
  assert.equal(request.mock.callCount(), 5);

  const previous = registry.folder;
  registry.folder = "New fonts";
  for (const [path, data] of [...disk]) {
    if (!path.startsWith(previous + "/Google Fonts/")) continue;
    disk.set(registry.folder + path.slice(previous.length), data);
    disk.delete(path);
  }
  settings.registry.length = 0;
  const moved = fresh();
  const before = settingsWrites;
  await moved.resolve("Fixture Sans", false, false);
  assert.equal(settingsWrites, before);
  assert.equal(settings.registry[0].assets[0].path, registry.folder + managed.path.slice(previous.length));
  assert.equal(request.mock.callCount(), 5);
});

test("the broader Google catalog is refreshed explicitly and reopens offline from the vault", async (t) => {
  const url = "https://fonts.google.com/metadata/fonts";
  const row = (family) => ({family, popularity: 1, category: "Monospace",
    isOpenSource: true, isBrandFont: false, fonts: {400: {}}, subsets: ["japanese"]});
  const metadata = (family, category = "Monospace") => ")]}'\n" + JSON.stringify({
    familyMetadataList: [{...row(family), category}, {...row("Other Face"), fonts: {700: {}}}],
  });
  let response = metadata("Fixture Sans");
  let requests = 0;
  const harness = sourceHarness({
    obsidian: {
      normalizePath: (path) => path,
      requestUrl: async (options) => {
        assert.deepEqual(options, {url});
        requests++;
        return {status: 200, arrayBuffer: new TextEncoder().encode(response).buffer};
      },
    },
    "src/utils/coreUtils": { getDataURL: async () => "" },
    "src/lang/helpers": { t: (key) => key },
  });
  t.after(() => harness.close());
  const { GoogleVaultFonts } = await harness.importModule("src/core/managers/GoogleVaultFonts.ts");
  const files = new Map(), folders = new Set();
  const catalogPath = "Excalidraw/Fonts/Google Fonts/catalog.json";
  let mtime = 0;
  const adapter = {
    exists: async (path) => files.has(path) || folders.has(path),
    stat: async (path) => files.has(path) ? {type: "file", size: Buffer.byteLength(files.get(path)), mtime} : null,
    mkdir: async (path) => folders.add(path),
    read: async (path) => files.get(path),
    write: async (path, data) => { files.set(path, data); mtime++; },
    process: async (path, fn) => { files.set(path, fn(files.get(path))); mtime++; },
  };
  const settings = {network: "offline", registry: [], offered: []};
  const registry = {folder: "Excalidraw/Fonts", settings, find: () => undefined};
  const fresh = () => {
    const service = new GoogleVaultFonts({app: {vault: {adapter}}}, registry, unavailableWoff2,
      () => Error("unavailable"), () => {});
    service.setCurated([{name: "Curated Sans", kind: "normal"}]);
    return service;
  };
  const list = async (service) => {
    await service.loadCatalog();
    return service.families.map(({name}) => name);
  };
  const service = fresh();
  assert.deepEqual(await list(service), ["Curated Sans"]);
  await assert.rejects(service.refreshCatalog(), /unavailable/);
  assert.equal(requests, 0);
  settings.network = "on-demand";
  assert.deepEqual(await Promise.all([service.refreshCatalog(), service.refreshCatalog()]), ["updated", "updated"]);
  assert.equal(requests, 1);
  assert.deepEqual([...files.keys()], [catalogPath]);
  assert.equal(service.families[0].category, "monospace");
  assert.deepEqual(await list(service), ["Fixture Sans", "Curated Sans"]);
  assert.equal(service.provider().getKind("Fixture Sans"), "code");
  const savedStamp = mtime;
  assert.equal(await service.refreshCatalog(), "unchanged");
  assert.equal(mtime, savedStamp, "an up-to-date catalog is not rewritten");

  response = '{"invalid":true}';
  await assert.rejects(service.refreshCatalog(), /Unexpected/);
  assert.deepEqual(await list(service), ["Fixture Sans", "Curated Sans"]);
  response = metadata("New Sans", "Sans Serif");
  await service.refreshCatalog();
  settings.network = "offline";
  const reopened = fresh();
  assert.deepEqual(await list(reopened), ["New Sans", "Curated Sans"]);
  assert.equal(reopened.families[0].category, "sans-serif");
  assert.equal(requests, 4);
});

test("Google chooser previews request only catalog name glyphs and never install fonts", async (t) => {
  const harness = sourceHarness({
    obsidian: { normalizePath: (path) => path, requestUrl: async () => { throw Error("Unexpected catalog request"); } },
    "src/utils/coreUtils": { getDataURL: async () => { throw Error("Unexpected registration"); } },
    "src/lang/helpers": { t: (key) => key },
  });
  t.after(() => harness.close());
  const { GoogleVaultFonts } = await harness.importModule("src/core/managers/GoogleVaultFonts.ts");
  const family = "Fixture Sans";
  const catalog = JSON.stringify({version: 1, families: [[family, "normal", ""]]});
  const settings = {network: "offline", setupComplete: true, registry: [], offered: []};
  const registry = {folder: "Excalidraw/Fonts", settings};
  const adapter = {
    stat: async () => ({type: "file", mtime: 1, size: catalog.length}),
    read: async () => catalog,
  };
  const service = new GoogleVaultFonts({app: {vault: {adapter}}}, registry, unavailableWoff2,
    () => Error("unavailable"), () => { throw Error("Unexpected registry change"); });
  await service.loadCatalog();
  const realWindow = globalThis.window;
  globalThis.window = globalThis;
  t.after(() => { globalThis.window = realWindow; });
  const bytes = Buffer.alloc(48);
  bytes.write("wOF2");
  const previewURL = "https://fonts.gstatic.com/l/font?kit=fixture-sans&skey=123abc&v=v1";
  let binaryURL = previewURL;
  let oversized = false;
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "omit");
    const parsed = new URL(url);
    if (parsed.origin === "https://fonts.googleapis.com") {
      assert.deepEqual([...parsed.searchParams], [["family", family + ":wght@400"], ["text", family]]);
      return new Response(`@font-face { font-family: '${family}'; font-style: normal; font-weight: 400;
        src: url(${binaryURL}) format('woff2'); }`);
    }
    assert.equal(url, previewURL);
    return new Response(oversized ? Buffer.alloc(24 * 1024 + 1) : bytes);
  });
  const abort = new AbortController();
  await assert.rejects(service.preview(family, abort.signal), /unavailable/);
  settings.network = "manual";
  await assert.rejects(service.preview("query contents", abort.signal), /unavailable/);
  assert.equal(fetch.mock.callCount(), 0);
  for (const mode of ["manual", "on-demand", "cache"]) {
    settings.network = mode;
    assert.deepEqual(await service.preview(family, abort.signal), exactBuffer(bytes));
  }
  assert.equal(fetch.mock.callCount(), 6);
  assert.deepEqual(settings.registry, []);
  assert.deepEqual(settings.offered, []);
  binaryURL = previewURL.replace("fonts.gstatic.com", "fonts.gstatic.com.invalid");
  await assert.rejects(service.preview(family, abort.signal), /No usable/);
  assert.equal(fetch.mock.callCount(), 7);
  binaryURL = previewURL;
  oversized = true;
  await assert.rejects(service.preview(family, abort.signal), /unavailable/);
  assert.equal(fetch.mock.callCount(), 9);
  abort.abort();
  await assert.rejects(service.preview(family, abort.signal), /unavailable/);
  assert.equal(fetch.mock.callCount(), 9);
});
