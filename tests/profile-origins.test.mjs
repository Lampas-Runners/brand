import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const code = readFileSync(new URL("../components/profile.js", import.meta.url), "utf8");
test("the classic and preview hosts never mix profile or calendar origins", () => {
  for (const prefix of ["", "preview-"]) for (const app of ["www","calendar","registrations","admin"]) {
    const origin = "https://"+prefix+app+".lampasrunners.pt";
    const context = vm.createContext({location:{origin,pathname:"/"}, window:{LR_RUNTIME:{admin:"https://invalid.example"}},
      document:{querySelector:()=>null}, customElements:{get(){},define(){}}, HTMLElement:class{}});
    vm.runInContext(code,context);
    assert.equal(vm.runInContext("LR_PROFILE",context), "https://"+prefix+"admin.lampasrunners.pt/auth/profile");
    assert.equal(vm.runInContext("LR_CALENDAR",context), "https://"+prefix+"calendar.lampasrunners.pt");
    assert.equal(vm.runInContext("LR_PREVIEW",context), !!prefix);
  }
});
test("the current member menu provides the profile and filtered calendar links", () => {
  assert.match(code,/"O meu perfil"/);
  assert.match(code,/"Os meus eventos"/);
  assert.match(code,/#os-meus-eventos/);
  assert.match(code,/\.textContent=value/);
});
