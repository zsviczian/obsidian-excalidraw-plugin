/** Exercise the loader's scoped stylesheet generation with controlled CSSOM and local font reads. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function fixture() {
  const path = new URL("../../src/shared/EmbeddedFileLoader.ts", import.meta.url);
  const tree = ts.createSourceFile(path.pathname, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const names = ["mjxScopedStyleCache", "fetchFontAsDataURI", "scopeAndInlineMathJaxCSS"];
  const code = tree.statements.filter(node => ts.isVariableStatement(node) &&
    node.declarationList.declarations.some(d => names.includes(d.name.getText(tree))));
  assert.equal(code.length, names.length);
  const source = code.map(node => node.getText(tree)).join("\n");
  class CSSFontFaceRule {
    cssText = '@font-face { src: url("test.woff2") }';
  }
  class CSSStyleRule {
    constructor(id) {
      this.selectorText = ".glyph" + id + ", .alt" + id;
      this.style = { cssText: "color: red;" };
      this.cssText = this.selectorText + " { color: red; }";
    }
  }
  const reads = [];
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source + "\nexport { mjxScopedStyleCache, scopeAndInlineMathJaxCSS };", {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, {
    exports, CSSStyleRule, CSSFontFaceRule, btoa,
    deliberateFetch: (url) => new Promise(resolve => reads.push({url, resolve})),
  });
  const cssRules = [new CSSFontFaceRule()];
  const element = {sheet: {cssRules}};
  return {
    reads, cache: exports.mjxScopedStyleCache,
    add: id => cssRules.push(new CSSStyleRule(id)),
    render: (style = element) => exports.scopeAndInlineMathJaxCSS(style, ".host"),
  };
}

test("Markdown math preserves overlapping glyph snapshots and shares identical font reads", async () => {
  const f = fixture();
  assert.equal(await f.render(null), "");
  assert.equal(await f.render({sheet: {cssRules: []}}), "");
  f.add(1);
  const first = f.render();
  assert.equal(first, f.render());
  f.add(2);
  const second = f.render();
  assert.deepEqual(f.reads.map(r => r.url), ["test.woff2", "test.woff2"]);
  const ok = {ok: true, arrayBuffer: async () => Uint8Array.of(0, 1, 255).buffer};
  const base = '@font-face { src: url("data:font/woff2;base64,AAH/") }\n.host .glyph1, .host .alt1 { color: red; }\n';
  f.reads[1].resolve(ok);
  assert.equal(await second, base + ".host .glyph2, .host .alt2 { color: red; }\n");
  f.reads[0].resolve(ok);
  assert.equal(await first, base);
  assert.equal(f.render(), second);
  f.add(3);
  const failed = f.render();
  f.reads[2].resolve({ok: false});
  assert.match(await failed, /^@font-face \{ src: url\("test.woff2"\) \}/);
  const replacement = {sheet: {cssRules: [{cssText: "@media print {}"}]}};
  assert.equal(await f.render(replacement), "@media print {}\n");
});

test("Markdown math retains only the latest of 100 accumulated glyph revisions", async () => {
  const f = fixture();
  let expected = '@font-face { src: url("data:font/woff2;base64,AQID") }\n';
  for (let id = 1; id <= 100; id++) {
    f.add(id);
    const current = f.render();
    f.reads.at(-1).resolve({ok: true, arrayBuffer: async () => Uint8Array.of(1, 2, 3).buffer});
    expected += ".host .glyph" + id + ", .host .alt" + id + " { color: red; }\n";
    assert.equal(await current, expected);
    assert.equal(f.render(), current);
  }
  assert.equal(f.cache.size, 1);
});
