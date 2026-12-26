/** Exercise the pinned encoder against the browser inflater shipped by Rollup. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import pako from "pako/dist/pako_inflate.min.js";
import { compressPayload } from "../compressPayload.mjs";

test("payloads preserve UTF-8 and binary bytes with a reproducible gzip header", () => {
  for (const input of [
    "",
    "Русский 繁體中文 Español 🚀\n",
    Uint8Array.from({ length: 256 }, (_, i) => i),
  ]) {
    const encoded = compressPayload(input);
    const bytes = Buffer.from(input);
    assert.equal(compressPayload(bytes), encoded);
    const gzip = Buffer.from(encoded, "base64");
    assert.equal(gzip.subarray(0, 10).toString("hex"), "1f8b08000000000002ff");
    assert.deepEqual(Buffer.from(pako.inflate(gzip)), bytes);
  }
});

test("the production encoder beats level-9 zlib on a real locale", () => {
  const source = readFileSync(
    new URL("../../src/lang/locale/ru.ts", import.meta.url),
  );
  const packed = compressPayload(source);
  assert.ok(
    packed.length < deflateSync(source, { level: 9 }).toString("base64").length,
  );
  assert.ok(
    Buffer.from(pako.inflate(Buffer.from(packed, "base64"))).equals(source),
  );
});
