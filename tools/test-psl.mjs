// node tools/test-psl.mjs: every plugin compiles, and what PSL must refuse, it refuses.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { compile, labels } from "./psl.mjs";

for (const f of readdirSync("plugins").filter((f) => f.endsWith(".psl"))) {
  const r = compile(readFileSync("plugins/" + f, "utf8"));
  assert.deepEqual(r.errors, [], f);
  const titles = labels(r.plugin).map((l) => l.title);
  assert.equal(titles[0], "No code", f);
  assert.equal(titles[titles.length - 1], "Nothing leaves your device", f);
}

const H = 'plugin "X"\nversion 1.0.0\nby "a"\n';
const refused = (body, pattern) => {
  const r = compile(H + body);
  assert.ok(!r.plugin && r.errors.some((e) => pattern.test(e.message)), body + " -> " + JSON.stringify(r.errors));
};
refused("hide everything", /isn't a part Pillar knows/);
refused("show gift-button", /can only be hidden/);
refused('add "hi" after {user.token}', /must name a piece of data/);
refused('add "{user.token}" after {server.name}', /isn't data Pillar knows/);
refused('text font "Comic Sans"', /isn't one of Pillar's fonts/);
refused('text color "red"', /must be a colour/);
refused("text size 9", /from 0.5 to 2/);
refused('fetch "https://example.com"', /isn't something PSL understands/);
refused("eval stuff", /isn't something PSL understands/);
refused('switch s "S"\nhide gift-button if $s is "x"', /is a switch/);
refused("hide gift-button if $nope", /isn't a setting declared above/);
refused('button b "B"\non b do delete-account', /isn't an action/);
refused('button b "B"', /doesn't do anything/);
refused('text font "$x"', /can't start with \$/);
refused('plugin "Y', /never closed/);
assert.equal(compile('plugin "X"\nversion 1.0.0\nby "a"').errors.some((e) => /doesn't do anything yet/.test(e.message)), true);
console.log("PSL checks passed");
