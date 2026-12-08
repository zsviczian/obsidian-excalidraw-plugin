/** Exercise production chooser and creation boundaries without changing the public EA/CLI contracts. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import LZString from 'lz-string';
import { sourceHarness } from './sourceHarness.mjs';
const compile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function methods(file,names){const tree=ts.createSourceFile(file,readFileSync(new URL('../../'+file,import.meta.url),'utf8'),ts.ScriptTarget.Latest,true),result=[];const visit=node=>{if(ts.isMethodDeclaration(node)&&names.includes(node.name.getText(tree)))result.push(node.getText(tree));ts.forEachChild(node,visit);};visit(tree);return result.join('\n');}
function chooser(){let opened;class Modal {constructor(){opened=this;}setPlaceholder(){}open(){}onClose(){}selectSuggestion(value){this.onClose();this.onChooseItem(value.item);}}
  const module={exports:{}};vm.runInNewContext(compile(readFileSync(new URL('../../src/shared/Dialogs/TemplatePrompt.ts',import.meta.url),'utf8')),{module,exports:module.exports,require:name=>name==='obsidian'?{FuzzySuggestModal:Modal}:{t:key=>key}});return {...module.exports,get opened(){return opened;}};}
test('zero/single templates keep automatic behavior; a chooser has blank first and unique path labels',async()=>{
  const c=chooser(),files=[{path:'Templates/Alpha/Same.md'},{path:'Templates/Beta/Same.md'}];
  assert.equal((await c.selectDrawingTemplate(null,{})).kind,'blank');
  assert.equal((await c.selectDrawingTemplate([files[0]],{})).file,files[0]);
  const pending=c.selectDrawingTemplate(files,{},'Templates'),items=c.opened.getItems();
  assert.equal(items[0].kind,'blank');assert.notEqual(c.opened.getItemText(items[1]),c.opened.getItemText(items[2]));
  assert.equal(c.opened.getItemText(items[1]),'Alpha/Same.md');
  c.opened.selectSuggestion({item:items[2]},{});assert.equal((await pending).file,files[1]);
});
test('explicit blank and close/dismissal produce different results without rejection',async()=>{
  const c=chooser();let pending=c.selectDrawingTemplate([{},{}],{});c.opened.selectSuggestion({item:c.opened.getItems()[0]},{});assert.equal((await pending).kind,'blank');
  pending=c.selectDrawingTemplate([{},{}],{});c.opened.onClose();assert.equal((await pending).kind,'cancel');
});
test('creation resolves drawing contents before making its destination directory',async()=>{
  const calls=[],module={exports:{}};
  class File {}
  vm.runInNewContext(compile(`export class Manager {${methods('src/core/managers/FileManager.ts',['createDrawing'])}}`),{module,exports:module.exports,TFile:File,normalizePath:s=>s,checkAndCreateFolder:async()=>{calls.push('folder');},getNewUniqueFilepath:()=> 'new/file.md',errorlog(){}});
  const m=new module.exports.Manager();m.settings={folder:'new'};m.app={vault:{create:async()=>new File()}};m.isExcalidrawFile=()=>true;
  m.plugin={getBlankDrawing:async()=>{assert.equal(calls.length,0,'folder created before chooser');calls.push('content');return 'drawing';}};
  await m.createDrawing('file.md');assert.equal(calls.join(','),'content,folder');
});
test('interactive cancellation never creates a file or opens a leaf; explicit initialization bypasses the chooser',async()=>{
  const module={exports:{}};vm.runInNewContext(compile(`export class Plugin {${methods('src/core/main.ts',['createAndOpenDrawing'])}}`),{module,exports:module.exports});
  const p=new module.exports.Plugin();let created=0,opened=0,prepared=0;
  p.fileManager={prepareDrawing:async()=>{prepared++;return {kind:'cancel'};},openDrawing:()=>opened++};p.createDrawing=async()=>{created++;return {path:'drawing.md'};};
  assert.equal(await p.createAndOpenDrawing('file.md','new-tab'), '');assert.equal(created,0);assert.equal(opened,0);
  assert.equal(await p.createAndOpenDrawing('file.md','new-tab',undefined,'explicit-data'),'drawing.md');assert.equal(prepared,1);assert.equal(created,1);assert.equal(opened,1);
});
test('public blank data keeps template/theme/compatibility/compression behavior and its string contract',async()=>{
  let selection={kind:'cancel'};const module={exports:{}};
  vm.runInNewContext(compile(`export class Manager {${methods('src/core/managers/FileManager.ts',['prepareDrawing','getBlankDrawing','getDrawingContent','selectTemplate'])}}`),{
    module,exports:module.exports,selectDrawingTemplate:async()=>selection,getListOfTemplateFiles:()=>[],normalizePath:s=>s,
    isObsidianThemeDark:()=>true,changeThemeOfExcalidrawMD:data=>'dark:'+data,
    BLANK_DRAWING:'light-json',DARK_BLANK_DRAWING:'dark-json',FRONTMATTER:'frontmatter',getMarkdownDrawingSection:(data,compress)=>`section:${data}:${compress}`,
  });
  const m=new module.exports.Manager();m.plugin={};m.app={vault:{read:async()=> 'template-data'}};
  for(const compatibilityMode of [false,true])for(const matchTheme of [false,true])for(const compress of [false,true]){
    m.settings={compatibilityMode,matchTheme,compress};selection={kind:'cancel'};
    assert.equal((await m.prepareDrawing()).kind,'cancel');
    const blank=await m.getBlankDrawing();assert.equal(typeof blank,'string');assert.ok(blank.includes(matchTheme?'dark-json':'light-json'));
    if(!compatibilityMode)assert.ok(blank.endsWith(':'+compress));
    selection={kind:'template',file:{extension:compatibilityMode?'excalidraw':'md'}};
    assert.equal((await m.prepareDrawing()).data,matchTheme?'dark:template-data':'template-data');
    selection={kind:'blank'};assert.equal((await m.prepareDrawing()).data,blank);
  }
});

test('both interactive entry points run the framework picker after regular template selection', async () => {
  const module = { exports: {} };
  const template = { extension: 'md' };
  const item = { id: 'framework' };
  let selection = { kind: 'template', file: template };
  let choice = { kind: 'framework', item };
  const calls = [];
  class ThinkingFrameworksPicker {
    constructor() { this.result = Promise.resolve(choice); }
    open() { calls.push('framework'); }
  }
  vm.runInNewContext(compile(`export class Manager {${methods('src/core/managers/FileManager.ts', [
    'prepareInteractiveDrawing', 'finishInteractiveDrawing',
  ])}}`), { module, exports: module.exports, ThinkingFrameworksPicker });
  const manager = new module.exports.Manager();
  manager.plugin = { visualResources: {} };
  manager.frameworkPickers = new Set();
  manager.settings = { frameworksOnBlank: true, frameworksSnoozedUntil: Date.now() + 100_000 };
  manager.selectTemplate = async () => { calls.push('template'); return selection; };
  manager.getDrawingContent = async (...args) => { calls.push(args); return 'prepared'; };
  for (const force of [false, true]) {
    calls.length = 0;
    assert.equal((await manager.prepareInteractiveDrawing(force)).data, 'prepared');
    assert.deepEqual(calls, ['template', [template, undefined]], 'hidden frameworks leave template-only creation intact');
  }

  manager.plugin.frameworksEnabled = true;
  for (const force of [false, true]) {
    calls.length = 0;
    assert.equal((await manager.prepareInteractiveDrawing(force)).data, 'prepared');
    assert.deepEqual(calls, ['template', 'framework', [template, item]]);
  }

  manager.settings.frameworksOnBlank = false;
  calls.length = 0;
  await manager.prepareInteractiveDrawing();
  assert.deepEqual(calls, ['template', [template, undefined]]);
  choice = { kind: 'blank' };
  calls.length = 0;
  await manager.prepareInteractiveDrawing(true);
  assert.deepEqual(calls, ['template', 'framework', [template, undefined]]);
  choice = { kind: 'cancel' };
  calls.length = 0;
  assert.equal((await manager.prepareInteractiveDrawing(true)).kind, 'cancel');
  assert.deepEqual(calls, ['template', 'framework']);
  selection = { kind: 'cancel' };
  calls.length = 0;
  assert.equal((await manager.prepareInteractiveDrawing(true)).kind, 'cancel');
  assert.deepEqual(calls, ['template']);
});

test('rewriting a template scene retains its Markdown, text anchors, links, and compression', async () => {
  const graph = sourceHarness({
    '../constants/constants': { MD_MARKDOWN_IMAGES: 'Markdown Images' },
    '../utils/obsidianUtils': { isObsidianThemeDark: () => false },
    '../utils/sceneDataUtils': {
      compress: LZString.compressToBase64, decompress: LZString.decompressFromBase64,
      compressAsync: async value => LZString.compressToBase64(value), updateFrontmatterInString() {},
    },
  });
  try {
    const { getJSON, replaceMarkdownDrawingScene, getMarkdownDrawingSection } =
      await graph.importModule('src/shared/excalidrawMarkdownParsing.ts');
    const original = JSON.stringify({ elements: [{ id: 'template' }] });
    const combined = JSON.stringify({ elements: [{ id: 'template' }, { id: 'newentry' }] });
    const textIndex = 'Template label ^template\n\n';
    const notes = '---\nexcalidraw-plugin: parsed\nproject: retained\n---\n\n# Notes\nKeep this.\n\n# Excalidraw Data\n\n';
    const links = '## Element Links\ntemplate: [[Note]]\n\n## Embedded Files\nimage-id: [[Asset.png]]\n\n%%';
    for (const compressed of [false, true]) {
      for (const hasTextHeading of [true, false]) {
        const source = notes + (hasTextHeading ? '## Text Elements\n\n' + textIndex : '') + links + '\n' +
          getMarkdownDrawingSection(original, compressed) + '\n\nTrailing markdown.\n';
        const result = replaceMarkdownDrawingScene(source, getJSON(source), combined, 'Framework label ^newentry\n\n');
        assert.ok(result.startsWith(notes));
        assert.ok(result.includes(links));
        assert.ok(result.includes('## Text Elements\n') && result.includes('Framework label ^newentry\n'));
        if (hasTextHeading) assert.ok(result.includes(textIndex));
        assert.ok(result.endsWith('\n%%\n\nTrailing markdown.\n'));
        assert.equal(result.includes('compressed-json'), compressed);
        assert.equal(getJSON(result).scene, combined);
      }
    }
  } finally { graph.close(); }
});
