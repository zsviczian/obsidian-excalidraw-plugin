/** Exercise the real postprocessor with deferred image generation, without Electron. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve, posix } from "node:path";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const root = resolve(import.meta.dirname, "../..");
const require = createRequire(import.meta.url);
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

function fixture({ recognizeImages = true } = {}) {
  const observers = [], timers = new Map(), intervals = new Map(), jobs = [], requests = [], errors = [], released = [], loaders = [], rasters = [], controls = [], controlInstances = [], pluginCleanups = [], opened = [], notices = [];
  let cacheReady = false;
  const actions = new WeakMap();
  let timerId = 0;
  class Observer {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe(el) { this.el = el; this.connected = true; }
    disconnect() { this.connected = false; }
    fire(...attributes) {
      if (this.connected) this.callback(attributes.map(attributeName => ({ attributeName })));
    }
  }
  const ownerWindow = {
    ...eventTarget(),
    AbortController,
    MutationObserver: Observer,
    setTimeout: callback => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: id => timers.delete(id),
    setInterval: callback => { intervals.set(++timerId, callback); return timerId; },
    clearInterval: id => intervals.delete(id),
  };
  class Element {
    constructor(classes = "", tag = "div") {
      this.classes = new Set(classes.split(" "));
      this.classList = this.classes; this.style = { setProperty() {} }; this.events = new Map();
      this.tag = tag; this.attrs = new Map(); this.children = []; this.isConnected = true;
      this.ownerDocument = { ...eventTarget(), defaultView: ownerWindow };
      this.ownerDocument.createElement = tag => {
        const element = new Element("", tag); element.ownerDocument = this.ownerDocument; return element;
      };
      this.ownerDocument.adoptNode = element => { element.ownerDocument = this.ownerDocument; return element; };
      this.ownerDocument.body = { querySelectorAll: () => [] };
    }
    hasClass(cls) { return this.classes.has(cls); }
    getClientRects() { return this.isConnected ? [{}] : []; }
    addEventListener(name, callback, options) {
      this.events.set(name, callback);
      options?.signal?.addEventListener("abort", () => this.events.delete(name), { once: true });
    }
    addClass(cls) { this.classes.add(cls); }
    removeClass(cls) { this.classes.delete(cls); }
    getAttribute(key) { return this.attrs.get(key) ?? null; }
    setAttribute(key, value) { this.attrs.set(key, value); }
    removeAttribute(key) { this.attrs.delete(key); }
    hasAttribute(key) { return this.attrs.has(key); }
    get firstElementChild() { return this.children[0] ?? null; }
    get firstChild() { return this.firstElementChild; }
    hasChildNodes() { return this.children.length > 0; }
    closest(selector) {
      let el = this;
      while (el) { if (selector.split(",").some(part => part.trim().startsWith(".") && el.hasClass(part.trim().slice(1)))) return el; el = el.parentElement; }
      return null;
    }
    empty() { for (const child of this.children) child.parentElement = null; this.children = []; }
    appendChild(child) { this.children.push(child); child.parentElement = this; return child; }
    replaceChild(child, old) {
      const index = this.children.indexOf(old); assert.notEqual(index, -1);
      this.children[index] = child; child.parentElement = this; old.parentElement = null;
    }
    querySelectorAll(selector) {
      return this.children.flatMap(child => [...(selector === child.tag || (selector.startsWith(".") && child.hasClass(selector.slice(1))) ? [child] : []), ...child.querySelectorAll(selector)]);
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  }
  class RenderChild {
    constructor(containerEl) { this.containerEl = containerEl; this.cleanups = []; this._loaded = false; }
    register(callback) { this.cleanups.push(callback); }
    load() { if (!this._loaded) { this._loaded = true; this.onload(); } }
    unload() {
      if (!this._loaded) return;
      this._loaded = false;
      for (const callback of this.cleanups.splice(0).reverse()) callback();
      this.onunload();
    }
  }
  class TFile { constructor(path) { this.path = path; this.extension = path.split(".").at(-1); } }
  const sourceFile = new TFile("source.excalidraw.md"), targetFile = new TFile("target.excalidraw.md");
  const plainFile = new TFile("image.png");
  const files = new Map([sourceFile, targetFile, plainFile].map(file => [file.path, file]));
  const frontmatters = new Map();
  const plugin = {
    drawingEmbedToolbar: {},
    _loaded: true,
    register: callback => pluginCleanups.push(callback),
    awaitInit: async () => {},
    awaitSettings: async () => {},
    settings: { width: "400", height: "", renderImageInMarkdownReadingMode: true, renderImageInMarkdownToPDF: true },
    isExcalidrawFile: file => file.path.endsWith("excalidraw.md"),
    app: {
      vault: { getAbstractFileByPath: path => files.get(path), getFileByPath: path => files.get(path) },
      metadataCache: { getFirstLinkpathDest: (path, source) => files.get(path.startsWith(".") ? posix.normalize(posix.join(posix.dirname(source), path)) : path), getFileCache: file => ({ frontmatter: frontmatters.get(file.path) }) },
    },
  };
  plugin.app.plugins = { plugins: { "obsidian-excalidraw-plugin": plugin } };
  plugin.settings.longPressMobile = 500;
  const queue = { addTask: task => new Promise((resolve, reject) => jobs.push(async () => { try { await task(); resolve(); } catch (e) { reject(e); } })) };
  const image = (name = "result") => {
    const div = new Element(), img = new Element("excalidraw-embedded-img", "img"); img.src = `blob:${name}`; div.appendChild(img); actions.set(img, { target: targetFile.path, isCurrent: () => plugin._loaded }); return div;
  };
  const createImage = async (attr, onCanvas, embedEl, isRenderActive) => {
    const result = deferred(); requests.push({ ...result, attr, isRenderActive }); return result.promise;
  };
  const mocks = {
    obsidian: { TFile, MarkdownRenderChild: RenderChild, Notice: class { constructor(message) { notices.push(message); } } },
    "./drawingEmbedActions": { getDrawingEmbedActions: element => actions.get(element), setDrawingEmbedActions: (element, value) => actions.set(element, value) },
    "./DrawingEmbedControls": { DrawingEmbedControls: class extends RenderChild {
      constructor(...args) { super(args[0]); controls.push(args); controlInstances.push(this); this.unloadCalls = 0; }
      unload() { this.unloadCalls++; super.unload(); }
      onload() {} onunload() {}
    } },
    "src/shared/GlobalTaskQueue": { getGlobalTaskQueue: () => queue },
    "../../utils/debugHelper": { DEBUGGING: false },
    "../../shared/ImageCache": { getImageCache: () => ({ isReady: () => cacheReady, releaseObsidianURL: url => released.push(url) }) },
    "../../utils/ownedPNGImage": { hasOwnedPNGImageSource: element => element.tag === "img", discardOwnedPNGImage: () => false, registerOwnedPNGImageSources: () => () => {}, cloneOwnedPNGImage: element => {
      const copy = new Element("excalidraw-embedded-img", "img"); copy.src = "blob:clone"; copy.ownerDocument = element.ownerDocument; return copy;
    } },
    "../../shared/EmbeddedFileLoader": { EmbeddedFilesLoader: class { constructor() { this.terminate = false; loaders.push(this); } } },
    "../../types/utilTypes": { PreviewImageType: { PNG: "PNG", SVGIMG: "SVGIMG", SVG: "SVG" } },
    "../../utils/typechecks": { isInstanceOfHTMLElement: el => el instanceof Element, isInstanceOfHTMLImageElement: el => recognizeImages && el.tag === "img" },
    "../../utils/obsidianUtils": { getSafeFrontmatter: fm => fm ?? {}, isObsidianThemeDark: () => false, getParentOfClass: (el, cls) => el.parentElement?.closest(`.${cls}`) ?? null },
    "src/utils/htmlUtils": { setElementDisplay: (el, display) => { if (display === "none") el.addClass("excalidraw-display-none"); else el.removeClass("excalidraw-display-none"); } },
    "src/utils/styleUtils": { setStyle: (el, properties) => Object.assign(el.style, properties) },
    "../../utils/utils": {
      hasExportTheme: () => false, getWithBackground: () => false, isMaskFile: () => false,
      getEmbeddedFilenameParts: src => ({ hasBlockref: src.includes("#^"), blockref: src.split("#^")[1] }),
    },
  };
  mocks["../../utils/obsidianUtils"].getFileCSSClasses = () => [];
  mocks["../../utils/excalidrawAutomateUtils"] = { getTemplate: async () => ({ elements: [] }) };
  mocks["src/utils/frameMetadata"] = { getSceneFrames: () => [] };
  mocks["./openDrawingEmbed"] = { getDrawingEmbedOpenTooltip: () => "Open drawing", openDrawingEmbed: (_plugin, path) => opened.push(path) };
  mocks["../../constants/constants"] = { DEVICE: { isDesktop: false } };
  mocks["../editor/embedPadding"] = { withAreaPadding: () => null };
  const context = vm.createContext({ AbortController, MutationObserver: Observer, window: ownerWindow, createEl: tag => new Element("", tag),
    console: { error: (...args) => errors.push(args) }, __createImage: createImage, __createRaster: async args => { rasters.push(args); return args.img; } });
  const compile = (source, require) => {
    const code = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    const exports = {};
    vm.runInContext(`(function(require,exports){${code}\n})`, context)(require, exports);
    return exports;
  };
  const dimensions = compile(readFileSync(resolve(root, "src/core/editor/embedDimensions.ts"), "utf8"), () => ({}));
  const pointerPress = compile(readFileSync(resolve(root, "src/utils/pointerPress.ts"), "utf8"), () => ({}));
  mocks["../../utils/pointerPress"] = pointerPress;
  mocks["../../../utils/pointerPress"] = pointerPress;
  const child = compile(readFileSync(resolve(root, "src/core/managers/MarkdownEmbedRenderChild.ts"), "utf8"), name => mocks[name]);
  Object.assign(mocks["../../utils/utils"], compile(readFileSync(resolve(root, "src/utils/embeddedFilenameParts.ts"), "utf8"), () => ({})));
  const optionDependencies = {
    "src/core/editor/embedDimensions": dimensions,
    "./embeddedFilenameParts": mocks["../../utils/utils"],
    "./obsidianUtils": mocks["../../utils/obsidianUtils"],
    "./utils": mocks["../../utils/utils"],
  };
  mocks["src/utils/drawingEmbedOptions"] = compile(readFileSync(resolve(root, "src/utils/drawingEmbedOptions.ts"), "utf8"), name => optionDependencies[name]);
  let source = readFileSync(resolve(root, "src/core/managers/MarkdownPostProcessor.ts"), "utf8");
  // Stub only image generation. Routing, cleanup, queueing and lifecycle are production code.
  const tree = ts.createSourceFile("processor.ts", source, ts.ScriptTarget.Latest, true);
  const seams = { createImageDiv: "globalThis.__createImage", _getPNG: "globalThis.__createRaster", setImgStyle: "() => {}" };
  const statements = tree.statements.filter(s => ts.isVariableStatement(s) && s.declarationList.declarations.some(d => Object.hasOwn(seams, d.name.getText(tree))));
  assert.equal(statements.length, 3, "image generation seams exist");
  for (const statement of statements.reverse()) {
    const name = statement.declarationList.declarations[0].name.getText(tree);
    source = source.slice(0, statement.getStart(tree)) + `const ${name} = ${seams[name]};` + source.slice(statement.end);
  }
  source += "\nexport { tmpObsidianWYSIWYG, processReadingMode, getIMG, createImgElement };";
  const processor = compile(source, name => name === "./MarkdownEmbedRenderChild" ? child : name === "../editor/embedDimensions" ? dimensions : mocks[name] ?? {});
  processor.initializeMarkdownPostProcessor(plugin);
  const container = new Element("internal-embed markdown-embed"); container.setAttribute("src", targetFile.path);
  const el = container.appendChild(new Element());
  const children = [];
  const ctx = { sourcePath: sourceFile.path, containerEl: container, remainingNestLevel: 5, addChild: c => { children.push(c); c.load(); } };
  const render = () => processor.tmpObsidianWYSIWYG(el, ctx, false, false, false);
  const flushTimers = () => { for (const [id, callback] of timers) { timers.delete(id); callback(); } };
  const start = () => { assert.ok(jobs.length); const done = jobs.shift()(); return done; };
  const settle = async (name = "result", request = requests.at(-1)) => { const result = image(name); request.resolve(result); await Promise.resolve(); return result; };
  return { processor, plugin, container, ctx, el, children, render, jobs, requests, errors, released, observers, timers, intervals, loaders, frontmatters, flushTimers, start, settle, image, Element, rasters, controls, controlInstances, opened, cacheReady: value => cacheReady = value,
    files, sourceFile, targetFile, actions, notices,
    createActionButton: props => new (compile(readFileSync(resolve(root, "src/view/components/menu/ActionButton.tsx"), "utf8"), name => mocks[name] ?? require(name)).ActionButton)(props),
    compileDrawingExport: (loader, renderer) => compile(readFileSync(resolve(root, "src/utils/drawingEmbedExport.ts"), "utf8"), name => ({
      ...optionDependencies,
      "src/shared/EmbeddedFileLoader": { EmbeddedFilesLoader: loader },
      "src/types/utilTypes": mocks["../../types/utilTypes"],
      "./drawingEmbedOptions": mocks["src/utils/drawingEmbedOptions"],
      "./excalidrawAutomateUtils": renderer,
      "./utils": { getExportPadding: () => 0 },
    })[name]),
    unloadPlugin: () => { plugin._loaded = false; for (const callback of pluginCleanups.splice(0)) callback(); } };
}

function eventTarget() {
  const listeners = new Map();
  return {
    addEventListener(name, callback, { signal } = {}) {
      listeners.set(name, callback);
      signal?.addEventListener("abort", () => listeners.delete(name), { once: true });
    },
    dispatch(name, event) { listeners.get(name)?.(event); },
  };
}

test("drawing embed ignores a canceled touch and still opens on a stationary hold", async () => {
  const f = fixture();
  f.plugin.settings.previewImageType = "PNG";
  f.targetFile.stat = { mtime: 1 };
  const image = await f.processor.createImgElement({ file: f.targetFile, fname: f.targetFile.path, fwidth: "180", fheight: "", imgstyle: ["excalidraw-embedded-img"] });
  image.addClass("excalidraw-embedded-img");
  const pointer = { target: image, pointerId: 7, isPrimary: true, pointerType: "touch", button: 0, clientX: 40, clientY: 40 };
  image.events.get("pointerdown")(pointer);
  image.ownerDocument.dispatch("pointercancel", pointer);
  image.events.get("pointercancel")?.(pointer);
  f.flushTimers();
  assert.deepEqual(f.opened, [], "browser scroll takeover must cancel embed navigation without pointerup");
  image.events.get("pointerdown")(pointer);
  f.flushTimers();
  assert.deepEqual(f.opened, [f.targetFile.path]);
});

test("the tools button cancels a moving touch, preserves tap and keyboard activation, and pins once on hold", () => {
  const f = fixture();
  let taps = 0, pins = 0;
  const control = f.createActionButton({ title: "Script", action: () => taps++, longpress: () => pins++ });
  const { onPointerDown, onClick } = control.render().props;
  const button = new f.Element();
  const pointer = { target: button, pointerId: 7, isPrimary: true, pointerType: "touch", button: 0, clientX: 40, clientY: 40 };
  const press = () => onPointerDown({ ...pointer, nativeEvent: pointer, currentTarget: button });
  const click = detail => onClick({ detail, currentTarget: button });
  press();
  button.ownerDocument.dispatch("pointermove", { ...pointer, clientY: 60 });
  f.flushTimers();
  click(1);
  assert.deepEqual([pins, taps, f.notices.length], [0, 0, 0]);
  press();
  button.ownerDocument.dispatch("pointerup", pointer);
  click(1);
  click(0);
  assert.equal(taps, 2);
  press();
  const win = button.ownerDocument.defaultView;
  win.dispatch("blur", { target: new f.Element() });
  button.ownerDocument.dispatch("pointerup", pointer);
  click(1);
  assert.equal(taps, 3, "focus moving from the panel opener to its button must not eat the first click");
  press();
  win.dispatch("blur", { target: win });
  button.ownerDocument.dispatch("pointerup", pointer);
  click(1);
  assert.equal(taps, 3, "the owning window losing focus still cancels the press");
  press();
  f.flushTimers();
  button.ownerDocument.dispatch("pointerup", pointer);
  click(1);
  assert.deepEqual([pins, taps, f.notices.length], [1, 3, 1]);
  press();
  control.componentWillUnmount();
  f.flushTimers();
  assert.equal(pins, 1);
});

test("PNG fullscreen routing opens the displayed raster without starting the high-resolution exporter", async () => {
  const f = fixture(); f.plugin.settings.previewImageType = "PNG";
  f.targetFile.stat = { mtime: 1 };
  const image = await f.processor.createImgElement({ file: f.targetFile, fname: f.targetFile.path + "#^frame=crop,padding=20", fwidth: "180", fheight: "", imgstyle: [] }, false, undefined, () => true);
  assert.equal(f.rasters.length, 1);
  const preview = await f.actions.get(image).create(() => true);
  assert.ok(preview); assert.notEqual(preview, image);
  assert.equal(preview.ownerDocument, image.ownerDocument);
  assert.equal(preview.getAttribute("fileSource"), f.targetFile.path + "#^frame=crop,padding=20");
  assert.equal(f.rasters.length, 1, "fullscreen must not wait for a second 3x PNG export");
  assert.equal(await f.actions.get(image).create(() => false), null);
  assert.equal(f.intervals.size, 0);
});

test("PNG detail upgrade forces a fresh raster and abort immediately terminates its loader", async () => {
  const f = fixture(); f.plugin.settings.previewImageType = "PNG"; f.targetFile.stat = { mtime: 1 };
  const image = await f.processor.createImgElement({ file: f.targetFile, fname: f.targetFile.path, fwidth: "180", fheight: "", imgstyle: [] }, false, undefined, () => true);
  const controller = new AbortController(), init = deferred(); f.plugin.awaitInit = () => init.promise;
  const pending = f.actions.get(image).upgrade(() => true, controller.signal), loader = f.loaders.at(-1);
  assert.equal(loader.terminate, false); controller.abort(); assert.equal(loader.terminate, true);
  init.resolve(); assert.equal(await pending, null); assert.equal(f.rasters.length, 1); assert.equal(f.intervals.size, 0);
  f.plugin.awaitInit = async () => {}; f.plugin.settings.previewImageType = "SVG";
  const next = new AbortController(); const detail = await f.actions.get(image).upgrade(() => true, next.signal);
  assert.ok(detail); assert.equal(f.rasters.at(-1).forceExport, true); assert.equal(f.rasters.at(-1).cacheReady, false);
  assert.equal(f.rasters.at(-1).imgAttributes.fwidth, "1600"); assert.equal(detail.ownerDocument, image.ownerDocument);
  next.abort(); assert.equal(f.loaders.at(-1).terminate, false, "completed request unregisters its abort listener");
});

test("adopted PNG images retain fast fullscreen detail and disposal when their owning-window instanceof check fails", async () => {
  const f = fixture({ recognizeImages: false }); f.plugin.settings.previewImageType = "PNG"; f.targetFile.stat = { mtime: 1 };
  const image = await f.processor.createImgElement({ file: f.targetFile, fname: f.targetFile.path, fwidth: "180", fheight: "", imgstyle: [] }, false, undefined, () => true);
  const actions = f.actions.get(image), preview = await actions.create(() => true);
  assert.equal(f.rasters.length, 1, "an adopted owned PNG must not take the fresh-export fallback");
  assert.equal(typeof actions.upgrade, "function");
  actions.discard(preview); assert.deepEqual(f.released, ["blob:clone"]); assert.equal(preview.src, "");
});

for (const context of ["inline", "preview"]) {
  test(`PNG ${context} images are created in their owning document`, async () => {
    const f = fixture(); f.plugin.settings.previewImageType = "PNG";
    const doc = { defaultView: f.container.ownerDocument.defaultView, createElement(tag) {
      const element = new f.Element("", tag); element.ownerDocument = doc; return element;
    } };
    doc.adoptNode = element => { element.ownerDocument = doc; return element; };
    const anchor = new f.Element(); anchor.ownerDocument = doc;
    await f.processor.getIMG({ fname: f.targetFile.path, fwidth: "180", fheight: "", imgstyle: [] },
      false, context === "inline" ? anchor : undefined, () => true, context === "preview", context === "preview" ? doc : undefined);
    assert.equal(f.rasters.length, 1);
    assert.equal(f.rasters[0].img.ownerDocument, doc);
  });
}

test("#3040 Live Preview uses the rendered drawing identity for a host-relative embed", async () => {
  const f = fixture();
  f.files.delete(f.sourceFile.path); f.sourceFile.path = "Excalidraw/Drawings/Test.excalidraw.md";
  f.files.set(f.sourceFile.path, f.sourceFile); f.ctx.sourcePath = f.sourceFile.path;
  f.container.setAttribute("src", "../Excalidraw/Drawings/Test.excalidraw.md#^area=abcdefgh,padding=20");
  const rendered = f.render();
  assert.equal(f.jobs.length, 1, "relative link is already resolved by the drawing render context");
  const job = f.start();
  assert.equal(f.requests[0].attr.fname, f.sourceFile.path + "#^area=abcdefgh,padding=20");
  await f.settle(); await job; await rendered;
  assert.equal(f.container.hasAttribute("ready"), true);
});

test("#3039 a claimed Reading section renders while detached and survives later attachment", async () => {
  const f = fixture(), section = new f.Element(), embed = section.appendChild(new f.Element("internal-embed"));
  section.isConnected = embed.isConnected = false; embed.setAttribute("src", "target.excalidraw.md");
  const rendered = f.processor.markdownPostProcessor(section, f.ctx);
  assert.equal(embed.hasClass("is-loaded"), true);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.jobs.length, 1, "claimed detached embeds must not be abandoned");
  const job = f.start();
  assert.equal(f.requests[0].isRenderActive(), true, "loader follows context lifetime, not temporary attachment");
  const image = await f.settle(); await job; await rendered;
  section.isConnected = embed.isConnected = true;
  assert.equal(section.querySelector(".excalidraw-embedded-img"), image.firstElementChild);
});

test("Reading callbacks deduplicate deferred renders and retire controls when the image is replaced", async () => {
  const f = fixture(), embed = new f.Element("internal-embed"); embed.setAttribute("src", "target.excalidraw.md");
  const first = f.processor.processReadingMode([embed], f.ctx, true);
  const duplicate = f.processor.processReadingMode([embed], f.ctx, true);
  assert.equal(f.jobs.length, 1);
  const job = f.start(); const image = await f.settle(); await job; await Promise.all([first, duplicate]);
  assert.equal(embed.children[0], image); assert.equal(f.controlInstances.length, 1);
  await f.processor.processReadingMode([embed], f.ctx, true); assert.equal(f.jobs.length, 0);
  embed.setAttribute("width", "120"); f.observers.find(observer => observer.el === embed).fire("width"); f.flushTimers();
  const refresh = f.start(); const resized = await f.settle("reading-resized"); await refresh;
  assert.equal(embed.children[0], resized); assert.equal(f.controlInstances[0]._loaded, false);
  assert.equal(f.controlInstances[1]._loaded, true); f.children[0].unload();
  assert.equal(f.controlInstances[1]._loaded, false);
});

test("a native Live Preview placeholder uses the drawing renderer and follows a padding reference change", async () => {
  const f = fixture();
  const embed = new f.Element("internal-embed is-loaded markdown-embed");
  embed.setAttribute("src", f.targetFile.path);
  assert.equal(f.processor.renderLivePreviewDrawingEmbed(embed, f.ctx.sourcePath, f.ctx), true);
  assert.equal(f.processor.renderLivePreviewDrawingEmbed(embed, f.ctx.sourcePath, f.ctx), true);
  assert.equal(f.jobs.length, 1, "the native widget keeps one render owner");
  const initial = f.start();
  await f.settle();
  await initial;
  assert.equal(embed.hasAttribute("ready"), true);
  f.observers.find(observer => observer.el === embed).fire("src");
  assert.equal(embed.hasAttribute("ready"), true);
  assert.equal(f.timers.size, 0);
  const withPadding = f.targetFile.path + "#^as-image,padding=68";
  embed.setAttribute("src", withPadding);
  f.observers.find(observer => observer.el === embed).fire("src");
  f.flushTimers();
  const update = f.start();
  assert.equal(f.requests.at(-1).attr.fname, withPadding);
  const image = await f.settle("updated-padding");
  await update;
  assert.equal(embed.firstElementChild, image);
});

test("Reading context retirement cancels queued and in-flight detached images", async () => {
  for (const duringExport of [false, true]) {
    const f = fixture(), embed = new f.Element("internal-embed"); embed.setAttribute("src", "target.excalidraw.md"); embed.isConnected = false;
    const render = f.processor.processReadingMode([embed], f.ctx, true);
    const job = duringExport ? f.start() : null; f.children[0].unload();
    if (duringExport) { assert.equal(f.requests[0].isRenderActive(), false); await f.settle("cancelled-reading"); }
    await (job ?? f.start()); await render;
    assert.equal(embed.children.length, 0); assert.equal(f.controls.length, 0);
    if (duringExport) assert.ok(f.released.includes("blob:cancelled-reading"));
  }
});

test("plugin unload releases Reading controls and context cleanup removes owners from its registry", async () => {
  for (const contextFirst of [false, true]) {
    const f = fixture(), parent = new f.Element(), embed = parent.appendChild(new f.Element("internal-embed"));
    embed.setAttribute("src", "target.excalidraw.md");
    const rendered = f.processor.processReadingMode([embed], f.ctx, true), job = f.start();
    await f.settle(); await job; await rendered;
    const controls = f.controlInstances[0]; assert.equal(controls._loaded, true);
    if (contextFirst) controls.unload();
    f.unloadPlugin(); assert.equal(controls._loaded, false); assert.equal(controls.unloadCalls, 1);
  }
});

test("Reading export finishing after plugin unload is discarded without mounting controls", async () => {
  const f = fixture(), parent = new f.Element(), embed = parent.appendChild(new f.Element("internal-embed"));
  embed.setAttribute("src", "target.excalidraw.md");
  const rendered = f.processor.processReadingMode([embed], f.ctx, true), job = f.start();
  f.unloadPlugin(); await f.settle("retired-reading-export"); await job; await rendered;
  assert.equal(parent.children[0], embed); assert.equal(f.controls.length, 0);
  assert.ok(f.released.includes("blob:retired-reading-export"));
});

test("fullscreen image generation bypasses shared cache and cancels without an embed DOM node", async () => {
  const f = fixture(); f.cacheReady(true); f.plugin.settings.previewImageType = "PNG";
  const attr = { file: { path: "target.excalidraw.md" }, fname: "target.excalidraw.md#^area=abc,padding=2", imgstyle: [] };
  await f.processor.getIMG({ ...attr }, false, undefined, () => true, true);
  assert.equal(f.rasters[0].cacheReady, false); assert.equal(f.rasters[0].filenameParts.linkpartReference, "#^area=abc,padding=2");
  assert.equal(f.intervals.size, 0);
  await f.processor.getIMG({ ...attr }, false, undefined, () => true);
  assert.equal(f.rasters[1].cacheReady, true);
  await f.processor.getIMG({ ...attr }, false, undefined, () => false, true);
  assert.equal(f.rasters.length, 2); assert.equal(f.intervals.size, 0);
});

test("Reading controls are read-only and absent in nested, print, hover, Canvas and editor contexts", async () => {
  for (const ancestor of ["", "markdown-embed", "print", "hover-popover", "canvas-node-content", "cm-content"]) {
    const f = fixture(), parent = new f.Element(ancestor), embed = parent.appendChild(new f.Element("internal-embed"));
    embed.setAttribute("src", "target.excalidraw.md");
    const rendered = f.processor.processReadingMode([embed], f.ctx, true), job = f.start();
    await f.settle(); await job; await rendered;
    assert.equal(f.controls.length, ancestor ? 0 : 1, ancestor);
    if (!ancestor) {
      assert.equal(f.controls[0][2], undefined, "Reading mode has no source binding");
      assert.equal(f.controls[0][3], f.plugin.drawingEmbedToolbar, "Reading uses the shared toolbar visibility");
    }
  }
});

test("native table alt text retains escaped caption, size and style through image generation", async () => {
  const f = fixture(), parent = new f.Element(), embed = parent.appendChild(new f.Element("internal-embed"));
  embed.setAttribute("src", "target.excalidraw.md"); embed.setAttribute("alt", "Caption\\|100\\|left");
  const rendered = f.processor.processReadingMode([embed], f.ctx), job = f.start();
  assert.equal(f.requests[0].attr.fwidth, "100"); assert.deepEqual([...f.requests[0].attr.imgstyle], ["excalidraw-svg-left"]);
  await f.settle(); await job; await rendered;
});

test("ready follows successful insertion; repeated callbacks preserve the image", async () => {
  const f = fixture(); const first = f.render(); const repeat = f.render();
  assert.equal(f.container.hasAttribute("ready"), false); assert.equal(f.jobs.length, 1); assert.equal(f.children.length, 1);
  const job = f.start(); const result = await f.settle(); await job; await Promise.all([first, repeat]);
  assert.equal(f.container.children[0], result); assert.equal(f.container.hasAttribute("ready"), true);
  await f.render(); assert.equal(f.container.children[0], result); assert.equal(f.jobs.length, 0);
});

for (const phase of ["before queue start", "during image generation"]) {
  test(`a live, detached context recovers on reattachment (${phase})`, async () => {
    const f = fixture(); const rendered = f.render();
    if (phase === "before queue start") f.container.isConnected = false;
    const job = f.start(); f.container.isConnected = false;
    assert.equal(f.requests[0].isRenderActive(), true, "embedded-file loading survives a temporary detach");
    const result = await f.settle(); await job; await rendered;
    f.container.isConnected = true; await f.render();
    assert.equal(f.container.children[0], result); assert.equal(f.container.hasAttribute("ready"), true);
    assert.equal(f.requests.length, 1); assert.equal(f.released.includes("blob:result"), false);
  });
}

for (const failure of ["null", "throw"]) {
  test(`${failure} releases pending state and allows a later callback to retry`, async () => {
    const f = fixture(); const rendered = f.render(); const job = f.start();
    if (failure === "null") f.requests[0].resolve(null); else f.requests[0].reject(Error("expected fixture failure"));
    await job; await rendered; assert.equal(f.container.hasAttribute("ready"), false);
    const retry = f.render(); const secondJob = f.start(); const result = await f.settle("retry"); await secondJob; await retry;
    assert.equal(f.container.children[0], result); assert.equal(f.errors.length, failure === "throw" ? 1 : 0);
  });
}

test("an obsolete completion cannot insert or clear a newer pending attempt", async () => {
  const f = fixture(); const first = f.render(); const oldJob = f.start();
  f.observers.find(o => o.el === f.container).fire("class", "width"); f.flushTimers();
  const newJob = f.start(); assert.equal(f.requests.length, 2);
  await f.settle("obsolete", f.requests[0]); await oldJob; await first;
  const repeat = f.render(); assert.equal(f.jobs.length, 0);
  const result = await f.settle("current", f.requests[1]); await newJob; await repeat;
  assert.equal(f.container.children[0], result); assert.ok(f.released.includes("blob:obsolete"));
  assert.equal(f.container.hasAttribute("ready"), true);
});

test("attribute refresh retains the current image and the actual target until replacement", async () => {
  const f = fixture(); const first = f.render(); const job = f.start(); const result = await f.settle(); await job; await first;
  f.container.setAttribute("width", "123"); f.observers.find(o => o.el === f.container).fire("width"); f.flushTimers();
  const refresh = f.start(); assert.equal(f.container.children[0], result);
  assert.equal(f.requests[1].attr.file.path, "target.excalidraw.md"); assert.equal(f.requests[1].attr.fwidth, "123");
  const replacement = await f.settle("resized"); await refresh;
  assert.equal(f.container.children[0], replacement); assert.ok(f.released.includes("blob:result"));
});

test("a later callback repairs content removed by the host", async () => {
  const f = fixture(); const first = f.render(); const job = f.start(); await f.settle(); await job; await first;
  f.container.empty();
  const retry = f.render(); const next = f.start(); const result = await f.settle("restored"); await next; await retry;
  assert.equal(f.container.children[0], result); assert.equal(f.container.hasAttribute("ready"), true);
});

test("an unloaded context cannot overwrite a replacement context's image", async () => {
  const f = fixture(); const first = f.render(); const oldJob = f.start(); f.children[0].unload();
  const second = f.render(); const newJob = f.start(); const result = await f.settle("new-context", f.requests[1]); await newJob; await second;
  await f.settle("old-context", f.requests[0]); await oldJob; await first;
  assert.equal(f.container.children[0], result); assert.equal(f.container.hasAttribute("ready"), true);
  assert.ok(f.released.includes("blob:old-context")); assert.equal(f.children.length, 2);
});

test("plugin unload cancels an in-flight image", async () => {
  const f = fixture(); const rendered = f.render(); const job = f.start(); f.plugin._loaded = false;
  await f.settle("plugin-unloaded"); await job; await rendered;
  assert.equal(f.container.children.length, 0); assert.equal(f.container.hasAttribute("ready"), false);
  assert.ok(f.released.includes("blob:plugin-unloaded"));
});

for (const phase of ["queued", "generating", "debounced"]) {
  test(`permanent unload stops ${phase} work and cleans observers/timers`, async () => {
    const f = fixture(); const rendered = f.render();
    const job = phase === "queued" ? null : f.start();
    if (phase === "debounced") f.observers.find(o => o.el === f.container).fire("height");
    f.children[0].unload(); f.container.isConnected = false;
    if (job) assert.equal(f.requests[0].isRenderActive(), false, "embedded-file loading stops on unload");
    if (job) await f.settle("cancelled");
    await (job ?? f.start()); await rendered; f.flushTimers();
    assert.equal(f.container.children.length, 0); assert.equal(f.container.hasAttribute("ready"), false);
    assert.equal(f.timers.size, 0); assert.equal(f.observers.some(o => o.connected), false);
    if (job) assert.ok(f.released.includes("blob:cancelled")); else assert.equal(f.requests.length, 0);
  });
}

test("ordinary image embeds, text references and code blocks remain native", async () => {
  for (const kind of ["image.png", "target.excalidraw.md#^text", "code"]) {
    const f = fixture();
    if (kind === "code") { f.container.classes = new Set(["cm-embed-block"]); }
    else f.container.setAttribute("src", kind);
    await f.render(); assert.equal(f.container.children[0], f.el); assert.equal(f.children.length, 0); assert.equal(f.jobs.length, 0);
  }
});

test("Reading mode ignores an unrecognized detached candidate without suppressing a later drawing", async () => {
  const f = fixture(); const detached = new f.Element(); detached.isConnected = false;
  const parent = new f.Element(), live = parent.appendChild(new f.Element("internal-embed")); live.setAttribute("src", "target.excalidraw.md");
  const rendered = f.processor.processReadingMode([detached, live], f.ctx);
  assert.equal(f.jobs.length, 1); const job = f.start(); const result = await f.settle(); await job; await rendered;
  assert.equal(live.children[0], result);
});

test("image loader cancellation follows context lifetime and always clears its interval", async () => {
  for (const alive of [true, false]) {
    const f = fixture(); const init = deferred(); f.plugin.awaitInit = () => init.promise;
    f.plugin.settings.previewImageType = "PNG"; f.container.isConnected = false;
    const result = f.processor.getIMG({ file: { path: "target.excalidraw.md" }, fname: "target.excalidraw.md", imgstyle: [] }, false, f.container, () => alive);
    assert.equal(f.intervals.size, 1);
    for (const callback of f.intervals.values()) callback();
    assert.equal(f.loaders[0].terminate, !alive);
    init.resolve(); await result; assert.equal(f.intervals.size, 0);
  }
});

test("explicit self-images override Markdown preferences and use the containing drawing", async () => {
  for (const property of ["excalidraw-open-md", "excalidraw-embed-md"]) {
    const f = fixture(); f.ctx.frontmatter = { [property]: true }; f.frontmatters.set(f.ctx.sourcePath, f.ctx.frontmatter);
    f.container.setAttribute("src", "#^as-image");
    const rendered = f.render(); const job = f.start();
    assert.equal(f.requests[0].attr.fname, `${f.ctx.sourcePath}#^as-image`);
    await f.settle(); await job; await rendered;
    assert.equal(f.container.hasAttribute("ready"), true);
  }
});

test("Reading mode resolves explicit self-images, but ignores empty and ordinary text fragments", async () => {
  for (const src of ["#^as-image", "", "#", "#^", "#Heading", "#^real-block"]) {
    const f = fixture(); const parent = new f.Element(); const embed = parent.appendChild(new f.Element("internal-embed")); embed.setAttribute("src", src);
    const rendered = f.processor.processReadingMode([embed], f.ctx);
    if (src === "#^as-image") {
      const job = f.start(); assert.equal(f.requests[0].attr.fname, `${f.ctx.sourcePath}#^as-image`);
      const result = await f.settle(); await job; await rendered; assert.equal(embed.children[0], result);
    } else { await rendered; assert.equal(f.jobs.length, 0); assert.equal(parent.children[0], embed); }
  }
});

for (const mode of ["Reading mode", "Live Preview"]) {
  test(`${mode} uses embed-md for the Markdown side and honors explicit images`, async () => {
    for (const property of ["excalidraw-open-md", "excalidraw-embed-md"]) {
      for (const suffix of ["", "#^as-image"]) {
        const f = fixture();
        f.container.setAttribute("src", f.targetFile.path + suffix);
        const frontmatter = { [property]: true };
        f.frontmatters.set(f.targetFile.path, frontmatter);
        if (mode === "Live Preview") {
          f.ctx.sourcePath = f.targetFile.path;
          f.ctx.frontmatter = frontmatter;
        }
        const rendered = mode === "Reading mode"
          ? f.processor.processReadingMode([f.container], f.ctx) : f.render();
        const expectImage = property === "excalidraw-open-md" || !!suffix;
        assert.equal(f.jobs.length, expectImage ? 1 : 0, property + suffix);
        if (expectImage) {
          const job = f.start();
          const image = await f.settle();
          await job; await rendered;
          assert.equal(f.container.children[0], image);
        } else {
          await rendered;
          assert.equal(f.container.children[0], f.el);
        }
      }
    }
  });
}

for (const [title, properties, showDrawing, expectImage] of [
  ["a regular drawing", {}, false, true],
  ["an open-md drawing with the hover setting off", { "excalidraw-open-md": true }, false, false],
  ["an open-md drawing with the hover setting on", { "excalidraw-open-md": true }, true, true],
  ["an embed-md drawing with the hover setting on", { "excalidraw-embed-md": true, "excalidraw-open-md": true }, true, false],
]) {
  test(`Page Preview shows the correct side for ${title}`, async () => {
    const f = fixture();
    f.plugin.settings.renderImageInHoverPreviewForMDNotes = showDrawing;
    const hover = new f.Element("hover-popover");
    const preview = hover.appendChild(new f.Element("markdown-embed"));
    const section = preview.appendChild(new f.Element("mod-frontmatter"));
    section.appendChild(new f.Element("frontmatter"));
    const frontmatter = { "excalidraw-plugin": "parsed", ...properties };
    f.frontmatters.set(f.ctx.sourcePath, frontmatter);
    const rendered = f.processor.markdownPostProcessor(section, { ...f.ctx, containerEl: preview, frontmatter });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.jobs.length, expectImage ? 1 : 0);
    if (expectImage) {
      const job = f.start();
      const image = await f.settle();
      await job; await rendered;
      assert.equal(preview.firstChild, image.firstChild);
    } else {
      await rendered;
      assert.ok(section.querySelector(".frontmatter"));
    }
  });
}

test("nested Markdown-side drawings and PNGs remain visible; drawing metadata stays hidden", async () => {
  for (const property of ["excalidraw-open-md", "excalidraw-embed-md", null]) {
    for (const src of ["target.excalidraw.md", "image.png", "#^as-image"]) {
      const f = fixture(); f.ctx.frontmatter = { "excalidraw-plugin": "parsed", ...(property ? { [property]: true } : {}) };
      f.frontmatters.set(f.ctx.sourcePath, f.ctx.frontmatter);
      const section = new f.Element("el-p excalidraw-display-none"); const embed = section.appendChild(new f.Element("internal-embed")); embed.setAttribute("src", src);
      const rendered = f.processor.markdownPostProcessor(section, f.ctx); await new Promise(resolve => setImmediate(resolve));
      const showsMarkdownSide = property === "excalidraw-embed-md";
      assert.equal(f.jobs.length, showsMarkdownSide && src !== "image.png" ? 1 : 0);
      if (showsMarkdownSide && src !== "image.png") { const job = f.start(); await f.settle(); await job; }
      await rendered;
      assert.equal(section.hasClass("excalidraw-display-none"), !showsMarkdownSide);
      if (showsMarkdownSide && src === "image.png") assert.equal(section.children[0], embed);
    }
  }
});

test("PDF postprocessing claims drawing images before native embed discovery", async () => {
  const f = fixture();
  const settings = deferred(); f.plugin.awaitSettings = () => settings.promise;
  const section = new f.Element();
  const draw = section.appendChild(new f.Element("internal-embed"));
  draw.setAttribute("src", "target.excalidraw.md#^frame=Slide with spaces");
  const plain = section.appendChild(new f.Element("internal-embed")); plain.setAttribute("src", "image.png");
  section.ownerDocument.body.querySelectorAll = () => [section];
  const rendered = f.processor.markdownPostProcessor(section, f.ctx);
  // Obsidian's MarkdownRenderer.postProcess discovers native embeds synchronously,
  // before awaiting any plugin promises. A frame reference is not a native block:
  // its fallback would parse the entire drawing, including recursive transclusions.
  const nativeEmbeds = section.querySelectorAll(".internal-embed").filter(el => !el.hasClass("is-loaded"));
  assert.deepEqual(nativeEmbeds, [plain], "only the plain image reaches the native renderer");
  assert.equal(f.requests.length, 0, "claiming an image does not bypass settings readiness");
  settings.resolve(); await new Promise(resolve => setImmediate(resolve));
  const job = f.start(); const image = await f.settle(); await job; await rendered;
  assert.equal(draw.children[0], image, "PDF rendering awaits the actual drawing image");
  assert.equal(section.children[1], plain, "native images remain untouched");
});

test("synchronous embed ownership preserves native text and hybrid Markdown", async () => {
  for (const property of [null, "excalidraw-open-md", "excalidraw-embed-md"]) {
    const f = fixture();
    if (property) f.frontmatters.set("target.excalidraw.md", { [property]: true });
    const section = new f.Element();
    const sources = ["target.excalidraw.md", "target.excalidraw.md#^text", "target.excalidraw.md#Heading", "target.excalidraw.md#^as-image", "target.excalidraw.md#^group=abcdefgh", "target.excalidraw.md#^area=abcdefgh", "target.excalidraw.md#^clippedframe=Slide", "image.png", "missing.md"];
    const embeds = sources.map(src => { const el = section.appendChild(new f.Element("internal-embed")); el.setAttribute("src", src); return el; });
    const rendered = f.processor.markdownPostProcessor(section, f.ctx);
    assert.deepEqual(embeds.map(el => el.hasClass("is-loaded")), [property !== "excalidraw-embed-md", false, false, true, true, true, true, false, false]);
    await new Promise(resolve => setImmediate(resolve));
    while (f.jobs.length) { const job = f.start(); await f.settle(); await job; }
    await rendered;
  }
});


test("EA Markdown drawing export scopes asset approval, link mapping, cancellation and cleanup to a call", async () => {
  const f = fixture();
  f.targetFile.stat = { mtime: 1, size: 100 };
  const owner = { importNode: svg => ({ ...svg, ownerDocument: owner }) };
  const loaders = [];
  class Loader {
    constructor() { loaders.push(this); }
    emptyPDFDocsMap() { this.released = true; }
  }
  const input = {
    file: f.targetFile,
    getFile: id => id === "permitted" ? { file: f.files.get("image.png"), linkParts: { original: "image.png" } } : null,
    scene: { elements: [
      { type: "image", fileId: "permitted" },
      { type: "image", fileId: "permitted" },
      { type: "image", fileId: "excluded" },
      { type: "image", fileId: "deleted", isDeleted: true },
    ] },
  };
  let exported;
  const { renderMarkdownDrawingEmbed } = f.compileDrawingExport(Loader, {
    createSVG: async (...args) => {
      const scope = args.at(-1);
      const assets = await scope.loadAssets(input, new Set(["permitted", "deleted"]));
      exported = { assets, link: scope.mapLink?.("[[private]]", scope.file), theme: args[4], withTheme: args[2].withTheme };
      return { ownerDocument: {} };
    },
  });
  const options = { sourcePath: f.sourceFile.path, format: "svg" };
  const calls = [], asset = { dataURL: "data:image/png;base64,AA==", mimeType: "image/png", size: { width: 1, height: 1 } };
  const result = await renderMarkdownDrawingEmbed(f.plugin, "![[./target.excalidraw.md|180]]", {
    ...options, theme: "dark", resolveAsset: ref => { calls.push(ref); return asset; }, mapLink: () => null,
  }, owner);
  assert.equal(result.svg.ownerDocument, owner);
  assert.equal(result.width, "180");
  assert.equal(result.theme, "dark");
  assert.equal(exported.theme, "dark");
  assert.equal(exported.withTheme, true);
  assert.equal(exported.assets.length, 1);
  assert.equal(exported.assets[0].dataURL, asset.dataURL);
  assert.equal(exported.link, null);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].file, f.files.get("image.png"));
  assert.equal(calls[0].link, "image.png");
  assert.ok(loaders[0].terminate && loaders[0].released);

  const signal = new AbortController();
  await assert.rejects(renderMarkdownDrawingEmbed(f.plugin, f.targetFile.path, {
    ...options, signal: signal.signal, resolveAsset: async () => { signal.abort(); return asset; },
  }, owner), { name: "AbortError" });
  assert.ok(loaders[1].terminate && loaders[1].released);
});
