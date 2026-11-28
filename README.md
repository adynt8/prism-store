# prism-store

The plugins and themes that show up inside Prism.

- [`plugins/`](plugins/README.md): everything listed under **Browse plugins**.
- [`themes/`](themes/README.md): everything in the **Themes** list.

This is the only copy of each one, and where pull requests go. To add your
own, add your files to the right folder and open a pull request; the two
READMEs above say what the files look like.

## What gets accepted

Every plugin is read before it's merged. A plugin:

- changes how Discord looks or adds a small convenience, and nothing else;
- never reads, stores or sends tokens, passwords or messages;
- does nothing on its own. A button for something you could do by hand is
  fine, as long as it only acts when pressed and says what it does;
- doesn't load more code from somewhere else.

Themes are only colours, so the only test is whether they look right.

## How it's served

Phones read `plugins/index.json` and `themes/index.json` from this
repository's `main` branch. Both are rebuilt by a workflow whenever a file in
those folders changes (`tools/build-index.mjs`), so don't edit them by hand.
The same script runs on pull requests and says what's wrong with a file.

Plugins are plain JavaScript, one file each, with no build step. Write
without `class`, `async`/`await` or `import`.

Related: the runtime is published in `adynt8/prism-builds`.
