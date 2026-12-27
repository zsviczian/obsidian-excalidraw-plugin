import assert from "node:assert/strict";
import test from "node:test";
import LZString from "lz-string";
import { sourceHarness } from "./sourceHarness.mjs";

const constants = { JSON_parse: value => JSON.parse(value.replaceAll("&#91;", "[")), MD_MARKDOWN_IMAGES: "Markdown Images",
  ROUNDNESS: { LEGACY: 1, PROPORTIONAL_RADIUS: 2, ADAPTIVE_RADIUS: 3 },
  getCommonBoundingBox: ([element]) => ({ minX: element.x - 100, maxX: element.x, minY: element.y, maxY: element.y + 80 }) };
const decompress = value => LZString.decompressFromBase64(value.replace(/\s/g, ""));
const graph = sourceHarness({
  "src/constants/constants": constants, "../constants/constants": constants,
  "../utils/sceneDataUtils": { compress() {}, compressAsync() {}, updateFrontmatterInString() {}, decompress },
  "./sceneDataUtils": { decompressAsync: async value => decompress(value) },
  "../utils/obsidianUtils": { isObsidianThemeDark: false },
});
const { getDrawingPaddingMax } = await graph.importModule("src/utils/drawingPadding.ts");
const { readDrawingPreviewElements } = await graph.importModule("src/utils/drawingPreviewScene.ts");
const { getClippedArea, getSelectedClippedAreaShape } = await graph.importModule("src/utils/clippedAreaGeometry.ts");
test.after(() => graph.close());
const bounds = elements => ({ minX: Math.min(...elements.map(el => el.x)), minY: Math.min(...elements.map(el => el.y)),
  maxX: Math.max(...elements.map(el => el.x + el.width)), maxY: Math.max(...elements.map(el => el.y + el.height)) });
const rect = (id, x, y, width, height, extra = {}) => ({ id, type: "rectangle", x, y, width, height, ...extra });

test("area range covers off-center scene edges beyond 2000 and ignores deleted elements", () => {
  const elements = [rect("area",200,50,100,100),rect("left",-900,-500,20,20),rect("far",6000,4000,200,200),rect("deleted",1e9,1e9,1,1,{isDeleted:true})];
  assert.equal(getDrawingPaddingMax(elements,"Draw#^area=area,padding=0",bounds),6000);
  assert.equal(getDrawingPaddingMax(elements,"Draw#^area=area,padding=999",bounds),6000,"current padding must not affect the limit");
  assert.equal(getDrawingPaddingMax(elements,"Draw#^frame=area",bounds),100);
  assert.equal(getDrawingPaddingMax(elements,"Draw",bounds),100);
  assert.equal(getDrawingPaddingMax(elements,"Draw#^area=missing",bounds),100);
  const withText = [rect("box",-100,-100,400,300),rect("text",0,0,20,20,{type:"text",containerId:"box"}),rect("far",1000,0,10,10)];
  assert.equal(getDrawingPaddingMax(withText,"Draw#^area=text",bounds),810,"bound text uses the same container as the zero-padding crop");
});

test("padding geometry reads plain, compressed and legacy saved scenes without resolving embeds", async () => {
  const scene={elements:[rect("area",0,0,100,100),rect("saved-text",300,0,23,20,{type:"text",text:"Saved text"}),rect("deleted",999,0,1,1,{isDeleted:true})]};
  const json=JSON.stringify(scene), sources=[
    `# Text Elements\nA changed embedded note ^saved-text\n\n## Drawing\n\x60\x60\x60json\n${json}\n\x60\x60\x60\n`,
    `\n## Drawing\n\x60\x60\x60compressed-json\n${LZString.compressToBase64(json)}\n\x60\x60\x60\n`,json,
  ];
  let reads=0;
  for(let index=0;index<sources.length;index++){
    const vault={cachedRead:async()=>{reads++;return sources[index];}};
    const elements=await readDrawingPreviewElements(vault,{extension:index===2?"excalidraw":"md"});
    assert.equal(elements.length,2);assert.equal(elements[1].text,"Saved text");assert.equal(elements[1].width,23);
  }
  assert.equal(reads,3);
  await assert.rejects(readDrawingPreviewElements({cachedRead:async()=>'{"elements":null}'},{extension:"excalidraw"}));
});

test("bounded drawing reads count decoded scene characters against the preview budget", async () => {
  const json = JSON.stringify({ elements: [rect("area", 0, 0, 100, 100)] });
  const source = `\n## Drawing\n\x60\x60\x60compressed-json\n${LZString.compressToBase64(json)}\n\x60\x60\x60\n`;
  const vault = { cachedRead: async () => source };
  const file = { extension: "md" };

  assert.equal((await readDrawingPreviewElements(vault, file, json.length))[0].id, "area");
  await assert.rejects(readDrawingPreviewElements(vault, file, json.length - 1), /geometry exceeds the preview budget/);
});

test("clipped-area bounds follow translated and rotated ellipse, rectangle and diamond contours", () => {
  const square = rect("shape", 20, -40, 100, 100, { angle: Math.PI / 4 });
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} should equal ${expected}`);
  const sharp = getClippedArea(square);
  close(sharp.width, 100 * Math.SQRT2);
  const rounded = getClippedArea({ ...square, roundness: { type: constants.ROUNDNESS.ADAPTIVE_RADIUS } });
  close(rounded.width, 87.5 * Math.SQRT2);
  close(rounded.x + rounded.width / 2, 70);
  close(rounded.y + rounded.height / 2, 10);
  const ellipse = getClippedArea({ ...square, type: "ellipse", width: 240, height: 50 });
  close(ellipse.width, Math.hypot(240, 50) / Math.SQRT2);
  close(ellipse.height, ellipse.width);
  const circle = getClippedArea({ ...square, type: "ellipse" });
  close(circle.width, 100);
  const diamond = { ...square, type: "diamond", angle: 0, width: 160, height: 80 };
  close(getClippedArea(diamond).height, 80);
  const roundedDiamond = getClippedArea({ ...diamond, roundness: { type: constants.ROUNDNESS.PROPORTIONAL_RADIUS } });
  close(roundedDiamond.height, 80 - 41 / 8);
});

test("clipped-area authoring accepts a shape plus its own text and rejects independent or open elements", () => {
  const shape = rect("shape", 0, 0, 100, 60, { angle: 0 });
  const label = { type: "text", id: "label", containerId: shape.id };
  assert.equal(getSelectedClippedAreaShape([label, shape]), shape);
  assert.equal(getSelectedClippedAreaShape([shape, { ...label, containerId: "another" }]), undefined);
  assert.equal(getSelectedClippedAreaShape([shape, { ...shape, id: "second" }]), undefined);
  for (const invalid of [{ ...shape, type: "line" }, { ...shape, type: "image" }, { ...shape, width: 0 },
    { ...shape, isDeleted: true }, { ...shape, type: "ellipse", arc: { start: 0, sweep: 1 } }]) {
    assert.equal(getSelectedClippedAreaShape([invalid]), undefined);
    assert.equal(getClippedArea(invalid), undefined);
  }
});

test("a selected group uses its largest clipping shape while a directly selected member keeps its ID", () => {
  const first = rect("first", 0, 0, 45, 50, { angle: 0, groupIds: ["inside", "outer"] });
  const largest = rect("largest", 0, 0, 100, 60, { angle: 0, groupIds: ["outer"] });
  const annotation = { id: "annotation", type: "text", width: 200, height: 100, groupIds: ["outer"] };
  assert.equal(getSelectedClippedAreaShape([first, annotation, largest]), largest);
  assert.equal(getSelectedClippedAreaShape([first]), first);
  assert.equal(getSelectedClippedAreaShape([first, { ...largest, groupIds: ["unrelated"] }]), undefined);
});

test("closed lines define polygon contours with negative points, rotation and the renderer's rounding", () => {
  const polygon = rect("triangle", 150, 100, 100, 80, { type: "line", angle: 0,
    points: [[0, 0], [-100, 0], [-30, 80], [0, 0]] });
  const outline = getClippedArea(polygon);
  assert.deepEqual([outline.x, outline.y, outline.width, outline.height], [50, 100, 100, 80]);
  assert.equal(outline.clip.path, "M 50 -40 L -50 -40 L 20 40 L 50 -40 Z");
  const turned = getClippedArea({ ...polygon, angle: Math.PI / 2 });
  assert.ok(Math.abs(turned.width - 80) < 1e-8 && Math.abs(turned.height - 100) < 1e-8);
  const rounded = getClippedArea({ ...polygon, roundness: { type: constants.ROUNDNESS.PROPORTIONAL_RADIUS } });
  assert.match(rounded.clip.path, / C /);
  assert.ok(rounded.height > 80);
  assert.equal(getClippedArea({ ...polygon, points: polygon.points.slice(0, -1) }), undefined);
  assert.equal(getClippedArea({ ...polygon, points: [[0, 0], [25, 30], [50, 60], [0, 0]] }), undefined);
});
