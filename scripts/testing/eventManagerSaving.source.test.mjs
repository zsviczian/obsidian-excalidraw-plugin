import assert from 'node:assert/strict';
import test, {after} from 'node:test';
import {sourceHarness} from './sourceHarness.mjs';
const graph=sourceHarness({
  obsidian:{TFile:class{},MarkdownView:class{},Menu:class{},FileView:class{}},
  '../../utils/fileUtils':{getLink:()=>''},
  '../../utils/obsidianUtils':{editorInsertText(){},getExcalidrawViews:()=>[],getParentOfClass:()=>null,isUnwantedLeaf:()=>false,setExcalidrawView(){}},
  'src/shared/ExcalidrawAutomate':{ExcalidrawAutomate:class{}},
  'src/constants/constants':{FRONTMATTER_KEYS:{},ICON_NAME:'',VIEW_TYPE_EXCALIDRAW:'excalidraw'},
  'src/view/ExcalidrawView':{default:class{}},
  'src/lang/helpers':{t:key=>key},
  'src/utils/excalidrawViewUtils':{getChangedTopLevelDependencyFileIDs:()=>[],setMobileNavbarPosition(){}},
  'src/utils/styleUtils':{setStyle(){}},
});
after(()=>graph.close());
const {EventManager}=await graph.importModule('src/core/managers/EventManager.ts');
test('click and file-menu saving ignore a retired editor before reading its persistence state',()=>{
  const plugin={app:{},activeExcalidrawView:{excalidrawAPI:null,isDirty(){throw Error('Retired persistence owner');},save(){throw Error('Retired save');}}};
  const manager=new EventManager(plugin);
  assert.doesNotThrow(()=>manager.onClickSaveActiveDrawing({target:{className:'markdown'}}));
  assert.doesNotThrow(()=>manager.onFileMenuSaveActiveDrawing());
});
test('click and file-menu saving retain the live dirty editor behavior',()=>{
  let saves=0;const view={excalidrawAPI:{},isDirty:()=>true,save(){saves++;}};
  const manager=new EventManager({app:{},activeExcalidrawView:view});
  manager.onClickSaveActiveDrawing({target:{className:'markdown'}});
  manager.onFileMenuSaveActiveDrawing();assert.equal(saves,2);
  manager.onClickSaveActiveDrawing({target:{className:'excalidraw__canvas'}});assert.equal(saves,2);
  view.isDirty=()=>false;manager.onFileMenuSaveActiveDrawing();assert.equal(saves,2);
});

function registrationFixture() {
  const ready = Promise.withResolvers(), subscribed = [], actions = [], clicks = new Set();
  const events = { on(name, callback) {
    subscribed.push({ name, callback });
    return callback;
  } };
  const containerEl = {
    addEventListener(name, callback) { assert.equal(name, "click"); clicks.add(callback); },
    removeEventListener(name, callback) { assert.equal(name, "click"); clicks.delete(callback); },
  };
  const manager = new EventManager({
    app: { workspace: { ...events, containerEl }, vault: events, metadataCache: events },
    awaitInit: () => ready.promise, registerEvent() {}, logStartupEvent() {},
    renameEventHandler: (...args) => actions.push(["rename", ...args]),
    modifyEventHandler: file => actions.push(["modify", file]),
    deleteEventHandler: file => actions.push(["delete", file]),
    updateFileCache: (...args) => actions.push(["metadata", ...args]),
    activeExcalidrawView: { excalidrawAPI: {}, isDirty: () => true, save: () => actions.push(["save"]) },
  });
  const emit = (event, ...args) => {
    for (const { name, callback } of subscribed) if (name === event) callback(...args);
  };
  return { manager, ready, subscribed, clicks, actions, emit };
}

test("event startup that resolves after destruction installs no late subscriptions or click listener", async () => {
  for (let i = 0; i < 25; i++) {
    const f = registrationFixture(), pending = f.manager.initialize();
    f.manager.destroy();
    f.manager.destroy();
    f.ready.resolve();
    await pending;
    assert.deepEqual([f.subscribed.length, f.clicks.size], [0, 0]);
  }
});

test("a replacement manager handles live file events and each save gesture once", async () => {
  const old = registrationFixture(), f = registrationFixture();
  const retired = old.manager.initialize();
  old.manager.destroy();
  const live = f.manager.initialize();
  f.ready.resolve();
  await live;
  old.ready.resolve();
  await retired;
  const file = { path: "new.md" }, frontmatter = { "excalidraw-plugin": "parsed" };
  f.emit("rename", file, "old.md");
  f.emit("modify", file);
  f.emit("changed", file, "", { frontmatter });
  f.emit("delete", file);
  for (const click of f.clicks) click({ target: { className: "markdown" } });
  f.emit("file-menu", {}, file);
  assert.deepEqual(f.actions, [
    ["rename", file, "old.md"], ["modify", file], ["metadata", file, frontmatter],
    ["delete", file], ["save"], ["save"],
  ]);
  assert.equal(f.subscribed.filter(s => s.name === "file-menu").length, 2);
  f.manager.destroy();
  f.manager.destroy();
  assert.equal(f.clicks.size, 0);
});
