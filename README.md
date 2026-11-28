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

## What gets accepted

Every plugin is read before it's merged. A plugin:

- changes how Discord looks or adds a small convenience, and nothing else;
- never reads, stores or sends tokens, passwords or messages;
- does nothing on its own. A button for something you could do by hand is
  fine, as long as it only acts when pressed and says what it does;
- doesn't load more code from somewhere else.

Themes are only colours, so the only test is whether they look right.

## Privacy labels

Every plugin is listed with a short, plain description of what it does and
what it can see: "No code", "Reads text on your screen", "Acts only when you
press its button", "Nothing leaves your device", and so on. People see these
before they install.

The labels are worked out from the plugin's own files when the index is
built (`tools/privacy.mjs`). Authors don't write them and can't change them.
The same check refuses a plugin whose code does something listed plugins may
not do: connecting to the internet, building code at runtime, reaching
outside the plugin API, encoded text, or anything mentioning tokens or
passwords. It says which, on the pull request.

This is a reading of the code, not a sandbox. It tells a reviewer and a user
what to expect and catches the obvious; a reviewer still reads every code
plugin before it's merged.

## How it's served

Phones don't read this repository directly. Every 20 minutes the Sign store
workflow in Pillar's private repository checks this one (the same code check
as on pull requests), rebuilds the indexes, records the SHA-256 of every
plugin's code, applies Pillar's block list, signs the result and publishes it
as `store/store.json` in `adynt8/prism-builds`. Installs only trust that
signed list:

- a plugin's code is refused unless it matches the code that was here when
  the list was signed, so a merged change reaches phones only through a new
  signed list;
- anything on the block list is turned off on every install.

The indexes here (`plugins/index.json`, `themes/index.json`) are still rebuilt
by a workflow whenever a file changes; don't edit them by hand. The same
script runs on pull requests and says what's wrong with a file.

Plugins are plain JavaScript, one file each, with no build step. Write
without `class`, `async`/`await` or `import`.

Related: the runtime is published in `adynt8/prism-builds`.
