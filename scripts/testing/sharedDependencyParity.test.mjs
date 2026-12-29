/** Public behavior at the three narrower production dependency boundaries. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { bundleEntry } from "./bundleEntry.mjs";
import { css } from "@codemirror/lang-css";
import { getIndentation, syntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import * as view from "@codemirror/view";
import { colorMasterShared } from "../colorMaster.mjs";
import { sourceHarness } from "./sourceHarness.mjs";

test("ColorMaster's shared graph matches the public entries across every EA plugin", async () => {
  const plugins = [
    "harmony",
    "mix",
    "accessibility",
    "name",
    "lch",
    "luv",
    "lab",
    "uvw",
    "xyz",
    "hwb",
    "hsv",
    "ryb",
    "cmyk",
  ];
  const entry = [
    'import CM, { ColorMaster, extendPlugins } from "@zsviczian/colormaster";',
    ...plugins.map(
      (p) =>
        "import " + p + ' from "@zsviczian/colormaster/plugins/' + p + '";',
    ),
    "extendPlugins([" + plugins.join(",") + "]); export { CM, ColorMaster };",
  ].join("\n");
  const original = await bundleEntry(entry);
  const shared = await bundleEntry(entry, [colorMasterShared()]);
  assert.equal(
    shared.modules.filter((id) => /[/\\]conversions[/\\]rgb\.ts$/.test(id))
      .length,
    1,
  );
  assert.deepEqual(
    Object.getOwnPropertyNames(shared.ColorMaster.prototype),
    Object.getOwnPropertyNames(original.ColorMaster.prototype),
  );
  for (const input of [
    "#8040208f",
    "rgb(0,0,0)",
    "white",
    "red",
    "invalid",
    "hsl(35,70%,42%)",
  ]) {
    const a = original.CM(input),
      b = shared.CM(input);
    assert.deepEqual(
      [b.format, b.rgba(), b.name(), b.isLight(), b.contrast("#fff")],
      [a.format, a.rgba(), a.name(), a.isLight(), a.contrast("#fff")],
    );
    for (const colorspace of ["rgb", "hsl", ...plugins.slice(4)]) {
      const stringify = "string" + colorspace.toUpperCase();
      assert.equal(b[stringify](), a[stringify]());
      assert.deepEqual(
        shared.CM(b[stringify]()).rgba(),
        original.CM(a[stringify]()).rgba(),
      );
      const options = { color: "blue", ratio: 0.21, colorspace };
      assert.deepEqual(b.mix(options).rgba(), a.mix(options).rgba());
    }
    assert.deepEqual(
      b.harmony().map((c) => c.rgba()),
      a.harmony().map((c) => c.rgba()),
    );
    assert.equal(
      b.lighterBy(6).alphaBy(-0.2).stringHEX(),
      a.lighterBy(6).alphaBy(-0.2).stringHEX(),
    );
  }
});

test("rounded line centerlines retain RoughGenerator operations without its unused shapes", async (t) => {
  const { curve, RoughGenerator } = await bundleEntry(
    'export { curve } from "roughjs/bin/renderer"; export { RoughGenerator } from "roughjs/bin/generator";',
  );
  let compared = 0;
  const harness = sourceHarness({
    "roughjs/bin/renderer": {
      curve(points, options) {
        const actual = curve(points, options);
        const expected = new RoughGenerator().curve(points, {
          seed: options.seed,
          roughness: 0,
          preserveVertices: true,
          disableMultiStroke: true,
          disableMultiStrokeFill: true,
        }).sets[0];
        assert.deepEqual(actual, expected);
        compared++;
        return actual;
      },
    },
  });
  t.after(() => harness.close());
  const { strokeCenterline } = await harness.importModule(
    "src/utils/strokeGeometry.ts",
  );
  const runtime = { getCommonBounds: () => [0, 0, 100, 100] };
  for (const seed of [0, 7, 0x7fffffff]) {
    for (const points of [
      [
        [0, 0],
        [100, 50],
      ],
      [
        [0, 0],
        [10, 20],
        [90, 50],
        [0, 0],
      ],
      [
        [0, 0],
        [0, 0],
        [5, 0],
        [7, 90],
        [70, 70],
      ],
    ]) {
      const result = strokeCenterline(
        {
          type: "line",
          x: 0,
          y: 0,
          angle: Math.PI,
          roundness: { type: 2 },
          seed,
          points,
        },
        runtime,
        0.5,
        1000,
      );
      assert.ok(result.length >= 2 && result.flat().every(Number.isFinite));
    }
  }
  assert.equal(compared, 9);
});

test("the sidepanel CSS editor keeps highlighting syntax and indentation without completion data", async (t) => {
  let state;
  const harness = sourceHarness({
    "@codemirror/view": {
      ...view,
      EditorView: new Proxy(view.EditorView, {
        construct(_, [options]) {
          state = options.state;
          return {};
        },
      }),
    },
  });
  t.after(() => harness.close());
  const { CSSCodeEditor } = await harness.importModule(
    "src/view/sidepanel/CSSCodeEditor.ts",
  );
  const doc = ".excalidraw-md-host {\n  color: #369;\n}";
  new CSSCodeEditor({}, doc, "CSS", () => {});
  const original = EditorState.create({ doc, extensions: [css()] });
  assert.equal(syntaxTree(state).toString(), syntaxTree(original).toString());
  assert.equal(
    getIndentation(state, doc.indexOf("color")),
    getIndentation(original, doc.indexOf("color")),
  );
  assert.ok(original.languageDataAt("autocomplete", 1).length);
  assert.deepEqual(state.languageDataAt("autocomplete", 1), []);
});
