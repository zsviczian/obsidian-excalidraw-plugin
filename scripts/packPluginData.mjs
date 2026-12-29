/**
 * Pack only reviewed data in the production plugin. Rollup supplies JS after
 * TypeScript/JSX compilation. Never execute a source module in the build.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { compressPayload } from "./compressPayload.mjs";

const english = resolve("src/lang/locale/en.ts");
const icons = resolve("src/constants/actionIcons.tsx");
const targets = new Map(
  [
    [english, []],
    [icons, ["excalidrawSword"]],
    ["src/constants/emptydrawing.ts", ["emptyDrawingElements"]],
    ["src/shared/Dialogs/Messages.ts", ["RELEASE_NOTES"]],
    [
      "src/shared/Dialogs/SuggesterInfo.ts",
      [
        "EXCALIDRAW_AUTOMATE_INFO",
        "EXCALIDRAW_SCRIPTENGINE_INFO",
        "FRONTMATTER_KEYS_INFO",
      ],
    ],
  ].map(([file, names]) => [resolve(file), names]),
);

function parse(id, code) {
  return ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true);
}

function entries(node) {
  if (!ts.isObjectLiteralExpression(node))
    throw Error("Expected an object literal");
  const fields = new Map();
  for (const field of node.properties) {
    if (
      !ts.isPropertyAssignment(field) ||
      !(ts.isIdentifier(field.name) || ts.isStringLiteral(field.name)) ||
      field.name.text === "__proto__" ||
      fields.has(field.name.text)
    ) {
      throw Error(
        "Unexpected or duplicate data field: " + field.getText().slice(0, 80),
      );
    }
    fields.set(field.name.text, field.initializer);
  }
  return fields;
}

function localeObject(tree) {
  const declaration = tree.statements.find(ts.isExportAssignment);
  if (!declaration) throw Error("Missing locale in " + tree.fileName);
  return declaration.expression;
}

/**
 * Use the same key order as Object.keys(en), never the order of a translation.
 * Leave a null slot for English fallback and retain keys unique to a locale.
 * The existing locale factory evaluates references to the device and labels.
 */
export function localeAssignment(file, production) {
  const object = localeObject(parse(file, readFileSync(file, "utf8")));
  if (!production) return "x=" + object.getText();
  const base = entries(
    localeObject(parse(english, readFileSync(english, "utf8"))),
  );
  const fields = entries(object);
  const values = Object.keys(Object.fromEntries(base)).map(
    (key) => fields.get(key)?.getText() ?? "null",
  );
  const extra = Array.from(fields)
    .filter(([key]) => !base.has(key))
    .map(([key, value]) => JSON.stringify(key) + ":" + value.getText());
  return "x=[[" + values.join(",") + "],{" + extra.join(",") + "}]";
}

function checkedText(text) {
  if (text.includes("\0")) throw Error("Reserved substitution marker in data");
  return text;
}

/** Fold only strings, including the long, concatenated descriptions. */
function textValue(node, expression) {
  if (ts.isStringLiteralLike(node)) return checkedText(node.text);
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    const left = textValue(node.left, expression);
    const right = textValue(node.right, expression);
    if (left !== undefined && right !== undefined) return left + right;
  }
  if (ts.isTemplateExpression(node) && expression) {
    return (
      checkedText(node.head.text) +
      node.templateSpans
        .map(
          (span) =>
            expression(span.expression.getText()) +
            checkedText(span.literal.text),
        )
        .join("")
    );
  }
}

/** Preserve every URL and every device/label expression as ordinary source. */
function packEnglish(object) {
  const data = Object.create(null);
  const dynamic = [];
  for (const [key, node] of entries(object)) {
    const text = textValue(node);
    if (text === undefined || /https?:\/\//i.test(text)) {
      data[key] = null; // Reserve its original position for the shared key list.
      dynamic.push(JSON.stringify(key) + ":" + node.getText());
    } else data[key] = text;
  }
  return (
    "Object.assign(" + jsonExpression(data) + ",{" + dynamic.join(",") + "})"
  );
}

function jsonExpression(data, expressions = []) {
  const encoded = JSON.stringify(compressPayload(JSON.stringify(data)));
  if (!expressions.length)
    return "JSON.parse(unpackBase64Deflate(" + encoded + "))";
  return "restorePluginData(" + encoded + ",[" + expressions.join(",") + "])";
}

/** Injected before module initialization. Substitutions happen after JSON parsing. */
export function restorePluginData(encoded, expressions) {
  return JSON.parse(unpackBase64Deflate(encoded), (_, value) =>
    typeof value === "string"
      ? value.replace(/\0(\d+)\0/g, (_, i) => expressions[i])
      : value,
  );
}

function packTable(root) {
  const expressions = [];
  function convert(node) {
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(convert);
    if (ts.isObjectLiteralExpression(node)) {
      return Object.fromEntries(
        Array.from(entries(node), ([key, value]) => [key, convert(value)]),
      );
    }
    if (node.kind === ts.SyntaxKind.NullKeyword) return null;
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (
      ts.isPrefixUnaryExpression(node) &&
      node.operator === ts.SyntaxKind.MinusToken &&
      ts.isNumericLiteral(node.operand)
    )
      return -Number(node.operand.text);
    const text = textValue(
      node,
      (source) => "\0" + (expressions.push(source) - 1) + "\0",
    );
    if (text === undefined || /https?:\/\//i.test(text)) {
      throw Error(
        "Review new data expression or URL: " + node.getText().slice(0, 80),
      );
    }
    return text;
  }
  return jsonExpression(convert(root), expressions);
}

/** Leave the SVG and its rank-dependent styling intact. Inflate paths on first use. */
function packSword(node) {
  const paths = [];
  const edits = [];
  function visit(child) {
    if (
      ts.isPropertyAssignment(child) &&
      child.name.text === "d" &&
      ts.isStringLiteral(child.initializer) &&
      /^[Mm]/.test(child.initializer.text)
    ) {
      edits.push([
        child.initializer.getStart(),
        child.initializer.end,
        "swordPaths[" + paths.length + "]",
      ]);
      paths.push(child.initializer.text);
    }
    ts.forEachChild(child, visit);
  }
  visit(node);
  if (!paths.length || !ts.isArrowFunction(node) || !ts.isBlock(node.body)) {
    throw Error("Review changed excalidrawSword JSX");
  }
  const position = node.body.getStart() + 1;
  edits.push([
    position,
    position,
    "swordPaths ??= " + jsonExpression(paths) + ";",
  ]);
  return edits;
}

/** Limit the transformation to the named declarations, before minification. */
export function packedPluginData() {
  return {
    name: "excalidraw-packed-plugin-data",
    transform(source, id) {
      const file = resolve(id);
      const names = targets.get(file);
      if (!names) return null;
      const tree = parse(file, source);
      const edits = [];
      if (file === english) {
        const object = localeObject(tree);
        edits.push([object.getStart(), object.end, packEnglish(object)]);
      }
      for (const name of names) {
        const node = tree.statements
          .filter(ts.isVariableStatement)
          .flatMap((statement) => [...statement.declarationList.declarations])
          .find(
            (declaration) => declaration.name.getText() === name,
          )?.initializer;
        if (!node) throw Error("Review missing declaration: " + name);
        if (file === icons) edits.push(...packSword(node));
        else edits.push([node.getStart(), node.end, packTable(node)]);
      }
      for (const [start, end, text] of edits.sort(([a], [b]) => b - a)) {
        source = source.slice(0, start) + text + source.slice(end);
      }
      return (file === icons ? "let swordPaths;\n" : "") + source;
    },
  };
}

/** Keep documentation links readable in main.js and restore exact template bytes. */
export function startupTemplate(source) {
  const urls = [];
  const data = checkedText(source).replace(
    /https?:\/\/\S+/g,
    (url) => "\0" + (urls.push(JSON.stringify(url)) - 1) + "\0",
  );
  return "()=>" + jsonExpression(data, urls);
}
