/** Compare the production transform and injected loaders against the maintained modules. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInContext, createContext } from "node:vm";
import { parseAst } from "rollup/parseAst";
import ts from "typescript";
import { packedPluginData } from "../packPluginData.mjs";

const read = (file) => readFileSync(file, "utf8");
const bundle = read("dist/main.js");
const context = createContext({
  atob,
  TextDecoder,
  Uint8Array,
  document: {},
  console,
});
const evaluate = (code) => runInContext(code, context);
const declarations = parseAst(bundle).body.filter(
  (node) => node.type === "VariableDeclaration",
);
const declaration = (name) =>
  declarations.find((node) =>
    node.declarations.some((item) => item.id.name === name),
  );
evaluate("window = globalThis;");
evaluate(
  bundle.slice(
    declaration("INITIAL_TIMESTAMP").start,
    declaration("deliberateCreateElement").end,
  ),
);
const compiled = new Map();

test("the data packer rejects duplicate keys, ambiguous placeholders and unsupported expressions", () => {
  const { transform } = packedPluginData();
  const file = "src/shared/Dialogs/Messages.ts";
  for (const expression of ['{a:"a",a:"b"}', '{a:"\\0"}', "{a:compute()}"]) {
    assert.throws(() =>
      transform("export const RELEASE_NOTES = " + expression, file),
    );
  }
  assert.equal(
    transform("export const RELEASE_NOTES = {}", "src/other.ts"),
    null,
  );
});

function compile(file, packed) {
  const key = file + packed;
  if (!compiled.has(key)) {
    const transpile = (source, module) =>
      ts.transpileModule(source, {
        fileName: file,
        compilerOptions: {
          module,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.React,
          esModuleInterop: true,
        },
      }).outputText;
    let js = transpile(read(file), ts.ModuleKind.ESNext);
    if (packed) {
      js = packedPluginData().transform(js, file);
      const streams = js.match(/H4sI[A-Za-z0-9+/=]+/g);
      assert.ok(streams?.length, file);
      for (const stream of streams)
        assert.ok(
          bundle.includes(stream),
          "Missing production data in " + file,
        );
    }
    const cjs = transpile(js, ts.ModuleKind.CommonJS);
    compiled.set(
      key,
      evaluate("(function(exports,require){" + cjs + "\nreturn exports})"),
    );
  }
  return compiled.get(key);
}

function modules(device = {}) {
  const deps = {
    react: evaluate("React"),
    obsidian: { getIcon: () => null },
    "./blockReferenceIcon": {},
    "src/utils/typechecks": {},
    "./constants": { EXCALIDRAW_PLUGIN: { settings: {} } },
    "src/constants/constants": {
      LOCALE: "en",
      DEVICE: device,
      CJK_FONTS: "Fonts/中文",
      FRONTMATTER_KEYS: Object.fromEntries(
        ["link-brackets", "link-prefix", "url-prefix"].map((name) => [
          name,
          { name },
        ]),
      ),
    },
    "src/utils/ErrorHandler": { errorHandler: { safeEval: evaluate } },
  };
  function load(file, packed = false) {
    return compile(file, packed)({}, (name) => {
      assert.ok(Object.hasOwn(deps, name), "Unexpected import: " + name);
      return deps[name];
    });
  }
  for (const name of [
    "src/constants/constSettingsTags",
    "src/constants/safeUrls",
    "src/utils/modifierKeyLabels",
  ]) {
    deps[name] = load(name + ".ts");
  }
  return { deps, load };
}

test("gzip bootstrap preserves the UTF-8 startup template, visible links and private runtimes", () => {
  for (const name of ["REACT_PACKAGES", "unpackExcalidraw"]) {
    const { start, end } = declaration(name);
    assert.ok(bundle.slice(start, end).includes('unpackBase64Deflate("H4sI'));
  }
  for (const encoded of Object.values(evaluate("PLUGIN_LANGUAGES")))
    assert.ok(encoded.startsWith("H4sI"));
  const template = read("src/constants/assets/startupScript.md");
  assert.equal(
    modules().load("src/constants/startupScript.ts").startupScript(),
    template,
  );
  for (const url of [
    ...template.match(/https?:\/\/\S+/g),
    "https://api.openai.com/v1",
    "https://noembed.com/embed?url=",
  ]) {
    assert.ok(bundle.includes(url), url);
  }
});

test("packed help, release notes, empty scene and every sword rank match their source", () => {
  const { load, deps } = modules();
  for (const file of [
    "src/shared/Dialogs/Messages.ts",
    "src/shared/Dialogs/SuggesterInfo.ts",
    "src/constants/emptydrawing.ts",
  ]) {
    const actual = load(file, true),
      expected = load(file);
    assert.equal(JSON.stringify(actual), JSON.stringify(expected), file);
    if (actual.getEmptyDrawingElementsRuntime) {
      for (const enabled of [true, false]) {
        deps["./constants"].EXCALIDRAW_PLUGIN.settings.embedPlaceholderImage =
          enabled;
        assert.deepEqual(
          actual.getEmptyDrawingElementsRuntime(),
          expected.getEmptyDrawingElementsRuntime(),
        );
      }
    }
  }
  const file = "src/constants/actionIcons.tsx";
  const packed = load(file, true),
    original = load(file);
  for (const rank of Object.keys(original.SwordColors)) {
    assert.deepEqual(
      packed.excalidrawSword(rank),
      original.excalidrawSword(rank),
    );
  }
});

test("shipped translations match every source label and English fallback across devices", () => {
  for (const device of [
    { isWindows: true, isDesktop: true },
    { isIOS: true },
    { isMacOS: true, isDesktop: true },
    {},
  ]) {
    const { deps, load } = modules(device);
    const english = load("src/lang/locale/en.ts").default;
    deps["./locale/en"] = load("src/lang/locale/en.ts", true);
    assert.deepEqual(
      Object.keys(deps["./locale/en"].default),
      Object.keys(english),
    );
    for (const lang of ["en", "es", "ru", "zh-cn", "zh", "zh-tw", "unknown"]) {
      deps["src/constants/constants"].LOCALE = lang;
      const expected =
        lang === "unknown"
          ? {}
          : load("src/lang/locale/" + (lang === "zh" ? "zh-cn" : lang) + ".ts")
              .default;
      const { t } = load("src/lang/helpers.ts");
      for (const key of new Set([
        ...Object.keys(english),
        ...Object.keys(expected),
      ])) {
        assert.equal(t(key), expected[key] || english[key], lang + " " + key);
      }
    }
  }
});
