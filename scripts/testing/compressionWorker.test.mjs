import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import LZString from "lz-string";

const source = readFileSync(new URL("../../src/shared/Workers/compression-worker.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

// Use the actual worker program and host code. Only dispatch and Blob URL lifetimes are controlled.
function fixture(failure) {
  let count = 0;
  const exports = {}, live = new Map(), requests = [], workers = [], errors = [];
  class Worker {
    constructor(url) {
      this.blob = live.get(url);
      if (failure === count) throw Error("worker unavailable");
      workers.push(this);
    }
    terminate() { this.stopped = true; }
    postMessage(data) { requests.push(data); }
    async respond(index) {
      const self = { postMessage: data => this.onmessage({ data }) };
      vm.runInNewContext(await this.blob.text(), { self });
      self.onmessage({ data: requests[index] });
    }
  }
  vm.runInNewContext(outputText, {
    exports, Blob, Worker: failure === "unsupported" ? undefined : Worker,
    URL: {
      createObjectURL(blob) { const url = "blob:" + (++count); live.set(url, blob); return url; },
      revokeObjectURL(url) { assert.ok(live.delete(url), "unknown or already released URL"); },
    },
    console: { error: (...args) => errors.push(args) },
  });
  return { api: exports, live, workers, errors };
}

test("compression produces exact chunks and handles replies out of order", async () => {
  const { api, workers } = fixture();
  assert.equal(api.IS_WORKER_SUPPORTED, true);
  api.initCompressionWorker();
  const input = JSON.stringify(Array.from({ length: 250 }, (_, id) => ({ id, text: "A®箭頭" })));
  const expected = LZString.compressToBase64(input).match(/.{1,256}/g).join("\n\n");
  const compressed = api.runCompressionWorker(input, "compress");
  const decompressed = api.runCompressionWorker(expected.replaceAll("\n", "\r\n"), "decompress");
  await workers[1].respond(1);
  assert.equal(await decompressed, input);
  await workers[1].respond(0);
  assert.equal(await compressed, expected);
  api.terminateCompressionWorker();
});

test("probe and worker release each URL once across repeated init and termination", () => {
  const { api, live, workers } = fixture();
  assert.ok(workers[0].stopped);
  assert.equal(live.size, 0);
  for (let i = 0; i < 25; i++) {
    api.initCompressionWorker();
    api.initCompressionWorker();
    assert.equal(workers.length, i + 2);
    assert.equal(live.size, 1);
    api.terminateCompressionWorker();
    assert.equal(live.size, 0);
    api.terminateCompressionWorker();
    assert.ok(workers.at(-1).stopped);
  }
});

for (const failure of [1, 2, "unsupported"]) {
  test("compression URL cleanup tolerates worker failure " + failure, () => {
    const { api, live, errors } = fixture(failure);
    assert.equal(api.IS_WORKER_SUPPORTED, failure === 2);
    assert.equal(errors.length, failure === 2 ? 0 : 1);
    assert.equal(live.size, 0);
    if (failure !== 1) assert.throws(() => api.initCompressionWorker());
    assert.equal(live.size, 0);
    api.terminateCompressionWorker();
    api.terminateCompressionWorker();
    if (failure !== "unsupported") {
      api.initCompressionWorker();
      api.terminateCompressionWorker();
      assert.equal(live.size, 0);
    }
  });
}
