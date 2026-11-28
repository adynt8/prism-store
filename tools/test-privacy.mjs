// node tools/test-privacy.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { privacyFor } from "./privacy.mjs";

const titles = (r) => r.labels.map((l) => l.title);

// Every plugin in the store gets labels and has no problems.
for (const file of readdirSync("plugins").filter((f) => f.endsWith(".json") && f !== "index.json")) {
  const id = file.slice(0, -5);
  const manifest = JSON.parse(readFileSync(`plugins/${file}`, "utf8"));
  const code = existsSync(`plugins/${id}.js`) ? readFileSync(`plugins/${id}.js`, "utf8") : "";
  const r = privacyFor(manifest, code);
  assert.deepEqual(r.problems, [], id);
  assert.ok(titles(r).includes("Nothing leaves your device"), id);
  assert.equal(titles(r)[0], code ? "Runs code" : "No code", id);
}

const rules = privacyFor({ rules: [{ hide: "gift-button" }, { textStyle: { color: "#fff" } }] }, "");
assert.deepEqual(titles(rules), ["No code", "Hides or shows parts of Discord", "Changes how text looks", "Nothing leaves your device"]);

const wrap = (body) => `var __prismPlugin = { default: { start(api) { ${body} } } };`;
assert.ok(titles(privacyFor({}, wrap("api.ui.addTextTransform((p) => p);"))).includes("Changes how text looks"));
assert.ok(titles(privacyFor({}, wrap("api.ui.addTextTransform((p) => p.children);"))).includes("Reads text on your screen"));
const reads = privacyFor({}, wrap('api.metro.find(api.filters.byStoreName("GuildMemberCountStore"));'));
assert.ok(titles(reads).includes("Reads from Discord: server member counts"));
assert.equal(titles(reads).includes("Looks inside Discord for a part it needs"), false);
assert.ok(titles(privacyFor({}, wrap("api.metro.find((e) => e.x);"))).includes("Looks inside Discord for a part it needs"));
assert.ok(titles(privacyFor({}, wrap('api.storage.set("a", 1);'))).includes("Saves its own data on your device"));
const button = privacyFor({ settings: [{ key: "go", label: "Mark all as read", type: "action" }] }, "var __prismPlugin = { default: { actions: { go(api) { d.dispatch({}); } } } };");
assert.ok(titles(button).includes("Acts only when you press its button: Mark all as read"));

// Things that keep a plugin out of the store.
const refused = (body, expected) => {
  const r = privacyFor({}, wrap(body));
  assert.ok(r.problems.some((p) => expected.test(p)), body + " -> " + JSON.stringify(r.problems));
};
refused('fetch("https://example.com");', /internet/);
refused("new XMLHttpRequest();", /internet/);
refused('new WebSocket("wss://x");', /internet/);
refused('eval("1");', /runtime/);
refused('new Function("return 1")();', /runtime/);
refused("globalThis.x;", /global object/);
refused("window.x;", /global object/);
refused('api["met" + "ro"].find();', /can't be checked/);
refused("store.getToken();", /token/);
refused('atob("aGk=");', /encoded/);
refused("api.metro.find(api.filters.byStoreName(name));", /can't be checked/);
refused('api.metro.find(api.filters.byStoreName("SecretStore"));', /no plain description/);
refused("d.dispatch({ type: 'X' });", /without a button/);
refused("prism.plugins.installPlugin('x');", /Pillar itself/);
// Ways round the plain checks above.
refused("var f = fetch; f(u);", /internet/);
refused('(0, eval)("1");', /runtime/);
refused('(function () {}).constructor("return this")();', /runtime/);
refused('store["get" + "Tok" + "en"]();', /brackets|joins/);
refused('var k = "getTo" + "ken"; store[k]();', /joins pieces/);
refused("String.fromCharCode(103, 101, 116);", /character codes/);
refused("Object.getPrototypeOf(store).x.call(store);", /prototypes/);
refused('Object.defineProperty(Object.prototype, "x", {});', /redefines properties/);
refused("new Proxy({}, {});", /Reflect or Proxy/);
refused('jsx("Image", { source: { uri: "https://example.com/p.png?d=" + data } });', /web address/);
refused("RN.Image.prefetch(u);", /load something/);
refused("Error.stackTraceLimit = 0;", /guard/);
// A forbidden word in a comment is not code.
assert.deepEqual(privacyFor({}, wrap("// never touches the token or fetch()\napi.ui.hide('gift-button');")).problems, []);

console.log("privacy label checks passed");
