import { readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { mkdir } from "node:fs/promises";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFile(join(root,file));
const txt = async (file) => (await read(file)).toString("utf8");
const check = process.argv[2] === "--check";
if (process.argv.length > 2 && !check || process.argv.length > 3) throw Error("Use --check or no argument.");

function without(text, part, at) {
  const valid = at === "end" ? text.endsWith(part) : text.startsWith(part);
  if (!valid) throw Error("Unexpected compatibility preamble: " + part);
  return at === "end" ? text.slice(0,-part.length) : text.slice(part.length);
}

const headers =
  without(await txt("runtime/origins.js"), "export { brandOrigin, brandWww, brandCalendar, brandRegistrations, brandAdmin };\n", "end") +
  without(await txt("navigation-menu/index.js"), "import { brandWww, brandCalendar, brandRegistrations } from \"../runtime/origins.js\";\n") +
  without(await txt("notifications/index.js"), "import { brandOrigin, brandWww, brandCalendar, brandRegistrations, brandAdmin } from \"../runtime/origins.js\";\n") +
  without(await txt("header/index.js"), "import \"../navigation-menu/index.js\";\nimport \"../notifications/index.js\";\nimport { brandWww } from \"../runtime/origins.js\";\n") +
  await txt("footer/index.js");

const preview = await txt("brand/preview-brand.mjs");
if (!preview.includes("new URL('./preview/'")) throw Error("Unexpected preview asset path.");
const legacy = new Map([
  ["components/header.js",Buffer.from(headers)],
  ["components/profile.js",await read("profile-menu/index.js")],
  ["components/section-preferences.js",await read("preferences/index.js")],
  ["styles/brand.css",await read("brand/styles/brand.css")],
  ["styles/tokens.css",await read("brand/styles/tokens.css")],
  ["scripts/preview-brand.mjs",Buffer.from(preview.replace("new URL('./preview/'","new URL('../preview/'"))],
]);

async function addCompatTree(folder, target, base=folder) {
  for (const entry of await readdir(join(root,folder), {withFileTypes:true})) {
    const file = join(folder,entry.name);
    if (entry.isDirectory()) await addCompatTree(file,target,base);
    else if (entry.isFile()) legacy.set(join(target,relative(base,file)),await read(file));
    else throw Error("Unexpected compatibility source: " + file);
  }
}
await addCompatTree("brand/assets","assets");
await addCompatTree("brand/preview","preview");

for (const [file, bytes] of legacy) {
  if (check) {
    if (!(await read(file)).equals(bytes)) throw Error(file + " is stale; run npm run compat:generate.");
  } else {
    await mkdir(dirname(join(root,file)),{recursive:true});
    await writeFile(join(root,file),bytes);
  }
}
console.log((check ? "Verified " : "Generated ") + legacy.size + " compatibility files.");
