# Pillar plugins

Everything in this folder shows up in Pillar's **Browse plugins** screen.

The full guide and API reference are on the Pillar site (source in
`adynt8/prism-site`: `guide.html` and `api.html`). In short, there are two kinds of plugin:

- **Rules plugins** are one `.json` file with a `"rules"` list (hide, show or
  restyle named parts of Discord). No code, and they work on every platform
  Pillar supports.
- **Code plugins** add a `.js` file beside the `.json`, and are written for
  one platform.

## Adding a plugin

Add two files, named after the plugin's id (letters, numbers, `.`, `_`, `-`):

**`plugins/my-plugin.json`**

```json
{
  "id": "my-plugin",
  "name": "My Plugin",
  "description": "One line on what it changes.",
  "version": "1.0.0",
  "authors": ["Who made it"]
}
```

`authors` is the credit shown in the browser and on the plugin's page. Bump
`version` whenever the code changes: that's how installed copies know to update.

**`plugins/my-plugin.js`**

```js
var __prismPlugin = {
  default: {
    start(api) {
      // Runs when the plugin is switched on.
      api.ui.addTextTransform((props) =>
        Object.assign({}, props, { style: [props.style, { letterSpacing: 0.5 }] }),
      );
    },
    stop(api) {
      // Optional. Anything done through `api` is undone automatically.
    },
  },
};
```

Commit both files. `plugins/index.json` is rebuilt automatically (see the
Actions tab if it fails; it says what's wrong with the manifest). It can take
a few minutes for phones to see the change.

## Options

A manifest can declare options; Pillar draws them and the plugin reads them
with `api.setting("key")`. The plugin restarts when one changes.

```json
"settings": [
  { "key": "size", "label": "Size", "type": "select", "default": 1.1,
    "options": [{ "label": "Small", "value": 0.9 }, { "label": "Large", "value": 1.1 }] },
  { "key": "bold", "label": "Bold", "type": "switch", "default": false }
],
"note": "Optional text shown under the options."
```

## What `api` has

- `api.ui.addPropsTransform("ComponentName", fn)`: change what a part of
  Discord is given. `api.ui.hideComponent("ComponentName")`: stop it showing.
  Names come from Pillar's **Record screens** switch plus Export diagnostics
  (`Prism/debug/components.json`).
- `api.ui.alert(title, message)`: a system alert.
- A setting of `"type": "action"` is a button on the plugin's page; it calls
  `actions[key](api)` on the plugin's definition.

- `api.ui.addTextTransform(fn)`: change the props of every React Native `<Text>`.
- `api.setting(key)`, `api.storage`: options and the plugin's own saved data.
- `api.metro` (`find`, `waitFor`, ...) and `api.filters`: find Discord's modules.
- `api.patcher` (`before`, `after`, `instead`): wrap their functions.
- `api.logger`: lines go to `Prism/prism.log`.

## Rules for what goes here

Plugins run inside Discord with the same access Pillar has, so read the code
before adding someone's plugin.

- Cosmetic and UI changes only.
- Never read, store or send Discord tokens, passwords or messages.
- Nothing runs by itself. A plugin may offer a button for something the user
  could do by hand (like marking channels as read), but it must only act when
  tapped, say what it does, and never send messages.
- Don't load code from other places at runtime.
