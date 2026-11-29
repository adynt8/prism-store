// Works out the store's plugin and theme lists from the files in a checkout.
//
// Used here by build-index.mjs, and by Pillar's signing step, which keeps its
// own copy of this file and of psl.mjs: the signed list that installs
// trust is always built with Pillar's copy, never by running code from this
// repository.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { compile, labels } from "./psl.mjs";

// Starts with a letter or digit, and never "..": an id becomes part of a file path.
const ID = /^[A-Za-z0-9](?:[A-Za-z0-9_-]|\.(?!\.)){0,63}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const HEX_ALPHA = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;
const PALETTE = ["bg", "secondary", "tertiary", "floating", "raised", "text", "muted", "accent", "link", "border"];

/**
 * Returns { plugins, themes, problems }. An entry with a problem is left out
 * of its list and described in problems ("plugins/x.psl: why").
 *
 * Plugins are written in PSL (plugins/<id>.psl). Scripts aren't accepted:
 * PSL can only use what Pillar allows, so a plugin never runs code.
 */
export function buildIndex(root) {
  const plugins = [];
  const themes = [];
  const problems = [];
  const dir = join(root, "plugins");

  for (const file of readdirSync(dir).sort()) {
    if (file === "index.json" || file === "README.md") continue;
    if (!file.endsWith(".psl")) {
      problems.push(`plugins/${file}: only PSL plugins (.psl) are accepted; scripts and other files aren't`);
      continue;
    }
    const id = file.slice(0, -4);
    if (!ID.test(id)) {
      problems.push(`plugins/${file}: the file name must be letters, digits and dashes`);
      continue;
    }
    const { plugin, errors } = compile(readFileSync(join(dir, file), "utf8"));
    if (!plugin) {
      errors.forEach((e) => problems.push(`plugins/${file}${e.line ? ":" + e.line : ""}: ${e.message}`));
      continue;
    }
    plugins.push({
      id,
      name: plugin.name,
      description: plugin.description,
      version: plugin.version,
      authors: plugin.authors,
      note: plugin.note,
      settings: plugin.settings,
      rules: plugin.rules,
      platforms: plugin.platforms,
      language: "psl",
      // Worked out from the plugin itself, never taken from the author.
      privacy: labels(plugin),
    });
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
