import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function parseSource(path) {
  const text = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
}

const render = "disable-framerendering";
const clip = "disable-frameclipping";
const viewSource = parseSource("src/view/ExcalidrawView.ts");
const frameMethods = viewSource.statements
  .find(
    (node) =>
      ts.isClassDeclaration(node) && node.name?.text === "ExcalidrawView",
  )
  .members.filter((node) =>
    [
      "toggleFrameRendering",
      "toggleFrameClipping",
      "toggleFrameOption",
      "updateScene",
    ].includes(node.name?.text),
  );
const commandSource = parseSource("src/core/managers/CommandManager.ts");
const registrations = new Map();
function findFrameCommands(node) {
  if (
    ts.isCallExpression(node) &&
    node.expression.getText(commandSource) === "this.addCommand"
  ) {
    const [options] = node.arguments;
    const id =
      ts.isObjectLiteralExpression(options) &&
      options.properties.find(
        (property) =>
          ts.isPropertyAssignment(property) && property.name.getText() === "id",
      )?.initializer.text;
    if (id === render || id === clip)
      registrations.set(id, options.getText(commandSource));
  }
  ts.forEachChild(node, findFrameCommands);
}
findFrameCommands(commandSource);
assert.equal(registrations.size, 2);

function translations(language) {
  const source = parseSource(`src/lang/locale/${language}.ts`);
  return new Map(
    source.statements
      .find(ts.isExportAssignment)
      .expression.properties.filter(
        (property) =>
          ts.isPropertyAssignment(property) &&
          ts.isStringLiteral(property.initializer),
      )
      .map((property) => [
        property.name.getText(source),
        property.initializer.text,
      ]),
  );
}

const compiled = ts.transpileModule(
  `
  class ExcalidrawView { ${frameMethods.map((method) => method.getText(viewSource)).join("\n")} }
  ({ ExcalidrawView, register() { return [${[...registrations.values()].join(",\n")}]; } });
`,
  { compilerOptions: { target: ts.ScriptTarget.ES2022 } },
).outputText;

function fixture(language, { enabled = true, clip = false } = {}) {
  const messages = [];
  const text = translations(language);
  const { ExcalidrawView, register } = runInNewContext(compiled, {
    t: (key) => {
      assert.ok(text.has(key), `${language}: missing ${key}`);
      return text.get(key);
    },
    Notice: class {
      constructor(message) {
        messages.push(message);
      }
    },
    CaptureUpdateAction: { NEVER: "never" },
  });
  function createView(frameRendering) {
    const state = {
      frameRendering: {
        ...frameRendering,
        name: true,
        outline: false,
        markerEnabled: false,
      },
    };
    const view = new ExcalidrawView();
    view.excalidrawAPI = {
      getAppState: () => state,
      updateScene(update) {
        assert.equal(update.captureUpdate, "never");
        assert.equal(update.forceFlushSync, true);
        Object.assign(state, update.appState);
      },
    };
    return { view, state };
  }
  const first = createView({ enabled, clip });
  const second = createView({ enabled: !enabled, clip: !clip });
  let active = first.view;
  const workspace = {
    getActiveViewOfType: (type) => (active instanceof type ? active : null),
  };
  const commands = register.call({ app: { workspace } });
  return {
    first,
    second,
    messages,
    activate: (view) => {
      active = view;
    },
    invoke: (id, checking = false) =>
      commands.find((command) => command.id === id).checkCallback(checking),
  };
}

test("frame rendering command announces the applied state in both directions", () => {
  const { first, invoke, messages } = fixture("zh-cn");
  const original = { ...first.state.frameRendering };
  assert.equal(invoke(render, true), true);
  assert.deepEqual(first.state.frameRendering, original);
  assert.deepEqual(messages, []);
  assert.equal(invoke(render), true);
  assert.deepEqual(
    { ...first.state.frameRendering },
    { ...original, enabled: false },
  );
  assert.equal(invoke(render), true);
  assert.deepEqual({ ...first.state.frameRendering }, original);
  assert.deepEqual(messages, ["画框渲染：已禁用", "画框渲染：已启用"]);
});

test("frame clipping command announces localized changes on the active view", () => {
  const { first, second, activate, invoke, messages } = fixture("zh-cn");
  const firstOriginal = { ...first.state.frameRendering };
  const secondOriginal = { ...second.state.frameRendering };
  assert.equal(invoke(clip), true);
  assert.deepEqual(
    { ...first.state.frameRendering },
    { ...firstOriginal, clip: true },
  );
  assert.deepEqual(second.state.frameRendering, secondOriginal);
  activate(second.view);
  assert.equal(invoke(clip), true);
  assert.deepEqual(
    { ...second.state.frameRendering },
    { ...secondOriginal, clip: false },
  );
  assert.deepEqual(
    { ...first.state.frameRendering },
    { ...firstOriginal, clip: true },
  );
  assert.deepEqual(messages, ["画框裁切：已启用", "画框裁切：已禁用"]);
});

test("frame commands do not announce an unapplied change", () => {
  const { first, invoke, messages } = fixture("en");
  const original = { ...first.state.frameRendering };
  first.view.excalidrawAPI.updateScene = () => {};
  assert.equal(invoke(render), true);
  assert.equal(invoke(clip), true);
  assert.deepEqual(first.state.frameRendering, original);
  assert.deepEqual(messages, []);
});

test("frame clipping notices are present in every shipped language", () => {
  for (const language of ["en", "es", "ru", "zh-cn", "zh-tw"]) {
    const { invoke, messages } = fixture(language);
    assert.equal(invoke(clip), true);
    assert.equal(invoke(clip), true);
    assert.ok(
      messages.every((message) => message?.trim()),
      language,
    );
    assert.notEqual(messages[0], messages[1], language);
    if (language !== "en")
      assert.ok(
        messages.every((message) => !message.startsWith("Frame Clipping:")),
        language,
      );
  }
});
