// Copies themes that were sent in from Pillar accounts and approved into
// themes/, and removes ones that were withdrawn or taken down. Run on a
// schedule by .github/workflows/community.yml; build-index.mjs runs after it
// and has the final say on whether each file is a valid theme.
//
// Reads only what the backend makes public: the listed version of each theme.
// tools/community-themes.json records which files came from here, so themes
// added to this repository by hand are never touched.

import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BACKEND = "https://uixhvwzeouzxmeftwmdd.supabase.co";
const KEY = "sb_publishable_NZWpk7JviUASobn9Q1ORVQ_BHFhaKDi"; // public by design
const MANIFEST = join("tools", "community-themes.json");
const ID = /^[a-z0-9][a-z0-9-]{1,48}$/;
const HEX = /^#[0-9a-f]{6}$/i;
const PALETTE = ["bg", "secondary", "tertiary", "floating", "raised", "text", "muted", "accent", "link", "border"];

const res = await fetch(`${BACKEND}/rest/v1/theme_submissions?select=theme_id,published&published=not.is.null&order=theme_id`, {
  headers: { apikey: KEY },
});
if (!res.ok) {
  console.error(`The backend answered HTTP ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const rows = await res.json();
if (!Array.isArray(rows)) {
  console.error("Unexpected reply from the backend");
  process.exit(1);
}

const before = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : [];
const mine = new Set(before);
const now = [];

for (const row of rows) {
  const id = row.theme_id;
  const t = row.published;
  const file = join("themes", `${id}.json`);
  const skip = (why) => console.warn(`Skipping ${id}: ${why}`);
  if (typeof id !== "string" || !ID.test(id) || id === "index") { skip("bad id"); continue; }
  if (!t || typeof t !== "object" || t.id !== id) { skip("id doesn't match"); continue; }
  if (existsSync(file) && !mine.has(id)) { skip("a theme with this id was added here by hand"); continue; }
  if (typeof t.name !== "string" || !t.name || !PALETTE.every((k) => HEX.test((t.palette || {})[k] || ""))) { skip("not a valid theme"); continue; }
  // Only the fields a theme may have, in a stable order.
  const out = { id, name: t.name.slice(0, 60) };
  if (typeof t.description === "string" && t.description) out.description = t.description.slice(0, 200);
  out.version = String(t.version || "1");
  out.authors = (Array.isArray(t.authors) ? t.authors : []).filter((a) => typeof a === "string").slice(0, 4).map((a) => a.slice(0, 40));
  if (!out.authors.length) out.authors = ["Someone"];
  out.palette = Object.fromEntries(PALETTE.map((k) => [k, t.palette[k].toLowerCase()]));
  const b = t.background;
  if (b && typeof b.url === "string" && /^https:\/\/\S{4,500}$/.test(b.url)) {
    out.background = {
      url: b.url,
      blur: Math.max(0, Math.min(20, Number(b.blur) || 0)),
      dim: Math.max(0, Math.min(0.9, typeof b.dim === "number" ? b.dim : 0.5)),
    };
  }
  writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
  now.push(id);
}

// Withdrawn or taken down since last time.
for (const id of before) {
  if (!now.includes(id)) {
    rmSync(join("themes", `${id}.json`), { force: true });
    console.log(`Removed ${id}`);
  }
}

writeFileSync(MANIFEST, JSON.stringify(now.sort(), null, 2) + "\n");
console.log(`Community themes: ${now.length} listed (${now.join(", ") || "none"})`);
