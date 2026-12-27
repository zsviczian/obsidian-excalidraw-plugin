import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

// Isolate the production React effect so adoption can occur between mount and cleanup.
const path = "../../src/view/components/CustomEmbeddable.tsx";
const source = ts.createSourceFile(path, readFileSync(new URL(path, import.meta.url), "utf8"), ts.ScriptTarget.Latest, true);
const effects = [];
function visit(node) {
  if (ts.isCallExpression(node) && node.expression.getText(source) === "React.useEffect" &&
      node.arguments[0].getText(source).includes("handleKeyPress")) effects.push(node.arguments[0]);
  ts.forEachChild(node, visit);
}
visit(source);
assert.equal(effects.length, 1);
const { outputText } = ts.transpileModule("const effect = " + effects[0].getText(source), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
});
const mount = new Function("view", "element", "selectedElementId", "isActiveRef", "isEditingRef",
  "activeEmbeddable", "startEditing", outputText + "\nreturn effect();");

function documentFixture() {
  const handlers = new Set();
  return {
    addEventListener(type, handler, capture) {
      assert.equal(type, "keydown");
      assert.equal(capture, true);
      handlers.add(handler);
    },
    removeEventListener(type, handler, capture) {
      if (type === "keydown" && capture === true) handlers.delete(handler);
    },
    key(key) {
      let stopped = 0, prevented = 0;
      for (const handle of handlers) handle({ key, preventDefault() { prevented++; }, stopPropagation() { stopped++; } });
      return [prevented, stopped];
    },
    get size() { return handlers.size; },
  };
}

test("embeddable keys retain selection, edit and Escape behavior through rerenders", () => {
  const ownerDocument = documentFixture(), changes = [];
  const view = { ownerDocument, updateScene: change => changes.push(change) };
  const element = { id: "note" }, active = { current: false }, editing = { current: false };
  let edits = 0;
  const render = (selected, current) => mount(view, element, selected, active, editing, current, () => edits++);
  let cleanup = render("other", null);
  ownerDocument.key("Enter");
  assert.deepEqual(ownerDocument.key("Escape"), [0, 0]);
  assert.equal(edits, 0);
  cleanup();
  cleanup = render("note", null);
  ownerDocument.key("Enter");
  editing.current = true;
  ownerDocument.key("Enter");
  assert.equal(edits, 1);
  cleanup();
  active.current = true;
  editing.current = false;
  cleanup = render(null, { element });
  ownerDocument.key("Enter");
  assert.equal(edits, 2);
  assert.deepEqual(ownerDocument.key("Escape"), [1, 1]);
  assert.deepEqual(changes, [{ appState: { activeEmbeddable: null } }]);
  cleanup();
  assert.equal(ownerDocument.size, 0);
});

test("adoption before cleanup detaches embeddable keys from the old document only", () => {
  const main = documentFixture(), popout = documentFixture();
  let current = main, edits = 0, changes = 0;
  const view = { get ownerDocument() { return current; }, updateScene: () => changes++ };
  const render = () => mount(view, { id: "note" }, "note", { current: true }, { current: false }, null, () => edits++);
  let cleanup = render();
  for (let i = 0; i < 25; i++) {
    for (const destination of [popout, main]) {
      const retired = current;
      current = destination;
      cleanup();
      cleanup = render();
      const before = [edits, changes];
      retired.key("Enter");
      retired.key("Escape");
      assert.deepEqual([edits, changes], before);
      assert.equal(retired.size, 0);
      current.key("Enter");
      current.key("Escape");
      assert.deepEqual([edits, changes], before.map(count => count + 1));
    }
  }
  cleanup();
  assert.equal(main.size + popout.size, 0);
});
