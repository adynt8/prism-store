// Rebuilds plugins/index.json from every plugins/<id>.json manifest.
// Run by .github/workflows/index.yml whenever plugins/ changes.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = "plugins";
const ID = /^[A-Za-z0-9._-]{1,64}$/;
const index = [];
let failed = false;

for (const file of readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").sort()) {
  const id = file.slice(0, -5);
  const fail = (why) => {
    console.error(`plugins/${file}: ${why}`);
    failed = true;
  };
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(dir, file), "utf8"));
  } catch (e) {
    fail("not valid JSON (" + e.message + ")");
    continue;
  }
  if (!ID.test(id) || manifest.id !== id) fail(`"id" must be "${id}", matching the file name`);
  if (typeof manifest.name !== "string" || !manifest.name) fail('needs a "name"');
  if (!Array.isArray(manifest.authors) || !manifest.authors.length) fail('needs "authors": ["who made it"]');
  if (typeof manifest.version !== "string") fail('needs a "version", e.g. "1.0.0"');
  if (!existsSync(join(dir, id + ".js"))) fail(`plugins/${id}.js is missing`);
  index.push({ ...manifest, main: id + ".js" });
}

if (failed) process.exit(1);
writeFileSync(join(dir, "index.json"), JSON.stringify(index, null, 2) + "\n");
console.log(`index.json: ${index.length} plugin(s)`);
