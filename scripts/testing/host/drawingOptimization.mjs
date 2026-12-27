/** Bound labels, shared PNG references, clean saves and legacy drawing repair. */
import assert from "node:assert/strict";
import { sha256 } from "../contracts.mjs";
import { drawingMarkdown, scene, transparentPNG } from "../fixtures.mjs";
import { runInAppTask } from "./inAppTask.mjs";

export async function runDrawingOptimizationScenario({ cli, drawingPath }) {
  assert.ok(drawingPath.startsWith("__excalidraw_cli_smoke_"));
  const prefix = drawingPath.replace(/\.(excalidraw\.md|excalidraw|md)$/, "") + "_drawing";
  const asset = prefix + "/pattern.png", fileId = "0123456789abcdef0123456789abcdef01234567";
  const fixture = scene(1), [box] = fixture.elements;
  Object.assign(box, {
    id: "shape001", width: 200, height: 100, backgroundColor: "#ff0000",
    boundElements: [{ id: "label001", type: "text" }],
  });
  fixture.elements.push({
    ...box, type: "text", id: "label001", index: "a1", boundElements: null, containerId: box.id,
    text: "Bound", originalText: "Bound", rawText: "Bound", x: 70, y: 38, width: 60, height: 25,
    fontSize: 20, fontFamily: 1, lineHeight: 1.25, autoResize: true,
    textAlign: "center", verticalAlign: "middle", backgroundColor: "transparent",
  });
  const legacy = JSON.stringify(fixture);
  for (const i of [2, 3]) fixture.elements.push({
    ...box, type: "image", id: "image00" + i, index: "a" + i, fileId, boundElements: null,
    x: (i - 2) * 90, y: 130, width: 80, height: 40, status: "saved", scale: [1, 1],
    backgroundColor: "transparent", strokeColor: "transparent", crop: null,
  });
  fixture.elements[0].link = "[[Destination]]";
  const mixed = drawingMarkdown(fixture, true).replace("## Text Elements\n\n",
    "## Text Elements\nBound ^label001\n\n## Element Links\nshape001: [[Destination]]\n\n## Embedded Files\n" + fileId + ": [[" + asset + "]]\n\n");
  const png = transparentPNG();
  const result = await runInAppTask({
    cli, execute: exerciseDrawings, args: [prefix, asset, fileId, png.toString("base64"), mixed, legacy],
    timeoutMs: 150000, cleanupMs: 60000,
  });
  return { id: "drawing-optimization", status: "passed", fixtureHashes: [mixed, legacy, png].map(value => sha256(value)), ...result };
}

async function exerciseDrawings(c, prefix, asset, fileId, png, mixed, legacy) {
  const plugin = app.plugins.plugins["obsidian-excalidraw-plugin"], previous = app.workspace.activeLeaf;
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const owned = new Set();
  let leaf, db;
  const close = async () => {
    if (!leaf) return;
    const old = leaf.view;
    await leaf.setViewState({ type: "empty", state: {} });
    leaf.detach();
    leaf = null;
    await c.waitForCleanup(() => !old.excalidrawAPI, "editor retirement");
  };
  check(prefix.startsWith("__excalidraw_cli_smoke_") && !prefix.includes("/"), "Invalid fixture prefix");
  const folder = await app.vault.createFolder(prefix);
  c.defer(async () => {
    try {
      await close();
      if (previous?.view.containerEl.isConnected) app.workspace.setActiveLeaf(previous, { focus: true });
      check(folder.path === prefix && app.vault.getFolderByPath(prefix) === folder, "Fixture ownership changed");
      await app.vault.delete(folder, true);
      if (db) {
        const tx = db.transaction("drawingBAK", "readwrite");
        for (const path of owned) tx.objectStore("drawingBAK").delete(path);
        await new Promise((resolve, reject) => {
          tx.oncomplete = resolve;
          tx.onabort = tx.onerror = () => reject(tx.error);
        });
      }
    } finally { db?.close(); }
  });
  await app.vault.createBinary(asset, Uint8Array.from(atob(png), ch => ch.charCodeAt(0)).buffer);
  const name = "Excalidraw " + app.appId;
  check((await indexedDB.databases()).some(entry => entry.name === name), "Backup DB missing");
  const request = req => new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  db = await request(indexedDB.open(name));
  for (const [kind, data] of [["mixed", mixed], ["bound-legacy", legacy]]) {
    await c.case("native:drawing-" + kind + "-roundtrip", ["P02", "P07"], async () => {
      const isMixed = kind === "mixed";
      const file = await app.vault.create(prefix + (isMixed ? "/Mixed.excalidraw.md" : "/Bound.excalidraw"), data);
      owned.add(file.path);
      await c.waitFor(() => plugin.isExcalidrawFile(file), "drawing classification");
      const open = async () => {
        leaf = app.workspace.getLeaf("tab");
        await leaf.openFile(file);
        await c.waitFor(() => leaf.view.file === file && leaf.view.isLoaded && leaf.view.excalidrawAPI &&
          !leaf.view.semaphores.justLoaded && !leaf.view.isClosingOrMigrating() &&
          (!isMixed || leaf.view.excalidrawAPI.getFiles()[fileId]?.dataURL) && !leaf.view.isPersistenceBusy(), "ready drawing");
        return leaf.view;
      };
      const verify = (elements, width) => {
        check(elements.map(el => el.id).join(",") === (isMixed ? "shape001,label001,image002,image003" : "shape001,label001"), "Layer order differs");
        const [box, label] = elements;
        check(box.width === width && box.customData?.retainedUnknown?.value === 0, "Edit or custom data lost");
        check(label.containerId === box.id && label.text === "Bound" &&
          box.boundElements?.some(el => el.type === "text" && el.id === label.id), "Label binding differs");
        if (isMixed) check(box.link === "[[Destination]]" && elements.slice(2).every(el => el.fileId === fileId), "Link or shared asset differs");
      };
      const view = await open(), api = view.excalidrawAPI;
      verify(api.getSceneElements(), 200);
      api.updateScene({
        elements: api.getSceneElements().map((el, i) => i ? el : { ...el, width: 225, version: el.version + 1, versionNonce: el.versionNonce + 1 }),
        captureUpdate: "IMMEDIATELY", forceFlushSync: true,
      });
      await c.waitFor(() => view.isDirty(), "dirty edit");
      const receipt = await view.saveWithOutcome();
      check(receipt.status === "persisted" && receipt.acknowledgedRevision !== null, "Write not acknowledged");
      const bytes = await app.vault.read(file);
      if (isMixed) check(bytes.includes("User Markdown retained.") && bytes.includes(fileId + ": [[") &&
        bytes.includes("shape001: [[Destination]]"), "Source Markdown lost");
      verify((await plugin.ea.getSceneFromFile(file)).elements, 225);
      await c.waitFor(async () => await request(db.transaction("drawingBAK").objectStore("drawingBAK").get(file.path)) === bytes, "exact backup bytes");
      check(!view.isDirty(), "Dirty after write");
      await view.save();
      check(await app.vault.read(file) === bytes, "Clean save changed disk");
      await close();
      const reopened = await open(), scene = reopened.getScene();
      verify(scene.elements, 225);
      check(scene.appState.viewBackgroundColor === "#ffffff", "Reopened background differs");
      check(Object.keys(scene.files).join(",") === (isMixed ? fileId : ""), "Reopened file selection differs");
      const ea = plugin.ea.getAPI(reopened);
      try {
        ea.copyViewElementsToEAforEditing(scene.elements, true);
        const svg = await ea.createSVG(undefined, false, undefined, undefined, "light", 10);
        check(svg.querySelector("text")?.textContent.includes("Bound") && (!isMixed || svg.querySelector("image")), "Incomplete SVG");
        const blob = await ea.createPNG(undefined, 1, undefined, undefined, "light", 10);
        const url = URL.createObjectURL(blob), image = new Image();
        try {
          image.src = url;
          await image.decode();
          check(blob.type === "image/png" && image.naturalWidth >= 225 && image.naturalHeight >= (isMixed ? 170 : 100), "Incomplete PNG");
          const canvas = createFragment().createEl("canvas");
          canvas.width = canvas.height = 32;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0, 32, 32);
          const pixels = ctx.getImageData(0, 0, 32, 32).data;
          let red = 0;
          for (let i = 0; i < pixels.length; i += 4) if (pixels[i] > 200 && pixels[i + 1] < 60 && pixels[i + 2] < 60) red++;
          check(red > 80, "Missing PNG rectangle");
        } finally { URL.revokeObjectURL(url); }
      } finally { ea.destroy(); }
      await close();
      return { assertions: ["bound label and layer order", "acknowledged edited drawing, exact backup and no-op save", "reopened scene and file references", "SVG text and decoded PNG pixels"] };
    });
  }
  return { tests: c.tests };
}
