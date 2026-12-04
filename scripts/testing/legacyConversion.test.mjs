import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import LZString from "lz-string";
import ts from "typescript";

function converter(ids) {
  const path = "../../src/core/managers/FileManager.ts";
  const source = ts.createSourceFile(
    path, readFileSync(new URL(path, import.meta.url), "utf8"), ts.ScriptTarget.Latest, true,
  );
  const manager = source.statements.find(node => ts.isClassDeclaration(node) && node.name.text === "PluginFileManager");
  const method = manager.members.find(node => node.name?.getText(source) === "exportSceneToMD");
  const { outputText } = ts.transpileModule(`export class Manager {${method.getText(source)}}`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    JSON_parse: JSON.parse,
    nanoid: () => {
      assert.ok(ids.length, "generated an unexpected number of block IDs");
      return ids.shift();
    },
    getMarkdownDrawingSection: (json, compressed) => compressed
      ? `%%\n## Drawing\n\x60\x60\x60compressed-json\n${LZString.compressToBase64(json)}\n\x60\x60\x60\n%%`
      : `%%\n## Drawing\n\x60\x60\x60json\n${json}\n\x60\x60\x60\n%%`,
  });
  return new exports.Manager();
}

test("legacy export shortens long text IDs without changing literal text, links, or attachment data", async () => {
  const short = "caption-legacy";
  const long = short + "-extended";
  const url = "https://example.com/" + long;
  const source = {
    elements: [
      { id: short, type: "text", text: long, originalText: short, containerId: "box", frameId: "frame" },
      { id: long, type: "text", text: short, link: url, customData: { text: long }, groupIds: [long] },
      { id: "box", type: "rectangle", boundElements: [{ id: short, type: "text" }], boundElementIds: [short] },
      { id: "arrow", type: "arrow", startBinding: { elementId: long }, endBinding: { elementId: "box" } },
      { id: "frame", type: "frame" },
      { id: "taken-id", type: "image", fileId: long, frameId: "frame" },
    ],
    files: { [long]: { id: long, dataURL: "data:image/svg+xml," + long } },
  };
  for (const compress of [false, true]) {
    const manager = converter(["taken-id", "textone1", "textone1", "texttwo2"]);
    const output = await manager.exportSceneToMD(JSON.stringify(source), compress);
    const section = output.match(/\x60\x60\x60(compressed-json|json)\n([^]*?)\n\x60\x60\x60/);
    const json = JSON.parse(compress ? LZString.decompressFromBase64(section[2]) : section[2]);
    assert.equal(section[1], compress ? "compressed-json" : "json");
    assert.deepEqual(json.elements, [
      { ...source.elements[0], id: "textone1" },
      { ...source.elements[1], id: "texttwo2" },
      { ...source.elements[2], boundElements: [{ id: "textone1", type: "text" }], boundElementIds: ["textone1"] },
      { ...source.elements[3], startBinding: { elementId: "texttwo2" } },
      ...source.elements.slice(4),
    ]);
    assert.deepEqual(json.files, source.files);
    assert.ok(output.includes(short + " ^textone1\n"), "original text block references the remapped ID");
    assert.ok(output.includes(short + " ^texttwo2\n"), "fallback text block references the remapped ID");
  }
});
