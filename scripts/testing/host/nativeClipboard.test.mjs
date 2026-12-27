import assert from "node:assert/strict";
import test from "node:test";
import { preserveNativeClipboard } from "./nativeClipboard.mjs";

test("legacy clipboard refuses rich formats without writing or clearing", async () => {
  let written = false;
  const clipboard = {
    availableFormats: () => ["text/plain", "text/html"],
    readText: () => "existing",
    writeText: () => { written = true; },
    clear: () => { written = true; },
  };
  await assert.rejects(preserveNativeClipboard({}, { require: () => ({ clipboard }) }), /existing clipboard kept/);
  assert.equal(written, false);
});

test("legacy clipboard restores plain text only while the clipboard is still test-owned", async () => {
  let text = "original";
  const clipboard = {
    availableFormats: () => text === "test" ? ["text/plain", "application/vnd.excalidraw.clipboard+json"] : ["text/plain"],
    readText: () => text,
    writeText: value => { text = value; },
  };
  let cleanup;
  const c = { defer: fn => { cleanup = fn; } };
  const win = { require: () => ({ clipboard }) };
  const first = await preserveNativeClipboard(c, win);
  await first.claim(value => value === "test");
  text = "test";
  await first.claim(value => value === "test");
  await first.release();
  await cleanup();
  assert.equal(text, "original");
  const second = await preserveNativeClipboard(c, win);
  await second.writeText("test");
  text = "copied elsewhere";
  await cleanup();
  assert.equal(text, "copied elsewhere");
});

test("async Electron clipboard snapshots every advertised format before writing", async () => {
  class ClipboardItem {
    constructor(formats) { this.formats = formats; }
    get types() { return Object.keys(this.formats); }
    async getType(type) { return this.formats[type]; }
  }
  const original = {
    "text/plain": new Blob(["existing"]),
    "text/html": new Blob(["<b>existing</b>"]),
    "electron application/bookmark": { title: "Existing link", url: "https://example.com" },
  };
  let items = [new ClipboardItem(original)];
  const clipboard = {
    read: async () => items,
    readText: async () => await (await items[0].getType("text/plain")).text(),
    write: async value => { items = value; },
    writeText: async text => { items = [new ClipboardItem({ "text/plain": new Blob([text]) })]; },
  };
  let cleanup;
  const clip = await preserveNativeClipboard({ defer: fn => { cleanup = fn; } },
    { require: () => ({ clipboard, require: () => ({ ClipboardItem }) }) });
  await clip.writeText("test");
  assert.equal(await clip.readText(), "test");
  await cleanup();
  assert.deepEqual(items.map(item => item.formats), [original]);
});

test("an empty Electron clipboard placeholder can be restored without constructing an empty ClipboardItem", async () => {
  let text = "", clears = 0;
  const clipboard = {
    read: async () => [{ types: [] }],
    readText: async () => text,
    writeText: async value => { text = value; },
    clear: async () => { clears++; text = ""; },
  };
  class ClipboardItem {
    constructor(formats) { assert.ok(Object.keys(formats).length, "at least one MIME type is required"); }
  }
  const win = { require: () => ({ clipboard, require: () => ({ ClipboardItem }) }) };
  let cleanup;
  const c = { defer: fn => { cleanup = fn; } };
  const clip = await preserveNativeClipboard(c, win);
  await clip.writeText("test");
  await cleanup();
  await cleanup();
  assert.equal(clears, 1);
  assert.equal(text, "");
  const other = await preserveNativeClipboard(c, win);
  await other.writeText("test");
  text = "external";
  await cleanup();
  assert.equal(clears, 1);
  assert.equal(text, "external");
  await assert.rejects(preserveNativeClipboard(c, win), /existing clipboard kept/);
  assert.equal(text, "external");
});
