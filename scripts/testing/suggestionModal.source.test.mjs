import assert from "node:assert/strict";
import test from "node:test";
import { sourceHarness } from "./sourceHarness.mjs";

test("typing reuses one popup and keyboard scope, and moving hosts or closing releases both", async t => {
  const active = new Set();
  const scopes = [];
  const graph = sourceHarness({
    obsidian: {FuzzySuggestModal: class {}, Scope: class {}},
    "./Suggester": {Suggester: class {}},
    "src/lang/helpers": {t: key => key},
    "@popperjs/core": {
      createPopper(anchor, popup, options) {
        const instance = {
          options, updates: 0,
          destroy() { active.delete(instance); },
          update() { instance.updates++; },
        };
        active.add(instance);
        return instance;
      },
    },
  });
  t.after(() => graph.close());
  const {SuggestionModal} = await graph.importModule("src/shared/Suggesters/SuggestionModal.ts");
  function host(modal) {
    return {
      appendChild(el) { el.parentElement = this; el.isConnected = true; },
      matches: () => modal,
    };
  }
  const body = host(false);
  const modal = host(true);
  const input = {value: "", ownerDocument: {body}, closest: () => null, removeEventListener() {}};
  const picker = Object.assign(Object.create(SuggestionModal.prototype), {
    app: {keymap: {
      pushScope(scope) { scopes.push(scope); },
      popScope(scope) { const i = scopes.lastIndexOf(scope); if (i !== -1) scopes.splice(i, 1); },
    }},
    inputEl: input, scope: {}, limit: 20,
    suggestEl: {detach() { this.parentElement = null; this.isConnected = false; }},
    suggester: {setSuggestions() {}},
    getSuggestions: term => [term],
  });
  for (const value of ["a", "ab", "abc"]) {
    input.value = value;
    picker.onInputChanged();
  }
  const [first] = active;
  assert.equal(first.options.strategy, "fixed");
  const typing = [active.size, scopes.length, first.updates];
  input.closest = selector => selector === ".modal-container" ? modal : null;
  picker.onInputChanged();
  assert.equal(picker.suggestEl.parentElement, modal);
  const moved = [active.size, scopes.length, active.has(first), [...active].at(-1).options.strategy];
  picker.suggestEl.detach();
  picker.close();
  picker.close();
  assert.deepEqual({typing, moved, closed: [active.size, scopes.length]}, {
    typing: [1, 1, 2], moved: [1, 1, false, "absolute"], closed: [0, 0],
  });
});
