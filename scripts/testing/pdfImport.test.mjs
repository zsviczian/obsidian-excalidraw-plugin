/** Execute the actual PDF loader method with deterministic PDF.js/canvas boundaries.
 * AST isolation receives no whole-module source-coverage or native-render credit.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function loader({
  reproduceOriginal = false,
  rotation = 0,
  failure,
  cached,
  mime = "image/png",
} = {}) {
  const file = new URL(
    "../../src/shared/EmbeddedFileLoader.ts",
    import.meta.url,
  );
  const source = readFileSync(file, "utf8");
  const tree = ts.createSourceFile(
    file.pathname,
    source,
    ts.ScriptTarget.Latest,
    true,
  );
  let method, cacheKey, cleanup;
  const visit = (node) => {
    if (
      ts.isMethodDeclaration(node) &&
      node.name.getText(tree) === "emptyPDFDocsMap"
    )
      cleanup = node.getText(tree);
    if (
      ts.isMethodDeclaration(node) &&
      node.name.getText(tree) === "pdfToDataURL"
    )
      method = node.getText(tree);
    if (
      ts.isVariableStatement(node) &&
      node.declarationList.declarations.some(
        (d) => d.name.getText(tree) === "getPDFCacheId",
      )
    )
      cacheKey = node.getText(tree);
    ts.forEachChild(node, visit);
  };
  visit(tree);
  assert.ok(method && cacheKey);
  if (reproduceOriginal)
    method = method.replace("linkParts.ref?.split", "linkParts.ref.split");
  const encoders = [],
    writes = [],
    documents = [];
  const pages = [],
    crops = [],
    errors = [],
    canvases = [];
  const canvas = () => {
    const value = {
      width: 0,
      height: 0,
      getContext: () => ({}),
      toBlob(callback) {
        assert.ok(
          value.width > 0 && value.height > 0,
          "Output released before encoding",
        );
        if (failure === "throw") throw Error("encoding failed");
        queueMicrotask(() => {
          assert.ok(
            value.width > 0 && value.height > 0,
            "Output released during encoding",
          );
          callback(
            failure === "null"
              ? null
              : new Blob(["owned-render"], { type: mime }),
          );
        });
      },
    };
    canvases.push(value);
    return value;
  };
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      `${cacheKey}\nexport class Subject {${method}\n${cleanup}}`,
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
    {
      exports,
      Blob,
      PreviewImageType: { PNG: 1 },
      createEl: canvas,
      sleep: async () => {},
      getImageCache: () => ({
        isReady: () => true,
        getImageCacheData: async (key, options) => {
          if (failure === "cache") throw Error("cache failed");
          if (cached && cached.renderScale >= (options.minRenderScale ?? 0))
            return cached;
        },
        addImageToCache: (...args) => writes.push(args),
      }),
      getPDFDoc: async () => {
        const doc = {
          destroy() {
            this.destroyed = (this.destroyed ?? 0) + 1;
          },
          getPage: async (number) => {
            pages.push(number);
            return {
              getViewport: ({ scale }) => ({
                width: 100 * scale,
                height: 80 * scale,
              }),
              render: () => ({
                promise: Promise.resolve().then(() => {
                  if (failure === "cancel") subject.terminate = true;
                  if (failure === "retry" && pages.length === 1)
                    throw "WorkerTransport";
                  if (failure === "render") throw "render failed";
                }),
              }),
              view: [0, 0, 100, 80],
              rotate: rotation,
            };
          },
        };
        documents.push(doc);
        return doc;
      },
      cropCanvas: (source, crop) => {
        assert.deepEqual([source.width, source.height], [200, 160]);
        crops.push(crop);
        return Object.assign(canvas(), {
          width: crop.width,
          height: crop.height,
        });
      },
      blobToBase64: async (blob) => {
        encoders.push("binary");
        return Buffer.from(await blob.arrayBuffer()).toString("base64");
      },
      blobToDataURL: async (blob) => {
        encoders.push("reader");
        return (
          "data:" +
          blob.type +
          ";base64," +
          Buffer.from(await blob.arrayBuffer()).toString("base64")
        );
      },
      errorlog: (error) => errors.push(error),
    },
  );
  const subject = Object.assign(new exports.Subject(), {
    beforeFileRead: false,
    plugin: { settings: { pdfScale: 2, allowImageCacheInScene: true } },
    pdfDocsMap: new Map(),
    pdfDocs: new Set(),
    terminate: false,
  });
  return {
    subject,
    pages,
    crops,
    errors,
    canvases,
    encoders,
    writes,
    documents,
  };
}

for (const [name, parts, page, size] of [
  ["plain PDF file", { ref: null, page: null }, 1, [200, 160]],
  ["missing PDF reference", { ref: undefined, page: undefined }, 1, [200, 160]],
  ["explicit PDF page", { ref: "page=2", page: 2 }, 2, [200, 160]],
  ["explicit PDF crop", { ref: "page=1&rect=1,2,5,8", page: 1 }, 1, [8, 12]],
])
  test("PDF loader renders " + name, async () => {
    const state = loader();
    const result = await state.subject.pdfToDataURL(
      { path: "Assets/Small.pdf" },
      parts,
    );
    assert.equal(state.errors.length, 0);
    assert.deepEqual(state.pages, [page]);
    assert.equal(result[1].width, size[0]);
    assert.equal(result[1].height, size[1]);
    assert.match(result[0], /^data:image\/png;base64,/);
    assert.equal(result[2].right, 100);
    assert.equal(result[3], 2);
    assert.equal(result[4], false);
    assert.equal(state.canvases.at(-1).width, 0);
    assert.equal(state.canvases.at(-1).height, 0);
    if (parts.ref?.includes("rect="))
      assert.deepEqual(
        { ...state.crops[0] },
        { left: 2, top: 144, width: 8, height: 12 },
      );
  });

test("the previous plain-PDF null-reference path fails the loader evidence", async () => {
  const state = loader({ reproduceOriginal: true });
  const result = await state.subject.pdfToDataURL(
    { path: "Assets/Small.pdf" },
    { ref: null, page: null },
  );
  assert.equal(result[0], null);
  assert.equal(state.errors.length, 1);
  assert.match(String(state.errors[0].error), /null.*split/);
  assert.deepEqual(state.pages, []);
});

const pdf = { path: "Assets/Small.pdf" };
const crop = { ref: "page=1&rect=1,2,5,8", page: 1 };
const png =
  "data:image/png;base64," + Buffer.from("owned-render").toString("base64");
function checkReleased(state) {
  state.subject.emptyPDFDocsMap();
  state.subject.emptyPDFDocsMap();
  for (const doc of state.documents) assert.equal(doc.destroyed, 1);
  for (const canvas of state.canvases)
    assert.deepEqual([canvas.width, canvas.height], [0, 0]);
}

for (const [rotation, left, top, width, height] of [
  [0, 2, 144, 8, 12],
  [90, 4, 150, 12, 8],
  [180, 190, 4, 8, 12],
  [270, 184, 2, 12, 8],
]) {
  test(
    "PDF crop releases both canvases after copying rotation " + rotation,
    async () => {
      const state = loader({ rotation });
      const result = await state.subject.pdfToDataURL(pdf, crop);
      assert.deepEqual({ ...state.crops[0] }, { left, top, width, height });
      assert.deepEqual({ ...result[1] }, { width, height });
      assert.equal(result[2].rotate, rotation);
      assert.equal(result[0], png);
      assert.equal(state.writes.length, 1);
      assert.equal(state.canvases.length, 2);
      checkReleased(state);
    },
  );
}

for (const failure of ["cancel", "null", "throw", "render", "retry", "cache"]) {
  test(
    "PDF rendering releases every temporary canvas on " + failure,
    async () => {
      const state = loader({ failure });
      const result = await state.subject.pdfToDataURL(pdf, { page: 1 });
      if (failure === "retry") {
        assert.equal(state.documents.length, 2);
        assert.equal(result[0], png);
        assert.equal(state.writes.length, 1);
      } else {
        assert.deepEqual([...result], [null, null, null, null, false]);
        assert.equal(state.writes.length, 0);
        assert.equal(state.errors.length, failure === "cancel" ? 0 : 1);
      }
      checkReleased(state);
    },
  );
}

test("PDF PNGs retain bytes, metadata and render scale on fresh, warm and upgraded reads", async () => {
  for (const mime of ["image/png", "", "application/octet-stream"]) {
    const first = loader({ mime });
    const fresh = await first.subject.pdfToDataURL(pdf, { page: 1 });
    const [, , blob, metadata] = first.writes[0];
    const cached = { blob, ...metadata };
    const next = loader({ cached });
    const warm = await next.subject.pdfToDataURL(pdf, { page: 1 });
    assert.equal(warm[4], true);
    assert.equal(fresh[4], false);
    assert.equal(fresh[0], png);
    assert.equal(
      JSON.stringify(warm.slice(0, 4)),
      JSON.stringify(fresh.slice(0, 4)),
    );
    assert.deepEqual(next.pages, []);
    assert.deepEqual(next.writes, []);
    const encoder = mime === "image/png" ? "reader" : "binary";
    assert.deepEqual(first.encoders, [encoder]);
    assert.deepEqual(next.encoders, [encoder]);
    const upgraded = await next.subject.pdfToDataURL(
      pdf,
      { page: 1 },
      { pdfScale: 3 },
    );
    assert.equal(upgraded[3], 3);
    assert.equal(upgraded[4], false);
    assert.equal(next.writes.length, 1);
    assert.deepEqual(next.encoders, [encoder, "reader"]);
  }
});
