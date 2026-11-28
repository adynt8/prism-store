// Privacy labels: a short, plain list of what a plugin does and what it can
// see, shown before someone installs it.
//
// Labels are worked out here from the plugin itself, when the index is built.
// An author can't write their own, and a plugin whose code uses something
// plugins aren't allowed to use doesn't get listed at all.
//
// What this is and isn't: the labels come from reading the code for the
// calls it makes. That tells a reviewer and a user what to expect, and
// catches the obvious. It is not a sandbox; a reviewer still reads every
// code plugin before it is merged.

/** Things no listed plugin may use, with why. Found in code: the plugin is refused. */
const FORBIDDEN = [
  [/\bfetch\b/, "connects to the internet (fetch)"],
  [/\bXMLHttpRequest\b/, "connects to the internet (XMLHttpRequest)"],
  [/\bWebSocket\b/, "connects to the internet (WebSocket)"],
  [/\bsendBeacon\b/, "connects to the internet (sendBeacon)"],
  [/\bLinking\b/, "opens links"],
  [/\bClipboard\b/i, "uses the clipboard"],
  [/\beval\b/, "builds code at runtime (eval)"],
  [/\bFunction\b|\bconstructor\b/, "builds code at runtime (Function)"],
  [/\b__proto__\b|\bgetPrototypeOf\b|\bsetPrototypeOf\b|\bprototype\b/, "reaches into the language's built-ins (prototypes)"],
  [/\bdefineProperty\b|\bdefineProperties\b|__defineGetter__|__defineSetter__|__lookupGetter__/, "redefines properties, which can hide what code does"],
  [/\bReflect\b|\bProxy\b/, "uses Reflect or Proxy, which can hide what code does"],
  [/\bfromCharCode\b|\bfromCodePoint\b|\bcharCodeAt\b|\bcodePointAt\b|\bunescape\b|\bdecodeURI/, "builds text from character codes (it must be readable)"],
  [/[\w$)\]]\s*\[\s*["'`]/, 'looks something up by a name in brackets (write it with a dot so it can be read)'],
  [/["'`]\s*\+\s*["'`]/, "joins pieces of text into one, which can hide a name (write it whole)"],
  [/\bhttps?:\/\/|["'`]\/\/|\bwss?:\/\//i, "contains a web address"],
  [/\bprefetch\b|\bgetSize\b|\bqueryCache\b|\bWebView\b|\bShare\b/, "can load something from an address"],
  [/\bstackTraceLimit\b|\bprepareStackTrace\b|\bcaptureStackTrace\b|__prismGuard/, "interferes with Pillar's guard"],
  [/\bimport\s*\(/, "loads more code (import)"],
  [/\brequire\s*\(/, "loads more code (require)"],
  [/\bglobalThis\b|\bwindow\b|\bglobal\b|\bself\b/, "reaches outside the plugin API (global object)"],
  [/\b__r\b|\b__d\b|\b__c\b|\bnativeModuleProxy\b|\b__turboModuleProxy\b|\bNativeModules\b|\bTurboModuleRegistry\b|\bHermesInternal\b|\bglobalEvalWithSourceUrl\b/, "reaches Discord's internals directly"],
  [/\bapi\s*\[/, "uses the plugin API in a way that can't be checked (api[...])"],
  [/token/i, 'mentions "token"'],
  [/\bpassword\b|\bcredential/i, "mentions passwords or credentials"],
  [/\batob\s*\(|\bbtoa\s*\(|\\x[0-9a-f]{2}|\\u00[0-9a-f]{2}/i, "contains encoded text (it must be readable)"],
  [/\bAsyncStorage\b|\bMMKV\b|\bSecureStore\b|\bKeychain\b/i, "reads the app's own storage"],
  [/\bprism\s*\.\s*(plugins|themes|account|store|metro|patcher|prefs|targets|health|storage|filters|experiments)\b/, "reaches Pillar itself (use the api object)"],
];

/** What each of Discord's data stores holds, in plain words. */
const STORES = {
  GuildMemberCountStore: "server member counts",
  SelectedGuildStore: "which server you're looking at",
  GuildStore: "server names",
  ReadStateStore: "which channels are unread",
  SelectedChannelStore: "which channel you're looking at",
  ChannelStore: "channel names",
  UserStore: "names and avatars of people you can see",
  PresenceStore: "who is online",
  ThemeStore: "Discord's appearance setting",
};

function strip(code) {
  // Comments describe; they don't do. Remove them before looking for calls.
  return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
}

/**
 * Returns { labels, problems }.
 *   labels    [{ title, detail }] to show to people
 *   problems  reasons the plugin can't be listed (empty when it can)
 */
export function privacyFor(manifest, code) {
  const labels = [];
  const problems = [];
  const add = (title, detail) => labels.push(detail ? { title, detail } : { title });
  const rules = Array.isArray(manifest.rules) ? manifest.rules : [];
  const hides = rules.some((r) => r && (typeof r.hide === "string" || typeof r.show === "string"));
  const styles = rules.some((r) => r && r.textStyle);

  if (!code) {
    add("No code", "It's a list of instructions that Pillar carries out. It can't run anything of its own.");
    if (hides) add("Hides or shows parts of Discord", "Only parts Pillar has a name for, and only on your screen.");
    if (styles) add("Changes how text looks", "It doesn't read what the text says.");
    add("Nothing leaves your device", "It has no way to connect to the internet or read your account.");
    return { labels, problems };
  }

  const src = strip(code);
  for (const [pattern, why] of FORBIDDEN) {
    if (pattern.test(src)) problems.push(`it ${why}, which listed plugins may not do`);
  }

  add("Runs code", "A script, read by a reviewer before it was listed.");
  if (hides || /\bui\s*\.\s*(hide|show)\s*\(/.test(src)) add("Hides or shows parts of Discord", "Only on your screen.");

  if (/\baddTextTransform\b/.test(src) || styles) {
    if (/\.children\b/.test(src)) {
      add("Reads text on your screen", "To find the text it changes. What it reads stays on your device.");
    } else {
      add("Changes how text looks", "It doesn't read what the text says.");
    }
  }

  const stores = [];
  const unknown = [];
  src.replace(/byStoreName\s*\(\s*(["'`])([^"'`]+)\1\s*\)/g, (_, __, name) => {
    if (STORES[name]) stores.push(STORES[name]);
    else unknown.push(name);
    return "";
  });
  // A store name that isn't a plain string can't be checked.
  const calls = (src.match(/byStoreName\s*\(/g) || []).length;
  const literal = (src.match(/byStoreName\s*\(\s*["'`][^"'`]+["'`]\s*\)/g) || []).length;
  // One helper that takes the name as its argument is fine as long as every name passed to it is a plain string.
  const viaHelper = /\(\s*(\w+)\s*\)\s*=>\s*[^;]*byStoreName\s*\(\s*\1\s*\)/.exec(src);
  if (viaHelper) {
    const helper = new RegExp("\\b(\\w+)\\s*=\\s*\\(\\s*" + viaHelper[1] + "\\s*\\)\\s*=>").exec(src);
    if (helper) {
      src.replace(new RegExp("\\b" + helper[1] + "\\s*\\(\\s*([^)]*)\\)", "g"), (_, arg) => {
        const m = /^(["'`])([^"'`]+)\1$/.exec(arg.trim());
        if (!m) problems.push("it asks for Discord data by a name that can't be checked");
        else if (STORES[m[2]]) stores.push(STORES[m[2]]);
        else unknown.push(m[2]);
        return "";
      });
    } else if (calls > literal) {
      problems.push("it asks for Discord data by a name that can't be checked");
    }
  } else if (calls > literal) {
    problems.push("it asks for Discord data by a name that can't be checked");
  }
  for (const name of new Set(unknown)) {
    problems.push(`it reads "${name}", which has no plain description yet (add one to tools/privacy.mjs after checking what it holds)`);
  }
  const reads = [...new Set(stores)];
  if (reads.length) add("Reads from Discord: " + reads.join(", "), "It stays on your device.");

  // Searching Discord with its own test instead of a named store.
  if (/\bmetro\s*\.\s*(find|findAll|findModule|waitFor)\s*\(\s*(?!filters\b|api\s*\.\s*filters\b)/.test(src)) {
    add("Looks inside Discord for a part it needs", "With its own search, which the reviewer checked.");
  }
  if (/\bpatcher\b|\baddPropsTransform\b|\bhideComponent\b/.test(src)) {
    add("Changes how parts of Discord behave", "By wrapping Discord's own code, on your device only.");
  }

  const buttons = (manifest.settings || []).filter((s) => s && s.type === "action").map((s) => s.label);
  if (/\bactions\s*[:=]/.test(src) || buttons.length) {
    const acts = /\.\s*dispatch\s*\(/.test(src) || /\bdiscord\s*\.\s*\w+\s*\(/.test(src);
    add(
      "Acts only when you press its button" + (buttons.length ? ": " + buttons.join(", ") : ""),
      acts ? "It asks Discord to do something you could do by hand. It never runs on its own." : "It never runs on its own.",
    );
  } else if (/\.\s*dispatch\s*\(/.test(src) || /\bdiscord\s*\.\s*\w+\s*\(/.test(src)) {
    problems.push("it acts in Discord without a button for the user to press");
  }

  if (/\bstorage\b/.test(src)) add("Saves its own data on your device", "Only its own, and it's removed with the plugin.");
  add("Nothing leaves your device", "Its code doesn't connect to the internet, and Pillar turns it off if it ever tries.");
  return { labels, problems };
}
