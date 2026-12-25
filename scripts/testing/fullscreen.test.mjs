/** Real fullscreen manager against nested workspace DOM fixtures; native layout is checked separately. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

function fixture(depth=0,header=true) {
  const doc={};
  class Element {
    constructor(classes='',parent=null){this.classes=new Set(classes.split(' ').filter(Boolean));this.parentElement=parent;this.children=[];this.ownerDocument=doc;this.style={};parent?.children.push(this);}
    createDiv({cls, attr}) {
      const child = new Element(cls);
      child.attributes = {...attr};
      child.parentElement = this;
      this.children.push(child);
      this.onChildAdded?.(child);
      return child;
    }
    remove() {
      const siblings = this.parentElement?.children;
      if (!siblings) return;
      siblings.splice(siblings.indexOf(this), 1);
      this.parentElement = null;
    }
    hasClass(c){return this.classes.has(c);}
    addClass(c){this.classes.add(c);}
    removeClass(c){this.classes.delete(c);}
    matches(selector){
      const simple=(el,s)=>!!el&&[...s.matchAll(/:not\(\.([\w-]+)\)/g)].every(m=>!el.hasClass(m[1]))&&[...s.replace(/:not\([^)]*\)/g,'').matchAll(/\.([\w-]+)/g)].every(m=>el.hasClass(m[1]));
      return selector.split(',').some(s=>{
        const parts=s.trim().split(/\s+/);let node=this;
        if(!simple(node,parts.pop()))return false;
        while(parts.length){const part=parts.pop();if(part==='>'){node=node.parentElement;if(!simple(node,parts.pop()))return false;}else{node=node.parentElement;while(node&&!simple(node,part))node=node.parentElement;if(!node)return false;}}
        return true;
      });
    }
    querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
    querySelector(s){return this.querySelectorAll(s)[0]??null;}
    contains(element) { return this === element || this.children.some(child => child.contains(element)); }
  }
  doc.body=new Element();doc.querySelectorAll=s=>doc.body.querySelectorAll(s);
  const root=new Element('workspace-split mod-root',doc.body),siblings=[];
  let parent=root;
  for(let i=0;i<depth;i++){siblings.push(new Element('workspace-tabs',parent));parent=new Element('workspace-split',parent);}
  const tabs=new Element('workspace-tabs',parent);siblings.push(new Element('workspace-tabs',parent));
  new Element('workspace-tab-header-container',tabs);
  const container=new Element('workspace-tab-container',tabs),leaf=new Element('workspace-leaf',container);
  siblings.push(new Element('workspace-leaf',container));
  const view=new Element('workspace-leaf-content',leaf);if(header)new Element('view-header',view);
  const content=new Element('view-content',view);content.style.marginTop='7px';
  const unrelated=new Element('excalidraw-hidden',doc.body);
  const host={ownerDocument:doc,contentEl:content,excalidrawWrapperRef:{current:{}},toolsPanelRef:{current:{setFullscreen(){}}},plugin:{leafChangeTimeout:null,clearLeafChangeTimeout(){}}};
  const module={exports:{}};
  vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../../src/view/managers/ViewFullscreenManager.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,window:{clearTimeout(){}},require(name){
    if(name.includes('styleUtils'))return {setStyle:(el,styles)=>Object.assign(el.style,styles)};
    if(name.includes('typechecks'))return {isInstanceOfHTMLElement:el=>el instanceof Element};
    throw Error(name);
  }});
  return {manager:new module.exports.ViewFullscreenManager(host),host,root,siblings,unrelated,Element};
}

for(const depth of [0,1,2,3])test(`fullscreen preserves the complete ancestor path at split depth ${depth}`,()=>{
  const f=fixture(depth);f.manager.gotoFullscreen();
  for(let node=f.host.contentEl;node;node=node.parentElement)assert.equal(node.hasClass('excalidraw-hidden'),false,'target ancestor hidden');
  assert.ok(f.siblings.every(el=>el.hasClass('excalidraw-hidden')),'surrounding panes hidden');
  f.manager.exitFullscreen();assert.ok(f.siblings.every(el=>!el.hasClass('excalidraw-hidden')));
});
test('fullscreen restores only its own classes and leaves existing inline styles intact',()=>{
  const f=fixture(2);f.root.addClass('excalidraw-visible');
  f.manager.gotoFullscreen();f.manager.gotoFullscreen();f.manager.exitFullscreen();f.manager.exitFullscreen();
  assert.ok(f.unrelated.hasClass('excalidraw-hidden'));
  assert.ok(f.root.hasClass('excalidraw-visible'));
  assert.equal(f.host.contentEl.style.marginTop,'7px');
});
test('missing optional controls and another window are safe',()=>{
  const f=fixture(2,false),other=fixture(1);f.manager.gotoFullscreen();
  assert.equal(other.manager.isFullscreen(),false);other.manager.exitFullscreen();
  assert.equal(f.manager.isFullscreen(),true);f.manager.exitFullscreen();
});
test('activating another tab restores the workspace in that window', () => {
  const {manager, host, siblings} = fixture(2);
  const otherWindow = fixture();
  manager.gotoFullscreen();

  manager.constructor.onActiveViewChange(host.contentEl.parentElement);
  manager.constructor.onActiveViewChange(otherWindow.host.contentEl.parentElement);
  assert.ok(manager.isFullscreen(), 'activation in the same view or another window keeps fullscreen');
  assert.ok(siblings.every(el => el.hasClass('excalidraw-hidden')));

  manager.constructor.onActiveViewChange(siblings.at(-1));
  assert.ok(!manager.isFullscreen());
  assert.ok(siblings.every(el => !el.hasClass('excalidraw-hidden')));
});
test('another drawing takes over fullscreen without leaking classes; migration cleanup uses the entry document',()=>{
  const f=fixture(2),otherWindow=fixture();
  const secondContent=new f.Element('view-content',f.siblings[0]);
  const second=new f.manager.constructor({...f.host,contentEl:secondContent});
  f.manager.gotoFullscreen();second.gotoFullscreen();
  assert.equal(f.manager.isFullscreen(),false);assert.equal(second.isFullscreen(),true);
  assert.equal(secondContent.hasClass('excalidraw-hidden'),false);
  second.exitFullscreen();
  f.manager.gotoFullscreen();f.host.ownerDocument=otherWindow.host.ownerDocument;
  f.manager.exitFullscreen();assert.ok(f.siblings.every(el=>!el.hasClass('excalidraw-hidden')));
});

test('native fullscreen inserts one marked body child and removes only its own cover', () => {
  const {manager, host, Element} = fixture(2);
  const {body} = host.ownerDocument;
  body.addClass('has-native-chrome');
  const foreignCover = body.createDiv({cls: 'modal', attr: {'data-covers-native-chrome': 'true'}});
  const navbar = new Element('mobile-navbar', body);
  const inserted = [];
  body.onChildAdded = (child) => {
    assert.equal(child.attributes['data-covers-native-chrome'], 'true');
    assert.equal(child.attributes['aria-hidden'], 'true');
    inserted.push(child);
  };

  manager.gotoFullscreen();
  manager.gotoFullscreen();
  assert.equal(inserted.length, 1);
  const [cover] = inserted;
  assert.equal(cover.parentElement, body);
  assert.ok(cover.hasClass('excalidraw-native-chrome-cover'));
  assert.ok(navbar.hasClass('excalidraw-hidden'));

  manager.exitFullscreen();
  manager.exitFullscreen();
  assert.ok(!body.children.includes(cover));
  assert.ok(body.children.includes(foreignCover));
  assert.ok(!navbar.hasClass('excalidraw-hidden'));
});

test('legacy fullscreen hides the HTML navbar without inserting a native cover', () => {
  const {manager, host, Element} = fixture();
  const {body} = host.ownerDocument;
  const navbar = new Element('mobile-navbar', body);
  const childCount = body.children.length;

  manager.gotoFullscreen();
  assert.equal(body.children.length, childCount);
  assert.ok(navbar.hasClass('excalidraw-hidden'));
  manager.exitFullscreen();
  assert.ok(!navbar.hasClass('excalidraw-hidden'));
});

test('native fullscreen leaves no cover on failed entry, ownership transfer, or migration', () => {
  const {manager, host, root, Element} = fixture();
  const {body} = host.ownerDocument;
  body.addClass('has-native-chrome');
  const otherWindow = fixture();
  const covers = () => body.children.filter(child => child.hasClass('excalidraw-native-chrome-cover'));
  const wrapper = host.excalidrawWrapperRef.current;
  host.excalidrawWrapperRef.current = null;
  manager.gotoFullscreen();
  assert.ok(!manager.isFullscreen());
  assert.equal(covers().length, 0);

  host.excalidrawWrapperRef.current = wrapper;
  manager.gotoFullscreen();
  const [firstCover] = covers();
  assert.ok(firstCover);
  const second = new manager.constructor({...host, contentEl: new Element('view-content', root)});
  second.gotoFullscreen();
  assert.ok(!manager.isFullscreen());
  assert.equal(covers().length, 1);
  assert.ok(!covers().includes(firstCover));

  second.exitFullscreen();
  manager.gotoFullscreen();
  host.ownerDocument = otherWindow.host.ownerDocument;
  manager.exitFullscreen();
  assert.equal(covers().length, 0);
});
