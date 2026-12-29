/** Preserve the former subset selection and physical file bytes using the shared registry. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

const faces = JSON.parse(
  readFileSync(
    new URL("../../tests/fixtures/cjk-font-faces.json", import.meta.url),
  ),
);
const selections = JSON.parse(
  readFileSync(
    new URL("../../tests/fixtures/cjk-range-selections.json", import.meta.url),
  ),
);
// Use the production pool without importing the rest of the utils barrel.
const mocks = { "src/constants/constants": { FRONTMATTER_KEYS: {} } };
const harness = sourceHarness(mocks);
const { PromisePool, promiseTry } = await harness.importModule(
  "src/utils/embeddedAssetUtils.ts",
);
mocks["./utils"] = { PromisePool, promiseTry };
globalThis.window = { setTimeout };
const { preloadXiaolaiSubsets, matchesCJKRange } = await harness.importModule(
  "src/utils/CJKLoader.ts",
);
test.after(() => {
  harness.close();
  delete globalThis.window;
});

const doc = {fonts: new Set()};
function registry(subsets = faces, install = async (_uri, _descriptor, bytes) => Boolean(bytes)) {
  return {
    registered: new Map([
      [1, { fontFaces: [{ fontFace: { family: "Virgil" }, urls: [] }] }],
      [
        100,
        {
          fontFaces: subsets.map(({ uri, descriptors }) => ({
            urls: [
              new URL(
                "https://fixture.invalid/fonts/" + encodeURIComponent(uri),
              ),
            ],
            fontFace: {
              family: "Xiaolai",
              unicodeRange: descriptors.unicodeRange,
            },
            loadManagedFace: async (characters, fontSet, {ownerDocument, readLocal}) => {
              assert.equal(characters, null);
              assert.equal(ownerDocument, doc);
              assert.equal(fontSet, doc.fonts);
              return install(uri, descriptors, await readLocal());
            },
          })),
        },
      ],
    ]),
  };
}
for (const { ranges, indices } of selections) {
  test(`shared CJK registry preserves former selection and bytes for ${JSON.stringify(ranges)}`, async () => {
    const expected = indices.map((i) => faces[i]);
    const installed = [];
    const result = await preloadXiaolaiSubsets(registry(faces, async (uri, descriptors, bytes) => {
      installed.push({uri: Buffer.from(bytes).toString(), descriptors});
      return true;
    }), ranges, [doc], async (name) => new TextEncoder().encode(name).buffer);
    assert.deepEqual(installed, expected);
    assert.equal(result, Object.values(ranges).some(Boolean) ? Boolean(expected.length) : undefined);
  });
}
test("disabled CJK loading leaves the component registry uninitialized", async () => {
  const fonts = {
    get registered() {
      throw Error("Unexpected registry access");
    },
  };
  assert.equal(
    await preloadXiaolaiSubsets(fonts, {c: false, j: false, k: false}, [doc], async () => undefined),
    undefined,
  );
});
test("missing registry and missing local files retain the failure signal", async () => {
  const enabled = {c: true, j: true, k: true};
  const missing = async () => undefined;
  assert.equal(
    await preloadXiaolaiSubsets({registered: new Map()}, enabled, [doc], missing),
    false,
  );
  assert.equal(await preloadXiaolaiSubsets(registry(), enabled, [doc], missing), false);
});
test("range filtering accepts FontFace-normalized uppercase ranges and structural URLs", async () => {
  assert.equal(
    matchesCJKRange(
      { uri: "test", descriptors: { unicodeRange: "U+4E00-9FFF" } },
      { c: true, j: false, k: false },
    ),
    true,
  );
  const bytes = new Uint8Array([0, 1, 255]);
  const fonts = {
    registered: new Map([
      [
        100,
        {
          fontFaces: [
            {
              urls: [{ pathname: "/assets/local%20subset.woff2" }],
              fontFace: { family: "Xiaolai", unicodeRange: "U+4E00-9FFF" },
              loadManagedFace: async (_characters, _fontSet, {readLocal}) => {
                assert.equal(await readLocal(), bytes.buffer);
                return true;
              },
            },
          ],
        },
      ],
    ]),
  };
  const result = await preloadXiaolaiSubsets(fonts, {c: true, j: false, k: false}, [doc], async (name) => {
    assert.equal(name, "local subset.woff2");
    return bytes.buffer;
  });
  assert.equal(result, true);
});
