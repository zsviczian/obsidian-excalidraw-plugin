import assert from "node:assert/strict";
import test from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";
const graph = sourceHarness({ "./pathUtils": { cleanBlockRef: value => value, cleanSectionHeading: value => value } });
const { rewriteDrawingPreviewLink: rewrite, getDrawingPreviewParts: parts } = await graph.importModule("src/utils/drawingPreviewLink.ts");
const { getEmbeddedFileMasterLink: restore } = await graph.importModule("src/utils/linkUtils.ts");
const { getThumbnailPaddingConfig } = await graph.importModule("src/utils/thumbnailPadding.ts");
const { formatCopyReference, getCopyReferenceSelection, getCopyReferenceTab } = await graph.importModule("src/utils/copyImageReference.ts");
test.after(() => graph.close());

test("thumbnail and whole-scene padding remain independent of frame selection and anchoring", () => {
  assert.equal(rewrite("Draw.md", { padding: 40 }), "Draw.md#^as-image,padding=40");
  assert.equal(rewrite("Draw.md#^group=abc", { padding: 40 }), "Draw.md#^group=abc,padding=40");
  assert.equal(parts("Draw.md#^as-image,padding=40|100%").blockref, "as-image");
  assert.equal(parts("Draw.md#^as-image,padding=40|100%").padding, 40);
  assert.equal(rewrite("Draw.md#^frame=,padding=40|100%", { frame: null }), "Draw.md#^as-image,padding=40|100%");
  assert.equal(rewrite("Draw.md#^as-image,padding=40|100%", { frame: "b" }), "Draw.md#^frame=b,padding=40|100%");
  assert.equal(rewrite("Draw.md#^frame=b,padding=40|100%", { padding: null }), "Draw.md#^frame=b|100%");
  assert.equal(rewrite("Draw.md#^frame=b,padding=40|100%", { anchored: false }), "Draw.md#^frame=b,padding=40");
  assert.equal(rewrite("100% ../Draw.md#^area=a|Caption", { anchored: true }), "100% ../Draw.md#^area=a|Caption|100%");
});

test("preview changes preserve raw encoding, padding, other aliases and the shared master-map link", () => {
  const old = "../Draw%20one%23%5Eclippedframe%3DOld%2Cpadding%3D00%2E50|Alias|100%";
  assert.equal(rewrite(old, { frame: "new" }), "../Draw%20one%23%5Eclippedframe%3Dnew%2Cpadding%3D00%2E50|Alias|100%");
  assert.equal(rewrite("Draw.md#^frame=Part,padding=10, two", { padding: 20 }), "Draw.md#^frame=Part,padding=10, two,padding=20");
  assert.equal(restore("Draw.md|100%", "^as-image,padding=40|100%"), "Draw.md#^as-image,padding=40|100%");
  assert.equal(restore("Draw.md|100%", "^frame=b,padding=40"), "Draw.md#^frame=b,padding=40|100%");
  assert.equal(restore("Draw.md", "^frame=b,padding=40|Caption"), "Draw.md#^frame=b,padding=40|Caption");
  assert.equal(restore("Draw.md|100%", null), "Draw.md|100%");
});

test("outer thumbnail padding enlarges the viewport while retaining the original frame clip", () => {
  const frame = { id: "f", x: 100, y: 200, width: 300, height: 150 };
  const config = getThumbnailPaddingConfig({ exportingFrame: frame, withBackground: false, withTheme: true }, { theme: "dark" }, 25, 2);
  assert.deepEqual(config, { exportingFrame: frame, padding: 0, scale: 2, fit: "none", origin: "canvas", x: 75, y: 175, width: 350, height: 200, theme: "dark", canvasBackgroundColor: false });
  assert.equal(config.exportingFrame, frame);
});

test("clipped-area parameters parse in either order and edit independently", () => {
  const link = "100% Map#^clippedarea=shape_1,padding=0,hideShape=true|Caption|100%";
  const parsed = parts(link);
  assert.equal(parsed.filepath, "100% Map");
  assert.equal(parsed.blockref, "shape_1");
  assert.equal(parsed.hasClippedArearef, true);
  assert.equal(parsed.hideShape, true);
  assert.equal(parsed.padding, 0);
  assert.equal(rewrite(link, { hideShape: false }), "100% Map#^clippedarea=shape_1,padding=0|Caption|100%");
  assert.equal(rewrite(link, { padding: null }), "100% Map#^clippedarea=shape_1,hideShape=true|Caption|100%");
  assert.equal(rewrite(link, { frame: "new" }), "100% Map#^frame=new,padding=0|Caption|100%");
  assert.equal(rewrite(link, { frame: null }), "100% Map#^as-image,padding=0|Caption|100%");
  assert.equal(rewrite("Map#^frame=Name,hideShape=true,padding=6", { hideShape: true }), "Map#^frame=Name,hideShape=true,padding=6");
  const encoded = "./Map%20one%23%5Eclippedarea%3Dshape%2ChideShape%3Dfalse%2Cpadding%3D0%2E25|300";
  assert.equal(parts(encoded).hideShape, false);
  assert.equal(parts(encoded).padding, 0.25);
  assert.equal(rewrite(encoded, { hideShape: true }), "./Map%20one%23%5Eclippedarea%3Dshape,hideShape=true,padding=0.25|300");
  for (const fragment of ["", "shape,padding=-1", "shape,hideShape=wrong", "shape,padding=0,padding=1"]) {
    const invalid = parts("Map#^clippedarea=" + fragment);
    assert.equal(invalid.hasClippedArearef, true, fragment);
    assert.equal(invalid.blockref, "", fragment);
  }
});

test("copy-reference defaults follow the selection and restore only available saved tabs", () => {
  const text = { type: "text" }, frame = { type: "frame" }, polygon = { type: "line" }, shape = { type: "rectangle" };
  assert.equal(getCopyReferenceSelection([text], false), "text");
  assert.equal(getCopyReferenceSelection([frame], false), "frame");
  assert.equal(getCopyReferenceSelection([polygon], false, polygon), "polygon");
  assert.equal(getCopyReferenceSelection([polygon, shape], true, polygon), "group");
  assert.equal(getCopyReferenceSelection([polygon, shape], false), "multiple");
  const tabs = ["element", "area", "group", "frame"];
  for (const [selection, expected] of [["text", "element"], ["frame", "frame"], ["group", "group"],
    ["polygon", "area"], ["shape", "area"], ["element", "area"], ["multiple", "area"]]) {
    assert.equal(getCopyReferenceTab(selection, tabs), expected);
  }
  assert.equal(getCopyReferenceTab("group", tabs, "area"), "area");
  assert.equal(getCopyReferenceTab("group", ["element", "area", "group"], "frame"), "group");
});

test("copy-reference formatting shortens only the preview and retains the embed anchor", () => {
  const path = "Drawings/With spaces/Drawing.md", fragment = "#^clippedarea=shape,hideShape=true";
  assert.equal(formatCopyReference(path, fragment, "", "embed", true, true), `![[.../Drawing.md${fragment}|100%]]`);
  assert.equal(formatCopyReference(path, fragment, "", "embed", true), `![[${path}${fragment}|100%]]`);
  assert.equal(formatCopyReference(path, fragment, "", "link", true), `[[${path}${fragment}]]`);
  assert.equal(formatCopyReference("Root.md", fragment, "Alias", "link", false, true), `[[Root.md${fragment}|Alias]]`);
});
