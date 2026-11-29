# prism-store

The plugins and themes that show up inside Pillar.

- [`plugins/`](plugins/README.md): everything listed under **Browse plugins**.
- [`themes/`](themes/README.md): everything in the **Themes** list.

This is the only copy of each one, and where pull requests go. To add your
own, add your files to the right folder and open a pull request; the two
READMEs above say what the files look like.

## Two ways in

- **Themes from an account.** Make a theme in Pillar's designer or on the
  site's account page and press Publish. A reviewer looks at it, and once
  approved it is copied into `themes/` here automatically (the
  "Community themes" workflow, about every half hour). Don't edit those files
  by hand; `tools/community-themes.json` lists which they are.
- **Pull requests.** Plugins, and themes if you prefer, by adding files here.

## Plugins are PSL

Plugins are written in PSL, the Pillar Smart Language: one `.psl` file of
plain lines each (see [`plugins/README.md`](plugins/README.md)). A PSL plugin
can only name what's in the PCC, the Pillar Classifier Collection: named
parts of Discord, text effects, a little read-only data, and actions Pillar
carries out when a button is pressed. It never runs code of its own, so it
can't reach the internet, anyone's login or anything else Pillar doesn't
allow. Scripts aren't accepted.

`tools/build-index.mjs` compiles every plugin with `tools/psl.mjs` and says,
by line, anything that needs fixing. It runs on every pull request.
`tools/psl.mjs` is generated from Pillar's own source; don't edit it here.

Themes are only colours, so the only test is whether they look right.

## Privacy labels

Every plugin is listed with a short, plain description of what it does and
what it can see ("No code", "Hides or shows parts of Discord", "Reads from
Discord: server member counts", "Nothing leaves your device", ...). They're
worked out from the plugin's own lines when it's compiled. Authors don't
write them and can't change them.

## How it's served

Phones don't read this repository directly. Every 20 minutes the Sign store
workflow in Pillar's private repository compiles this one with Pillar's own
copy of the tools (nothing here is run), applies Pillar's block list, signs
the result and publishes it as `store/store.json` in `adynt8/prism-builds`.
Installs only trust that signed list, and anything on the block list is
turned off on every install.

The indexes here (`plugins/index.json`, `themes/index.json`) are rebuilt by a
workflow whenever a file changes; don't edit them by hand.

Related: the runtime is published in `adynt8/prism-builds`.
