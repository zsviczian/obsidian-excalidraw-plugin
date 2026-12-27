/** Execute the full production template/export module with only host/export boundaries substituted. */
import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { load } from "js-yaml";

function fixture(property = '"Main,padding=20"') {
  let source = `---\nexcalidraw-plugin: parsed\nexcalidraw-thumbnail: ${property}\n---\n## Drawing\n`;
  const frame = { id: "frame-id", type: "frame", name: "Main,padding=20", x: 10, y: 20, width: 120, height: 80, isDeleted: false };
  let elements = [frame, { id: "in", type: "rectangle", x: 20, y: 30, width: 5, height: 5, frameId: "frame-id" }, { id: "out", type: "rectangle", x: 1000, y: 1000, width: 5, height: 5 }];
  class TFile { path = "Drawing.md"; extension = "md"; }
  const file = new TFile(), requests = [], scenes = [], areas = []; let encode = async options => options, files = {};
  const context = vm.createContext({ console, PLUGIN_VERSION: "test" });
  const compile = (path, mocks) => {
    const code = ts.transpileModule(readFileSync(new URL('../../' + path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    const exports = {}; vm.runInContext(`(function(require,exports){${code}\n})`, context)(name => mocks[name] ?? {}, exports); return exports;
  };
  const parts = compile('src/utils/embeddedFilenameParts.ts', {});
  const metadata = compile('src/utils/frameMetadata.ts', { obsidian: { parseYaml: load } });
  const constants = { ROUNDNESS: { LEGACY: 1, PROPORTIONAL_RADIUS: 2, ADAPTIVE_RADIUS: 3 }, getCommonBoundingBox: ([element]) => {
    if (element.type === 'image' || element.type === 'frame' || element.id === 'marker-ink' || element.id === 'remote') {
      return { minX: element.x, minY: element.y, maxX: element.x + element.width, maxY: element.y + element.height };
    }
    assert.ok(element.bounds, `Unexpected detailed bounds calculation for ${element.id}`);
    return element.bounds;
  } };
  const dependencies = { 'src/constants/constants': constants };
  const elementUtils = compile('src/utils/excalidrawElementUtils.ts', dependencies);
  const api = compile('src/utils/excalidrawAutomateUtils.ts', {
    './frameMetadata': metadata,
    './clippedAreaGeometry': compile('src/utils/clippedAreaGeometry.ts', dependencies),
    './clippedAreaElements': compile('src/utils/clippedAreaElements.ts', { ...dependencies, './excalidrawElementUtils': elementUtils }),
    obsidian: { TFile, normalizePath: value => value },
    'src/shared/TextMode': { getTextMode: () => 'parsed' },
    'src/shared/ExcalidrawData': { ExcalidrawData: class {
      scene = { elements: structuredClone(elements), appState: { theme: 'light' }, files: structuredClone(files) };
      async loadData() {} async loadLegacyData() {} destroy() {}
    }, getExcalidrawMarkdownHeaderSection: value => value },
    'src/utils/utils': { ...parts,
      getPNG: async (scene, options, _padding, _scale, _files, _allow, area) => { scenes.push(scene); requests.push(options); areas.push(area); return encode(options); },
      getSVG: async (scene, options, _padding, _src, _files, _allow, area) => { scenes.push(scene); requests.push(options); areas.push(area); return { viewBox: { baseVal: {} }, setAttribute() {} }; },
    },
    './excalidrawViewUtils': { getFrameBasedOnFrameNameOrId: name => elements.find(frame => frame.type === 'frame' && (frame.id === name || frame.name === name)) },
    './excalidrawElementUtils': elementUtils,
    'src/constants/safeUrls': { URLs: {} },
  });
  const plugin = { app: { vault: { read: async () => source }, metadataCache: { getFirstLinkpathDest: () => file } }, settings: { exportPaddingSVG: 10 }, ea: { getElementsInFrame: frame => frame ? elements.filter(element => element.id === frame.id || element.frameId === frame.id) : [] } };
  const loader = { loadSceneFiles: async () => {} }, options = { withBackground: false, withTheme: false, isMask: false, drawingThumbnail: true };
  return { api, plugin, loader, options, requests, frame, file, scenes, areas, files: value => { files = value; },
    encode: value => { encode = value; }, source: value => { source = value; }, elements: value => { elements = value; } };
}

test("default thumbnails resolve exact YAML names while explicit whole/frame and ordinary exports retain precedence", async () => {
  const f = fixture();
  const get = (target, preview) => f.api.getTemplate(f.plugin, target, false, f.loader, 0, false, undefined, preview);
  assert.equal((await get('Drawing.md', true)).thumbnailFrame.id, 'frame-id');
  assert.equal((await get('Drawing.md#^as-image', true)).thumbnailFrame.id, 'frame-id');
  assert.equal((await get('Drawing.md', false)).thumbnailFrame, undefined);
  const whole = await get('Drawing.md#^frame=', true);
  assert.equal(whole.thumbnailFrame, undefined); assert.equal(whole.elements.length, 3);
  const explicit = await get('Drawing.md#^frame=frame-id', true);
  assert.equal(explicit.thumbnailFrame, undefined); assert.equal(explicit.elements.length, 2);
});

test("missing, ambiguous and invalid thumbnails fall back to the complete scene", async () => {
  for (const value of ['Missing', 'null', '[]', '""']) {
    const f = fixture(value), scene = await f.api.getTemplate(f.plugin, 'Drawing.md', false, f.loader, 0, false, undefined, true);
    assert.equal(scene.thumbnailFrame, undefined); assert.equal(scene.elements.length, 3);
  }
  const f = fixture(); f.elements([f.frame, { ...f.frame, id: 'other', frameRole: 'marker' }]);
  assert.equal((await f.api.getTemplate(f.plugin, 'Drawing.md', false, f.loader, 0, false, undefined, true)).thumbnailFrame, undefined);
});

test("PNG and SVG preview exports forward strict frame cropping without changing full-scene export defaults", async () => {
  const f = fixture();
  await f.api.createPNG('Drawing.md', 1, f.options, f.loader, 'light', undefined, undefined, [], f.plugin, 0);
  await f.api.createSVG('Drawing.md', false, f.options, f.loader, 'light', undefined, undefined, [], f.plugin, 0);
  assert.deepEqual(f.requests.map(options => options.exportingFrame.id), ['frame-id', 'frame-id']);
  await f.api.createPNG('Drawing.md', 1, { ...f.options, drawingThumbnail: false }, f.loader, 'light', undefined, undefined, [], f.plugin, 0);
  assert.equal(f.requests.at(-1).exportingFrame, undefined);
});

const crop = { type: 'ellipse', id: 'crop', x: 0, y: 0, angle: 0, width: 200, height: 200, opacity: 100, groupIds: ['group'] };
const clip = 'Drawing.md#^clippedarea=crop,padding=10,hideShape=true';
const box = (id, x, y, extra = {}) => ({ id, type: 'rectangle', x, y, width: 4, height: 4, angle: 0, roughness: 0, ...extra });
const ids = elements => Array.from(elements, element => element.id);

test("frame and clippedframe export the same marker viewport without native frame clipping", async () => {
  const f = fixture();
  const elements = [{ ...f.frame, frameRole: 'marker', x: -300, y: 170 },
    box('marker-ink', -299, 171), box('remote', -4000, 0)];
  f.elements(elements);
  const args = [f.options, f.loader, 'light', undefined, undefined, [], f.plugin, 0];
  for (const kind of ['frame', 'clippedframe']) {
    const ref = `Drawing.md#^${kind}=frame-id,padding=0`;
    await f.api.createSVG(ref, false, ...args);
    await f.api.createPNG(ref, 1, ...args);
  }
  assert.equal(f.scenes.length, 4);
  for (let i = 0; i < f.scenes.length; i++) {
    assert.deepEqual({ ...f.areas[i] }, { id: 'frame-id', x: -300, y: 170, width: 120, height: 80 });
    assert.equal(f.requests[i].frameRendering, undefined);
    assert.deepEqual(ids(f.scenes[i].elements), ['marker-ink']);
  }
});

test("clipped SVG and PNG cull distant vectors before export and preserve edge ink, stacking, frames and labels", async () => {
  const f = fixture();
  f.elements([
    ...Array.from({ length: 1000 }, (_, i) => box('far' + i, 5000 + i, 100, {
      type: ['line', 'arrow', 'freedraw', 'text', 'rectangle'][i % 5], groupIds: ['group'], fontSize: 20, angle: i % 2,
    })),
    box('corner', 0, 0), box('deleted', 100, 100, { isDeleted: true }),
    box('frame', 500, 500, { type: 'frame' }),
    box('near', 50, 50, { frameId: 'frame', boundElements: [{ id: 'far1', type: 'arrow' }, { id: 'label', type: 'text' }] }),
    crop, box('label', 500, 500, { type: 'text', fontSize: 20, containerId: 'near' }),
    box('padded', 206, 100), box('thick', 213, 100, { strokeWidth: 10 }),
    box('cross', 300, 100, { type: 'line', width: 300, bounds: { minX: 0, minY: 100, maxX: 300, maxY: 100 } }),
    box('rotated', 225, 90, { width: 8, height: 60, angle: 1.1, bounds: { minX: 200, minY: 100, maxX: 258, maxY: 140 } }),
  ]);
  let loads = 0;
  f.loader.loadSceneFiles = async () => { loads++; };
  const args = [f.options, f.loader, 'light', undefined, undefined, [], f.plugin, 0];
  await f.api.createSVG(clip, false, ...args);
  await f.api.createPNG(clip, 1, ...args);
  assert.equal(f.scenes.length, 2);
  for (const scene of f.scenes) {
    assert.equal(scene.elements.length, 8);
    assert.deepEqual(ids(scene.elements), ['frame', 'near', 'crop', 'label', 'padded', 'thick', 'cross', 'rotated']);
    assert.equal(scene.elements[2].opacity, 0);
  }

  // The same culling applies to EA overlays, including empty corners of a rotated triangle.
  const triangle = { ...crop, type: 'line', angle: Math.PI / 2, points: [[0, 0], [200, 0], [0, 200], [0, 0]],
    bounds: { minX: 0, minY: 0, maxX: 200, maxY: 200 } };
  f.elements([triangle, box('corner', 20, 180), box('edge', 50, 55)]);
  const overlays = [box('inside', 140, 50, { type: 'image', fileId: 'a' }), box('outside', 20, 160, { type: 'image', fileId: 'b' })];
  await f.api.createSVG(clip, false, f.options, f.loader, 'light', undefined, undefined, overlays, f.plugin, 0,
    undefined, { a: { id: 'a' }, b: { id: 'b' } });
  assert.deepEqual(ids(f.scenes.at(-1).elements), ['crop', 'edge', 'inside']);
  assert.deepEqual(Object.keys(f.scenes.at(-1).files), ['a']);
  assert.equal(loads, 0, 'vector-only templates should skip asset loading');
});

test("clipped templates limit asset loading and link mapping for saved, legacy and live drawings", async () => {
  const f = fixture();
  const elements = [crop, box('in', 50, 50, { type: 'image', fileId: 'a', link: 'near' }),
    box('out', 800, 900, { type: 'image', fileId: 'b', link: 'far' }), box('far', 700, 800, { link: 'far' })];
  const files = { a: { id: 'a' }, b: { id: 'b' } };
  f.elements(elements); f.files(files);
  const loaded = [], mapped = [];
  f.loader.loadSceneFiles = async ({ excalidrawData, fileIDWhiteList }) => {
    loaded.push([ids(excalidrawData.scene.elements), Array.from(fileIDWhiteList)]);
  };
  for (const mode of ['saved', 'legacy', 'live']) {
    f.file.extension = mode === 'legacy' ? 'excalidraw' : 'md';
    const override = { file: f.file, current: () => true, mapLink: link => { mapped.push(link); return link; } };
    if (mode === 'live') override.scene = { elements, files, appState: {} };
    const result = await f.api.getTemplate(f.plugin, clip, true, f.loader, 0, false, undefined, false, override);
    assert.deepEqual(ids(result.elements), ['crop', 'in']);
    assert.deepEqual(Object.keys(result.files), ['a']);
    assert.equal(result.elements[0].opacity, 0);
  }
  assert.deepEqual(loaded, [[['crop', 'in'], ['a']]]);
  assert.deepEqual(mapped, ['near', 'near', 'near']);
  assert.equal(crop.opacity, 100);
  assert.deepEqual(ids(elements), ['crop', 'in', 'out', 'far']);
  assert.deepEqual(Object.keys(files), ['a', 'b']);
});

test("cancelled PNG exports stop before rasterization or discard a completed encoder result", async () => {
  const f = fixture(), args = () => ['Drawing.md', 3, f.options, f.loader, 'light', undefined, undefined, [], f.plugin, 0];
  f.loader.terminate = true;
  await f.api.createPNG(...args()); assert.equal(f.requests.length, 0);
  f.loader.terminate = false;
  let release; const read = new Promise(resolve => { release = resolve; }); f.plugin.app.vault.read = () => read;
  const pending = f.api.createPNG(...args()); f.loader.terminate = true; release('');
  assert.equal(await pending, null); assert.equal(f.requests.length, 0);
  f.loader.terminate = false; f.plugin.app.vault.read = async () => '';
  f.loader.loadSceneFiles = async () => { queueMicrotask(() => { f.loader.terminate = true; }); };
  assert.equal(await f.api.createPNG(...args()), null); assert.equal(f.requests.length, 0);
  f.loader.terminate = false; f.loader.loadSceneFiles = async () => {};
  let finishEncoding, started;
  const encoding = new Promise(resolve => { finishEncoding = resolve; }), entered = new Promise(resolve => { started = resolve; });
  f.encode(() => { started(); return encoding; });
  const last = f.api.createPNG(...args()); await entered; f.loader.terminate = true; finishEncoding(new Blob(['png']));
  assert.equal(await last, null); assert.equal(f.requests.length, 1);
});
