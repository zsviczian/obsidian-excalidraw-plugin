import assert from "node:assert/strict";
import test from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

test("pasting an edited LaTeX equation isolates the conflicting file without changing unaffected IDs", async () => {
  let nextId = 0;
  const unrelatedRender = () => { throw Error("Pasting must not decode or render an SVG"); };
  const graph = sourceHarness({
    obsidian: { TFile: class {} },
    "src/constants/constants": { CaptureUpdateAction: { NEVER: "NEVER" }, fileid: () => "new-" + ++nextId },
    "src/utils/embeddedAssetUtils": { svgToBase64: unrelatedRender },
    "src/utils/svgImageUtils": { decodeSVGDataURL: unrelatedRender },
  });
  try {
    const { preparePastedEquations } = await graph.importModule("src/shared/LaTeX.ts");
    const original = { latex: "V", isLoaded: true };
    const equations = new Map([["shared", original], ["unchanged", original], ["no-bitmap", original]]);
    const drawing = {
      getEquation: id => equations.get(id),
      getFile: id => id === "regular-image",
      getMermaid: () => undefined,
      setEquation: (id, value) => equations.set(id, value),
    };
    const image = (fileId, latex) => ({ type: "image", fileId, customData: { latex }, width: 184, height: 28 });
    const incoming = { id: "shared", mimeType: "image/svg+xml", dataURL: "data:image/svg+xml,new-formula" };
    const pasted = {
      elements: [
        image("shared", "V^2"), image("unchanged", "V"), image("fresh", "V"),
        image("no-bitmap", "V^2"), image("regular-image", "V"),
        { type: "rectangle", id: "anchor" },
      ],
      files: { shared: incoming },
    };
    preparePastedEquations(pasted, drawing);
    assert.deepEqual(pasted.elements.map(element => element.fileId), ["new-1", "unchanged", "fresh", "new-2", "regular-image", undefined]);
    assert.deepEqual(pasted.files, { "new-1": { ...incoming, id: "new-1" } });
    assert.equal(incoming.id, "shared", "the source binary record is not rewritten");
    assert.equal(equations.get("shared"), original);
    assert.equal(equations.get("unchanged"), original);
    assert.deepEqual(equations.get("new-1"), { latex: "V^2", isLoaded: true });
    assert.deepEqual(equations.get("new-2"), { latex: "V^2", isLoaded: false });
    assert.equal(equations.has("regular-image"), false);
    assert.deepEqual([pasted.elements[0].width, pasted.elements[0].height], [184, 28]);
  } finally { graph.close(); }
});
