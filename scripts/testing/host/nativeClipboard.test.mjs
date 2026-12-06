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
