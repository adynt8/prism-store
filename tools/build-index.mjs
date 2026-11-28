// Rebuilds plugins/index.json and themes/index.json from the files in those
// folders. Run by .github/workflows/index.yml whenever they change.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { privacyFor } from "./privacy.mjs";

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
  // A plugin is code (a .js file), rules in the manifest, or both.
  const hasCode = existsSync(join(dir, id + ".js"));
  const hasRules = Array.isArray(manifest.rules) && manifest.rules.length > 0;
  if (!hasCode && !hasRules) fail(`needs plugins/${id}.js or a "rules" list`);
  if (hasCode) {
    const code = readFileSync(join(dir, id + ".js"), "utf8");
    try {
      new Function(code);
    } catch (e) {
      fail(`${id}.js doesn't parse (${e.message})`);
    }
    if (!/__prismPlugin\s*=/.test(code)) fail(`${id}.js must set "var __prismPlugin = { default: { ... } }"`);
    if (/\basync\s+function\b|\bawait\s|\bclass\s+\w/.test(code.replace(/\/\/.*$/gm, ""))) fail(`${id}.js uses class or async/await, which Discord's JavaScript engine may not run`);
  }
  const entry = { ...manifest };
  if (hasCode) entry.main = id + ".js";
  else delete entry.main;
  // Privacy labels are worked out from the plugin, never taken from the author.
  const privacy = privacyFor(manifest, hasCode ? readFileSync(join(dir, id + ".js"), "utf8") : "");
  privacy.problems.forEach((why) => fail(why));
  entry.privacy = privacy.labels;
  index.push(entry);
}

// Themes: one JSON file each, colours as #rrggbb.
const themes = [];
const HEX = /^#[0-9a-fA-F]{6}$/;
const HEX_ALPHA = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;
const PALETTE = ["bg", "secondary", "tertiary", "floating", "raised", "text", "muted", "accent", "link", "border"];
if (existsSync("themes")) {
  for (const file of readdirSync("themes").filter((f) => f.endsWith(".json") && f !== "index.json").sort()) {
    const id = file.slice(0, -5);
    const fail = (why) => {
      console.error(`themes/${file}: ${why}`);
      failed = true;
    };
    let theme;
    try {
      theme = JSON.parse(readFileSync(join("themes", file), "utf8"));
    } catch (e) {
      fail("not valid JSON (" + e.message + ")");
      continue;
    }
    if (!ID.test(id) || theme.id !== id) fail(`"id" must be "${id}", matching the file name`);
    if (typeof theme.name !== "string" || !theme.name) fail('needs a "name"');
    if (!Array.isArray(theme.authors) || !theme.authors.length) fail('needs "authors": ["who made it"]');
    if (typeof theme.version !== "string") fail('needs a "version", e.g. "1.0.0"');
    for (const key of PALETTE) {
      if (!HEX.test((theme.palette || {})[key] || "")) fail(`palette.${key} must be a colour like "#1e1e2e"`);
    }
    for (const [name, value] of Object.entries(theme.tokens || {})) {
      if (!/^[A-Z0-9_]+$/.test(name) || !HEX_ALPHA.test(value)) fail(`tokens.${name} must be a colour like "#1e1e2e" or "#1e1e2e80"`);
    }
    if (theme.background !== undefined) {
      const b = theme.background || {};
      if (typeof b.url !== "string" || !/^https:\/\/\S{4,500}$/.test(b.url)) fail('background.url must be an https address of a picture');
      if (b.blur !== undefined && !(typeof b.blur === "number" && b.blur >= 0 && b.blur <= 20)) fail("background.blur must be a number from 0 to 20");
      if (b.dim !== undefined && !(typeof b.dim === "number" && b.dim >= 0 && b.dim <= 0.9)) fail("background.dim must be a number from 0 to 0.9");
    }
    themes.push(theme);
  }
}

if (failed) process.exit(1);
writeFileSync(join(dir, "index.json"), JSON.stringify(index, null, 2) + "\n");
if (existsSync("themes")) writeFileSync(join("themes", "index.json"), JSON.stringify(themes, null, 2) + "\n");
console.log(`index.json: ${index.length} plugin(s), ${themes.length} theme(s)`);
