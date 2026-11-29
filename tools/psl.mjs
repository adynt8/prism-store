// Generated from src/psl.ts and src/pcc.ts in adynt8/prism by scripts/build.mjs. Don't edit.
// src/pcc.ts
var IOS = ["ios"];
var BOTH = ["ios", "desktop"];
var PARTS = {
  "gift-button": { about: "The gift button in the message box", on: BOTH, can: ["hide"] },
  nameplates: { about: "Decorative backgrounds behind names in lists", on: BOTH, can: ["hide"] },
  "avatar-decorations": { about: "Frames and effects around profile pictures", on: BOTH, can: ["hide"] },
  "profile-effects": { about: "Animated effects on profiles", on: IOS, can: ["hide"] },
  "server-tags": { about: "Server tags next to names", on: BOTH, can: ["hide"] },
  "typing-indicator": { about: 'The "someone is typing" line', on: BOTH, can: ["hide"] },
  "chat-header-member-count": { about: "Discord's own member count under the channel name, normally off", on: IOS, can: ["show"] },
  "shop-button": { about: "The shop button on your own profile tab", on: IOS, can: ["hide"] },
  "nitro-upsells": { about: "Nitro offers around the app", on: IOS, can: ["hide"] },
  "orbs-balance": { about: "The Orbs balance", on: IOS, can: ["hide"] },
  wishlists: { about: "Wishlist suggestions on profiles", on: IOS, can: ["hide"] },
  tips: { about: "Pop-up tips that point at new features", on: IOS, can: ["hide"] },
  "new-badges": { about: '"NEW" labels on features', on: IOS, can: ["hide"] },
  "chat-nudges": { about: "Banners above the message box", on: IOS, can: ["hide"] },
  "sticker-greeting": { about: "The wave sticker suggestion in a new direct message", on: IOS, can: ["hide"] },
  "voice-message-button": { about: "The microphone button in the message box", on: IOS, can: ["hide"] },
  "jump-to-present": { about: "The button that jumps to the newest message", on: IOS, can: ["hide"] },
  "new-messages-bar": { about: 'The "new messages since" bar', on: IOS, can: ["hide"] },
  "unread-bars": { about: "Unread pills at the edges of lists", on: BOTH, can: ["hide"] },
  "create-server-button": { about: "The add-a-server button", on: BOTH, can: ["hide"] },
  "activity-status": { about: '"Playing\u2026" lines in member lists', on: BOTH, can: ["hide"] },
  "activity-cards": { about: "Game and music cards on profiles", on: IOS, can: ["hide"] },
  "leaderboard-badges": { about: "Leaderboard badges in member lists", on: IOS, can: ["hide"] },
  "profile-badges": { about: "Badges on profiles", on: IOS, can: ["hide"] },
  "custom-status": { about: "Custom statuses on profiles", on: IOS, can: ["hide"] },
  "profile-connections": { about: "Connected accounts on profiles", on: IOS, can: ["hide"] },
  "profile-mutuals": { about: "Mutual friends and servers on profiles", on: IOS, can: ["hide"] },
  "join-dates": { about: "Join dates on profiles", on: IOS, can: ["hide"] }
};
var TEXT = {
  font: { about: "The typeface. Code stays monospaced and bold stays bold.", on: BOTH, value: "font" },
  size: { about: "Scales text, e.g. 1.1 for 10% bigger (0.5 to 2)", on: BOTH, value: "scale" },
  color: { about: "Colour for text that has none of its own", on: BOTH, value: "colour" },
  weight: { about: "normal or bold", on: IOS, value: "weight" },
  case: { about: "normal, upper or lower", on: IOS, value: "case" },
  spacing: { about: "Letter spacing, -2 to 4", on: IOS, value: "spacing" }
};
var DATA = {
  "server.name": { about: "The name of the server you're looking at", on: IOS, label: "server names" },
  "server.members": { about: "Its member count, like 12,345", on: IOS, label: "server member counts" },
  "server.online": { about: "How many of them are online", on: IOS, label: "server member counts" }
};
var ACTIONS = {
  "mark-all-read": { about: "Marks every unread channel as read", on: BOTH, label: "Marks everything as read" }
};
var FONTS = [
  "System",
  "Avenir Next",
  "Futura",
  "Gill Sans",
  "Georgia",
  "Baskerville",
  "Chalkboard SE",
  "Menlo",
  "American Typewriter",
  "Courier New",
  "Helvetica Neue",
  "Palatino",
  "Times New Roman",
  "Verdana",
  "Trebuchet MS",
  "Segoe UI"
];

// src/psl.ts
var MAX_SOURCE = 2e4;
var MAX_LINE = 400;
var MAX_RULES = 64;
var MAX_SETTINGS = 40;
var KEY = /^[A-Za-z][A-Za-z0-9_]{0,31}$/;
var VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
var HEX = /^#[0-9a-fA-F]{6}$/;
var PLACEHOLDER = /\{([a-z]+(?:\.[a-z]+)*)\}/g;
function tokens(line) {
  const out = [];
  let i = 0;
  while (i < line.length) {
    const c = line[i];
    if (c === " " || c === "	") {
      i++;
    } else if (c === '"') {
      let s = "";
      i++;
      while (i < line.length && line[i] !== '"') {
        if (line[i] === "\\" && i + 1 < line.length) {
          s += line[i + 1];
          i += 2;
        } else s += line[i++];
      }
      if (i >= line.length) throw new Error('a " is never closed');
      i++;
      out.push('"' + s);
    } else {
      let w = "";
      while (i < line.length && line[i] !== " " && line[i] !== "	" && line[i] !== '"') w += line[i++];
      out.push(w);
    }
  }
  return out;
}
var isString = (t) => !!t && t.charAt(0) === '"';
var text = (t) => t.slice(1);
function compile(source) {
  const errors = [];
  if (typeof source !== "string") return { errors: [{ line: 0, message: "not text" }] };
  if (source.length > MAX_SOURCE) return { errors: [{ line: 0, message: "longer than " + MAX_SOURCE + " characters" }] };
  const p = { name: "", version: "", authors: [], settings: [], rules: [], platforms: [], language: "psl" };
  const settings = {};
  let lineNo = 0;
  const fail = (message) => errors.push({ line: lineNo, message });
  const value = (t) => {
    if (t === void 0) return void 0;
    if (isString(t)) {
      const v = text(t);
      if (v.charAt(0) === "$") throw new Error("text values can't start with $");
      return v;
    }
    if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    if (/^\$[A-Za-z][A-Za-z0-9_]*$/.test(t) || /^[a-z]+$/.test(t)) return t;
    throw new Error('"' + t + `" isn't a value: use "text", a number, a word or $setting`);
  };
  const condition = (words) => {
    const out = [];
    let i = 0;
    while (i < words.length) {
      let not = false;
      if (words[i] === "not") {
        not = true;
        i++;
      }
      const ref = words[i++];
      if (!ref || !/^\$/.test(ref)) throw new Error('after "if", name a setting like $key');
      const key = ref.slice(1);
      const s = settings[key];
      if (!s) throw new Error("$" + key + " isn't a setting declared above");
      const c = { key };
      if (words[i] === "is") {
        if (not) throw new Error('write "$' + key + ' is not ..." rather than "not $' + key + ' is ..."');
        if (s.type !== "select") throw new Error("$" + key + ' is a switch: say "if $' + key + '" or "if not $' + key + '"');
        i++;
        if (words[i] === "not") {
          c.not = true;
          i++;
        }
        const v = value(words[i++]);
        if (v === void 0) throw new Error('"is" needs a value after it');
        if (s.type === "select" && !(s.options || []).some((o) => o.value === v)) throw new Error("$" + key + " has no option " + JSON.stringify(v));
        c.is = v;
      } else {
        if (s.type !== "switch") throw new Error("$" + key + " is a " + s.type + '; say "$' + key + ' is ..."');
        if (not) c.not = true;
      }
      out.push(c);
      if (i < words.length) {
        if (words[i] !== "and") throw new Error('expected "and" or the end of the line, found "' + words[i] + '"');
        i++;
        if (i >= words.length) throw new Error('"and" needs something after it');
      }
    }
    return out;
  };
  const withIf = (words) => {
    const at = words.indexOf("if");
    if (at === -1) return [words, void 0];
    return [words.slice(0, at), condition(words.slice(at + 1))];
  };
  const settingValues = (ref) => {
    if (typeof ref !== "string" || ref.charAt(0) !== "$") return null;
    const s = settings[ref.slice(1)];
    if (!s) throw new Error(ref + " isn't a setting declared above");
    if (s.type !== "select") throw new Error(ref + " must be a choice to be used as a value");
    return (s.options || []).map((o) => o.value);
  };
  const checkEffect = (effect, v) => {
    const values = settingValues(v) || [v];
    values.forEach((x) => {
      const bad = (why) => {
        throw new Error("text " + effect + ": " + JSON.stringify(x) + " " + why);
      };
      switch (effect) {
        case "font":
          if (typeof x !== "string" || FONTS.indexOf(x) === -1) bad("isn't one of Pillar's fonts (" + FONTS.join(", ") + ")");
          break;
        case "size":
          if (typeof x !== "number" || x < 0.5 || x > 2) bad("must be a number from 0.5 to 2");
          break;
        case "color":
          if (typeof x !== "string" || !HEX.test(x)) bad('must be a colour like "#b48cff"');
          break;
        case "weight":
          if (x !== "normal" && x !== "bold") bad("must be normal or bold");
          break;
        case "case":
          if (x !== "normal" && x !== "upper" && x !== "lower") bad("must be normal, upper or lower");
          break;
        case "spacing":
          if (typeof x !== "number" || x < -2 || x > 4) bad("must be a number from -2 to 4");
          break;
      }
    });
  };
  const lines = source.split(/\r?\n/);
  for (let n = 0; n < lines.length; n++) {
    lineNo = n + 1;
    const raw = lines[n];
    if (raw.length > MAX_LINE) {
      fail("line is longer than " + MAX_LINE + " characters");
      continue;
    }
    const line = raw.trim();
    if (!line || line.charAt(0) === "#") continue;
    try {
      const w = tokens(line);
      const head = w[0];
      const rest = w.slice(1);
      const one = (what) => {
        if (rest.length !== 1 || !isString(rest[0])) throw new Error(head + ' needs one "' + what + '"');
        return text(rest[0]).trim();
      };
      const rule = (r) => {
        if (p.rules.length >= MAX_RULES) throw new Error("more than " + MAX_RULES + " rules");
        p.rules.push(r);
      };
      const declare = (s) => {
        if (!KEY.test(s.key)) throw new Error('"' + s.key + `" can't be a setting name: letters and digits, starting with a letter`);
        if (settings[s.key]) throw new Error('"' + s.key + '" is declared twice');
        if (p.settings.length >= MAX_SETTINGS) throw new Error("more than " + MAX_SETTINGS + " settings");
        if (!s.label || s.label.length > 80) throw new Error("a setting needs a label of up to 80 characters");
        settings[s.key] = s;
        p.settings.push(s);
      };
      switch (head) {
        case "plugin":
          p.name = one("name").slice(0, 60);
          break;
        case "about":
          p.description = one("text").slice(0, 300);
          break;
        case "note":
          p.note = one("text").slice(0, 300);
          break;
        case "version":
          if (rest.length !== 1 || !VERSION.test(rest[0])) throw new Error("version looks like 1.2.3");
          p.version = rest[0];
          break;
        case "by":
          if (p.authors.length >= 8) throw new Error("at most 8 authors");
          p.authors.push(one("author").slice(0, 60));
          break;
        case "switch": {
          if (rest.length < 2 || !isString(rest[1]) || rest.length > 3) throw new Error('switch <key> "<label>" [on|off]');
          if (rest[2] !== void 0 && rest[2] !== "on" && rest[2] !== "off") throw new Error("a switch starts on or off");
          declare({ key: rest[0], label: text(rest[1]), type: "switch", default: rest[2] === "on" });
          break;
        }
        case "choice": {
          if (rest.length !== 2 || !isString(rest[1])) throw new Error('choice <key> "<label>"');
          declare({ key: rest[0], label: text(rest[1]), type: "select", options: [] });
          break;
        }
        case "option": {
          if (rest.length < 3 || !isString(rest[2]) || rest.length > 4 || rest[3] && rest[3] !== "default") throw new Error('option <choice> <value> "<label>" [default]');
          const s = settings[rest[0]];
          if (!s || s.type !== "select") throw new Error('"' + rest[0] + `" isn't a choice declared above`);
          const v = value(rest[1]);
          if (v === void 0 || typeof v === "string" && v.charAt(0) === "$") throw new Error(`an option's value is "text" or a number`);
          if ((s.options || []).some((o) => o.value === v)) throw new Error("option " + JSON.stringify(v) + " is listed twice");
          if ((s.options || []).length >= 40) throw new Error("at most 40 options");
          s.options.push({ label: text(rest[2]).slice(0, 60), value: v });
          if (rest[3] === "default" || s.default === void 0) s.default = v;
          break;
        }
        case "button":
          if (rest.length !== 2 || !isString(rest[1])) throw new Error('button <key> "<label>"');
          declare({ key: rest[0], label: text(rest[1]), type: "action" });
          break;
        case "describe": {
          if (rest.length !== 2 || !isString(rest[1])) throw new Error('describe <key> "<text>"');
          const s = settings[rest[0]];
          if (!s) throw new Error('"' + rest[0] + `" isn't a setting declared above`);
          s.description = text(rest[1]).slice(0, 160);
          break;
        }
        case "hide":
        case "show": {
          const [words, cond] = withIf(rest);
          if (words.length !== 1) throw new Error(head + " <part> [if ...]");
          const part = PARTS[words[0]];
          if (!part) throw new Error('"' + words[0] + `" isn't a part Pillar knows. See the PCC list.`);
          if (part.can.indexOf(head) === -1) throw new Error(words[0] + " can only be " + part.can.map((c) => c === "hide" ? "hidden" : "shown").join(" or "));
          rule(cond ? { [head]: words[0], if: cond } : { [head]: words[0] });
          break;
        }
        case "text": {
          const [words, cond] = withIf(rest);
          if (words.length !== 2) throw new Error("text <effect> <value> [if ...]");
          if (!TEXT[words[0]]) throw new Error('"' + words[0] + `" isn't a text effect. Use one of: ` + Object.keys(TEXT).join(", "));
          const v = value(words[1]);
          checkEffect(words[0], v);
          rule(cond ? { text: { [words[0]]: v }, if: cond } : { text: { [words[0]]: v } });
          break;
        }
        case "add": {
          const [words, cond] = withIf(rest);
          if (words.length !== 3 || !isString(words[0]) || words[1] !== "after") throw new Error('add "<text>" after {<data>} [if ...]');
          const after = /^\{([a-z]+(?:\.[a-z]+)*)\}$/.exec(words[2]);
          if (!after || !DATA[after[1]]) throw new Error("after must name a piece of data, like {server.name}");
          const added = text(words[0]);
          if (added.length > 120) throw new Error("added text is at most 120 characters");
          (added.match(PLACEHOLDER) || []).forEach((ph) => {
            if (!DATA[ph.slice(1, -1)]) throw new Error(ph + " isn't data Pillar knows. Use one of: " + Object.keys(DATA).map((d) => "{" + d + "}").join(", "));
          });
          rule(cond ? { add: { after: after[1], text: added }, if: cond } : { add: { after: after[1], text: added } });
          break;
        }
        case "on": {
          if (rest.length !== 3 || rest[1] !== "do") throw new Error("on <button> do <action>");
          const s = settings[rest[0]];
          if (!s || s.type !== "action") throw new Error('"' + rest[0] + `" isn't a button declared above`);
          if (!ACTIONS[rest[2]]) throw new Error('"' + rest[2] + `" isn't an action. Use one of: ` + Object.keys(ACTIONS).join(", "));
          if (p.rules.some((r) => r.button === rest[0])) throw new Error("button " + rest[0] + " already does something");
          rule({ button: rest[0], action: rest[2] });
          break;
        }
        default:
          throw new Error('"' + head + `" isn't something PSL understands`);
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : String(e));
    }
  }
  lineNo = 0;
  if (!p.name) fail('it needs a name: plugin "<name>"');
  if (!p.version) fail("it needs a version: version 1.0.0");
  if (!p.authors.length) fail('it needs an author: by "<name>"');
  if (!p.rules.length) fail("it doesn't do anything yet");
  p.settings.forEach((s) => {
    if (s.type === "select" && !(s.options || []).length) fail("choice " + s.key + " has no options");
    if (s.type === "action" && !p.rules.some((r) => r.button === s.key)) fail("button " + s.key + " doesn't do anything: add on " + s.key + " do <action>");
  });
  const where = [];
  ["ios", "desktop"].forEach((pl) => {
    if (p.rules.some((r) => worksOn(r, pl))) where.push(pl);
  });
  p.platforms = where;
  return errors.length ? { errors } : { plugin: p, errors };
}
function worksOn(r, pl) {
  const x = r;
  if (x.hide || x.show) return !!PARTS[x.hide || x.show] && PARTS[x.hide || x.show].on.indexOf(pl) !== -1;
  if (x.text) return Object.keys(x.text).every((k) => TEXT[k] && TEXT[k].on.indexOf(pl) !== -1);
  if (x.add) {
    const names = [x.add.after].concat((String(x.add.text).match(PLACEHOLDER) || []).map((ph) => ph.slice(1, -1)));
    return names.every((d) => DATA[d] && DATA[d].on.indexOf(pl) !== -1);
  }
  if (x.button) return !!ACTIONS[x.action] && ACTIONS[x.action].on.indexOf(pl) !== -1;
  return false;
}
function labels(p) {
  const out = [
    { title: "No code", detail: "Written in PSL: Pillar carries out each line, and it can only use what Pillar allows." }
  ];
  const rules = p.rules;
  if (rules.some((r) => r.hide || r.show)) out.push({ title: "Hides or shows parts of Discord", detail: "Only on your screen." });
  if (rules.some((r) => r.text)) out.push({ title: "Changes how text looks", detail: "It doesn't read what the text says." });
  const data = [];
  rules.forEach((r) => {
    if (!r.add) return;
    [r.add.after].concat((String(r.add.text).match(PLACEHOLDER) || []).map((ph) => ph.slice(1, -1))).forEach((d) => {
      const l = DATA[d] && DATA[d].label;
      if (l && data.indexOf(l) === -1) data.push(l);
    });
  });
  if (data.length) out.push({ title: "Reads from Discord: " + data.join(", "), detail: "To add it to text on your screen. It stays on your device." });
  const acts = rules.filter((r) => r.button).map((r) => ACTIONS[r.action].label);
  if (acts.length) out.push({ title: "Acts only when you press its button: " + acts.join(", "), detail: "Pillar does it, with Discord's own action. It never runs on its own." });
  out.push({ title: "Nothing leaves your device", detail: "PSL has no way to connect to the internet or read your account." });
  return out;
}
function holds(cond, setting) {
  if (!cond) return true;
  return cond.every((c) => {
    const v = setting(c.key);
    const ok = c.is === void 0 ? !!v : v === c.is;
    return c.not ? !ok : ok;
  });
}
function fill(template, data) {
  let missing = false;
  const out = template.replace(PLACEHOLDER, (_, name) => {
    const v = data(name);
    if (v === null) missing = true;
    return v || "";
  });
  return missing ? null : out;
}
export {
  ACTIONS,
  DATA,
  FONTS,
  PARTS,
  TEXT,
  compile,
  fill,
  holds,
  labels,
  worksOn
};
