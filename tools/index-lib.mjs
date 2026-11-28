// Works out the store's plugin and theme lists from the files in a checkout.
//
// Used here by build-index.mjs, and by Pillar's signing step, which keeps its
// own copy of this file and of privacy.mjs: the signed list that installs
// trust is always built with Pillar's copy, never by running code from this
// repository.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { privacyFor } from "./privacy.mjs";

// Starts with a letter or digit, and never "..": an id becomes part of a file path.
const ID = /^[A-Za-z0-9](?:[A-Za-z0-9_-]|\.(?!\.)){0,63}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const HEX_ALPHA = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;
const PALETTE = ["bg", "secondary", "tertiary", "floating", "raised", "text", "muted", "accent", "link", "border"];
const MAX_CODE = 200 * 1024;
const DESKTOP_RULE_KEYS = ["hide", "when", "font", "textScale", "textColor"];
/** Things Pillar itself carries out when a plugin's button is pressed. */
const PRISM_ACTIONS = ["markAllRead"];

/**
 * Returns { plugins, themes, problems }. An entry with a problem is left out
 * of its list and described in problems ("plugins/x.json: why").
 */
export function buildIndex(root) {
  const plugins = [];
  const themes = [];
  const problems = [];
  const dir = join(root, "plugins");

  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").sort()) {
    const id = file.slice(0, -5);
    let bad = false;
    const fail = (why) => {
      problems.push(`plugins/${file}: ${why}`);
      bad = true;
    };
    let manifest;
    try {
      manifest = JSON.parse(readFileSync(join(dir, file), "utf8"));
    } catch (e) {
      fail("not valid JSON (" + e.message + ")");
      continue;
    }
    if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
      fail("must be an object");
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
    let code = "";
    if (hasCode) {
      code = readFileSync(join(dir, id + ".js"), "utf8");
      if (code.length > MAX_CODE) fail(`${id}.js is too large to review`);
      try {
        // Compiled to check that it parses. It is never run here.
        new Function(code);
      } catch (e) {
        fail(`${id}.js doesn't parse (${e.message})`);
      }
      if (!/__prismPlugin\s*=/.test(code)) fail(`${id}.js must set "var __prismPlugin = { default: { ... } }"`);
      if (/\basync\s+function\b|\bawait\s|\bclass\s+\w/.test(code.replace(/\/\/.*$/gm, ""))) fail(`${id}.js uses class or async/await, which Discord's JavaScript engine may not run`);
    }
    // Desktop never runs a plugin's script. A plugin can say what it does there as instructions instead.
    if (manifest.desktop !== undefined) {
      const d = manifest.desktop;
      if (!d || typeof d !== "object" || !Array.isArray(d.rules) || d.rules.length > 64) fail('"desktop" must be { "rules": [...] }');
      else {
        for (const r of d.rules) {
          const keys = r && typeof r === "object" && !Array.isArray(r) ? Object.keys(r) : null;
          if (!keys || !keys.every((k) => DESKTOP_RULE_KEYS.includes(k) && (typeof r[k] === "string" || typeof r[k] === "number") && String(r[k]).length <= 80)) {
            fail(`a desktop rule may only use ${DESKTOP_RULE_KEYS.join(", ")}, with plain values`);
            break;
          }
        }
      }
    }
    for (const s of Array.isArray(manifest.settings) ? manifest.settings : []) {
      if (s && s.run !== undefined && !PRISM_ACTIONS.includes(s.run)) fail(`"run" must be one of: ${PRISM_ACTIONS.join(", ")}`);
    }
    const entry = { ...manifest };
    // Worked out here, never taken from the author.
    delete entry.sha256;
    delete entry.privacy;
    if (hasCode) entry.main = id + ".js";
    else delete entry.main;
    const privacy = privacyFor(manifest, code);
    privacy.problems.forEach((why) => fail(why));
    entry.privacy = privacy.labels;
    if (!bad) plugins.push(entry);
  }

  // Themes: one JSON file each, colours as #rrggbb.
  const themeDir = join(root, "themes");
  if (existsSync(themeDir)) {
    for (const file of readdirSync(themeDir).filter((f) => f.endsWith(".json") && f !== "index.json").sort()) {
      const id = file.slice(0, -5);
      let bad = false;
      const fail = (why) => {
        problems.push(`themes/${file}: ${why}`);
        bad = true;
      };
      let theme;
      try {
        theme = JSON.parse(readFileSync(join(themeDir, file), "utf8"));
      } catch (e) {
        fail("not valid JSON (" + e.message + ")");
        continue;
      }
      if (!theme || typeof theme !== "object" || Array.isArray(theme)) {
        fail("must be an object");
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
        if (typeof b.url !== "string" || !/^https:\/\/\S{4,500}$/.test(b.url)) fail("background.url must be an https address of a picture");
        if (b.blur !== undefined && !(typeof b.blur === "number" && b.blur >= 0 && b.blur <= 20)) fail("background.blur must be a number from 0 to 20");
        if (b.dim !== undefined && !(typeof b.dim === "number" && b.dim >= 0 && b.dim <= 0.9)) fail("background.dim must be a number from 0 to 0.9");
      }
      if (!bad) themes.push(theme);
    }
  }
  return { plugins, themes, problems };
}
