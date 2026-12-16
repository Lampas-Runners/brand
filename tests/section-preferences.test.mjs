import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document={createElement:()=>({})};
globalThis.HTMLElement=class {};
globalThis.customElements={get:()=>false,define:()=>{}};
const {menuPosition}=await import('../components/section-preferences.js');
test('anchors right and below the trigger',()=>assert.deepEqual(menuPosition({right:320,bottom:40,top:8},{width:285,height:120},360,500),{left:35,top:48}));
test('clamps to viewport and flips up',()=>assert.deepEqual(menuPosition({right:50,bottom:480,top:448},{width:285,height:120},320,500),{left:8,top:320}));
test('clamps to top when neither side has room',()=>assert.deepEqual(menuPosition({right:320,bottom:240,top:208},{width:285,height:450},360,500),{left:35,top:8}));
