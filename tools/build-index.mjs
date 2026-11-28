// Rebuilds plugins/index.json and themes/index.json from the files in those
// folders. Run by .github/workflows/index.yml whenever they change.

import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildIndex } from "./index-lib.mjs";

const { plugins, themes, problems } = buildIndex(".");
problems.forEach((p) => console.error(p));
if (problems.length) process.exit(1);
writeFileSync(join("plugins", "index.json"), JSON.stringify(plugins, null, 2) + "\n");
if (existsSync("themes")) writeFileSync(join("themes", "index.json"), JSON.stringify(themes, null, 2) + "\n");
console.log(`index.json: ${plugins.length} plugin(s), ${themes.length} theme(s)`);
