import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const vmContext = fields => vm.createContext({window:{},URL,...fields});
const source=readFileSync(new URL('../components/header.js',import.meta.url),'utf8');
test('catalog is shared, public and unique',()=>{
 const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}}});
 vm.runInContext(source,context);
 const catalog=vm.runInContext('toolCatalog',context);
 assert.equal(catalog.length,3);
 assert.deepEqual(Array.from(catalog,t=>t.href),['https://www.lampasrunners.pt/','https://calendar.lampasrunners.pt/','https://registrations.lampasrunners.pt/']);
 assert.ok(catalog.every(t=>new URL(t.href).pathname==='/'));
 assert.match(source,/<lr-tools-menu><\/lr-tools-menu>[^\n]*<lr-notifications[^\n]*<slot name="actions">/);
});
test('menu opens explicitly and cleans up listeners on close',()=>{
 const context=vmContext({HTMLElement:class{},customElements:{get:()=>false,define:()=>{}},document:new EventTarget(),window:new EventTarget()});
 vm.runInContext(source,context);
 const proto=vm.runInContext('LampasToolsMenu.prototype',context);
 let visible=false,expanded,focused=false;
 const menu=Object.assign(Object.create(proto),{panel:{showPopover(){visible=true},hidePopover(){visible=false},matches(){return visible}},trigger:{setAttribute(k,v){expanded=v},focus(){focused=true}},position(){},outside(){},escape(){}});
 menu.open();assert.equal(visible,true);assert.equal(expanded,'true');
 menu.close(true);assert.equal(visible,false);assert.equal(expanded,'false');assert.equal(focused,true);
});
