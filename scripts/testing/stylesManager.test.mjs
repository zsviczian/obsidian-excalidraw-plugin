import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../../src/core/managers/StylesManager.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const nextTask = () => new Promise(resolve => setImmediate(resolve));

function fixture() {
  const frames = [];
  const callbacks = new Map();
  const output = new Map();
  const popoutOutput = new Map();
  const mainStyles = new Map();
  const popoutStyles = new Map();
  const links = [];

  class Link extends EventTarget {
    cloneNode() {
      return new Link();
    }

    load() {
      this.loaded = true;
      this.dispatchEvent(new Event("load"));
    }
  }

  const style = (styles, rules) => ({
    set id(id) { styles.set(id, this); this.key = id; },
    remove() { styles.delete(this.key); rules.delete(this.key); },
    set textContent(value) { rules.set(this.key, value); },
  });
  const sourceLink = new Link();
  const mainDocument = {
    body: { style: {}, className: "theme-light", appendChild: frame => frames.push(frame) },
    head: {
      querySelector: selector => mainStyles.get(selector.match(/id="([^"]+)"/)[1]),
      querySelectorAll: selector => {
        assert.equal(selector, "style, link[rel~=stylesheet]");
        return [sourceLink, sourceLink];
      },
      appendChild() {},
    },
  };
  const popout = { head: {
    appendChild() {},
    querySelector: selector => popoutStyles.get(selector.match(/id="([^"]+)"/)[1]),
  } };
  function makeFrame(_tag, options) {
    assert.equal(options.attr.srcdoc, "<!DOCTYPE html>");
    const frame = new EventTarget();
    frame.contentDocument = {
      head: { appendChild: link => links.push(link) },
      body: { style: {}, classList: new Set() },
    };
    frame.contentDocument.body.classList.remove = () => frame.contentDocument.body.classList.clear();
    frame.contentWindow = { getComputedStyle: body => ({
      getPropertyValue: key => key === "--text-normal" && links.some(link => link.loaded)
        ? body.classList.has("theme-light") ? "#222" : "#ddd"
        : "",
    }) };
    frame.remove = () => { frame.removed = true; };
    return frame;
  }
  const module = { exports: {} };
  vm.runInNewContext(outputText, {
    module, exports: module.exports, AbortController, mainDocument, HTMLLinkElement: Link,
    createFragment: () => ({ createEl: makeFrame }),
    deliberateCreateElement: doc => doc === mainDocument
      ? style(mainStyles, output) : style(popoutStyles, popoutOutput),
    window: { setTimeout, clearTimeout },
    require: name => {
      if (name === "obsidian") return {};
      if (name.endsWith("obsidianUtils")) return { getAllWindowDocuments: () => [mainDocument] };
      if (name.endsWith("htmlUtils")) return { setStyleText: (el, text) => { el.textContent = text; } };
      if (name.endsWith("styleUtils")) return { setStyle: (el, values) => Object.assign(el.style, values) };
      throw Error(name);
    },
  });
  const workspace = {
    onLayoutReady: callback => callbacks.set("ready", callback),
    on: (name, callback) => callbacks.set(name, callback),
  };
  const manager = new module.exports.StylesManager({
    app: { workspace },
    awaitInit: async () => {},
    registerEvent() {},
    ea: { getCM: () => null },
  });
  return { manager, callbacks, frames, links, output, popout, popoutOutput };
}

test("theme harvesting waits for all stylesheet load or error events and applies both themes", async () => {
  const f = fixture();
  const initial = f.callbacks.get("ready")();
  await nextTask();
  f.frames[0].dispatchEvent(new Event("load"));
  await nextTask();
  f.links[0].load();
  await nextTask();
  assert.equal(f.output.size, 0, "a pending stylesheet delays reading theme variables");
  assert.ok(!f.frames[0].removed);
  f.links[1].dispatchEvent(new Event("error"));
  await initial;
  assert.match(f.output.get("excalidraw-embedded-light"), /--text-normal: #222/);
  assert.match(f.output.get("excalidraw-embedded-dark"), /--text-normal: #ddd/);
  assert.doesNotMatch(f.output.get("excalidraw-embedded-light"), /--text-muted/);
  assert.ok(f.frames[0].removed);
  f.callbacks.get("window-open")({ doc: f.popout });
  assert.deepEqual(f.popoutOutput, f.output);
  f.manager.destroy();
  assert.equal(f.output.size + f.popoutOutput.size, 0);
});

test("superseding a harvest or unloading settles pending stylesheet waits", async () => {
  const f = fixture();
  const initial = f.callbacks.get("ready")();
  await nextTask();
  f.frames[0].dispatchEvent(new Event("load"));
  await nextTask();
  const refreshed = f.callbacks.get("css-change")();
  await initial;
  assert.ok(f.frames[0].removed);
  f.manager.destroy();
  await refreshed;
  assert.ok(f.frames[1].removed);
  f.links.forEach(link => link.load());
  assert.equal(f.output.size, 0, "retired harvests cannot write theme styles");
});
