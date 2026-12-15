import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Execute the actual event-handler block used by the profile component.
const source = readFileSync(new URL("../components/profile.js", import.meta.url), "utf8");
const start = source.indexOf("    const show=value=>{panel.hidden=!value;");
const end = source.indexOf("    const links=[];", start);
assert.ok(start >= 0 && end > start, "Functions event handlers must exist");

function setup() {
  const panel = {hidden:true};
  const group = new EventTarget();
  const toggle = new EventTarget();
  let expanded = "false";
  let focused = false;
  toggle.setAttribute = (name, value) => {
    assert.equal(name,"aria-expanded");
    expanded = value;
  };
  toggle.focus = () => { focused = true; };
  vm.runInNewContext(source.slice(start,end), {panel,group,toggle});
  const fire = (target, type, fields={}) => {
    const event = new Event(type);
    Object.assign(event,fields);
    target.dispatchEvent(event);
  };
  return {panel,group,toggle,fire,get expanded(){return expanded},get focused(){return focused}};
}

test("mouse hover never expands or collapses the functions panel",()=>{
  const t=setup();
  t.fire(t.group,"pointerenter",{pointerType:"mouse"});
  assert.equal(t.panel.hidden,true);
  t.fire(t.toggle,"click");
  assert.equal(t.panel.hidden,false);
  t.fire(t.group,"pointerleave",{pointerType:"mouse"});
  assert.equal(t.panel.hidden,false);
});

test("explicit click toggles visibility and aria-expanded",()=>{
  const t=setup();
  t.fire(t.toggle,"click");
  assert.equal(t.panel.hidden,false);
  assert.equal(t.expanded,"true");
  t.fire(t.toggle,"click");
  assert.equal(t.panel.hidden,true);
  assert.equal(t.expanded,"false");
});

test("touch pointer and context menu do not expand without a click",()=>{
  const t=setup();
  t.fire(t.toggle,"pointerdown",{pointerType:"touch"});
  t.fire(t.toggle,"contextmenu");
  t.fire(t.toggle,"pointerup",{pointerType:"touch"});
  assert.equal(t.panel.hidden,true);
  t.fire(t.toggle,"click");
  assert.equal(t.panel.hidden,false);
});

test("Escape collapses the panel and returns focus",()=>{
  const t=setup();
  t.fire(t.toggle,"click");
  t.fire(t.group,"keydown",{key:"Escape"});
  assert.equal(t.panel.hidden,true);
  assert.equal(t.expanded,"false");
  assert.equal(t.focused,true);
});

test("initial and profile-close state stay collapsed",()=>{
  assert.match(source,/const panel=add\("div","functions-detail","",group\);panel\.hidden=true;/);
  assert.ok(source.includes('.functions-detail[hidden]{display:none!important}'));
  assert.ok(source.includes('this.menu.querySelector(".functions-detail")?.setAttribute("hidden","")'));
  assert.ok(source.includes('this.menu.querySelector(".functions-toggle")?.setAttribute("aria-expanded","false")'));
});
test("no implicit expansion handlers",()=>{
  assert.doesNotMatch(source.slice(start,end),/pointerenter|pointerleave|mouseenter|mouseleave|pointerdown|contextmenu|setTimeout/);
});
