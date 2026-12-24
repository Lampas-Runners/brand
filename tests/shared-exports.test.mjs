import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("new package entries load independent components and leave legacy imports usable", async () => {
  const elements = new Map();
  globalThis.window = {};
  globalThis.location = {origin:"https://preview-calendar.lampasrunners.pt", pathname:"/"};
  globalThis.document = {querySelector:()=>null};
  globalThis.HTMLElement = class {};
  globalThis.customElements = {
    get(name){return elements.get(name);},
    define(name,impl){assert.ok(!elements.has(name), name);elements.set(name,impl);},
  };
  await import("@lampas-runners/brand/footer");
  assert.deepEqual([...elements.keys()],["lr-brand-footer"]);
  await import("@lampas-runners/brand/header");
  assert.deepEqual([...elements.keys()],["lr-brand-footer","lr-tools-menu","lr-notifications","lr-brand-header"]);
  await import("@lampas-runners/brand/profile-menu");
  const profile = elements.get("lr-profile-menu");
  assert.equal(typeof profile,"function");
  await import("@lampas-runners/brand/header.js");
  await import("@lampas-runners/brand/profile.js");
  assert.equal(elements.get("lr-profile-menu"),profile);
  const oldCss = await readFile(new URL(import.meta.resolve("@lampas-runners/brand")));
  const newCss = await readFile(new URL(import.meta.resolve("@lampas-runners/brand/brand")));
  assert.ok(oldCss.equals(newCss));
});
