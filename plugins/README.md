# Pillar plugins

Everything in this folder shows up in Pillar's **Browse plugins** screen and
in the gallery at getpillar.dev.

Each plugin is one file, `<id>.psl`, written in PSL, the Pillar Smart
Language. The full reference, and the PCC (everything a plugin can name), is
on the API page at getpillar.dev/api.html.

## A plugin

`plugins/quiet.psl`:

```
plugin "Quiet"
about "Hides the typing line and server tags."
version 1.0.0
by "Your name"

switch typing "Hide the typing line" on
switch tags "Hide server tags" on

hide typing-indicator if $typing
hide server-tags if $tags
```

The file name is the plugin's id: letters, digits and dashes. Raise
`version` whenever you change it, so devices pick up the new one.

## Checking it

```
node tools/build-index.mjs
```

compiles every plugin and lists anything that needs fixing, with line
numbers. The same check runs on pull requests.

## What a plugin can do

- `hide <part>` / `show <part>`: named parts of Discord.
- `text <effect> <value>`: font, size, colour, weight, case, spacing.
- `add "<text>" after {<data>}`: text after a piece of data, like a server's
  member count after its name.
- `on <button> do <action>`: Pillar does it when the button is pressed.
- `if $setting`, `if not $setting`, `if $choice is "value"` on any line,
  joined with `and`.

Settings: `switch`, `choice` with `option` lines, `button`, and `describe`.
