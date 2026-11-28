# Pillar themes

Every theme in this folder shows up in Pillar's **Themes** screen. A theme is
one JSON file of colours; there's no code in it.

## Adding a theme

Add `themes/my-theme.json` (the file name is the theme's id: letters,
numbers, `.`, `_`, `-`):

```json
{
  "id": "my-theme",
  "name": "My Theme",
  "description": "Optional one-liner.",
  "version": "1.0.0",
  "authors": ["Who made it"],
  "palette": {
    "bg": "#1e1e2e",
    "secondary": "#181825",
    "tertiary": "#11111b",
    "floating": "#313244",
    "raised": "#313244",
    "text": "#cdd6f4",
    "muted": "#a6adc8",
    "accent": "#cba6f7",
    "link": "#89b4fa",
    "border": "#45475a"
  }
}
```

`authors` is the credit shown in the list. Commit the file; `index.json` is
rebuilt automatically (the Actions tab says what's wrong if it fails). Bump
`version` when you change colours. Phones pick it up within a few minutes;
a theme someone is already using updates the next time they open Discord
twice.

## What the ten colours do

| Key | Used for |
| --- | --- |
| `bg` | Chat and main backgrounds |
| `secondary` | Sidebars and secondary panels |
| `tertiary` | The darkest layer (server list, behind panels) |
| `floating` | Menus, sheets and pop-ups |
| `raised` | Cards, inputs, the message box |
| `text` | Normal text and active icons |
| `muted` | Secondary text and idle icons |
| `accent` | Buttons, switches, mentions, brand colour |
| `link` | Links |
| `border` | Dividers and outlines |

Themes are for dark appearances: pick dark backgrounds and light text.
Status colours, warnings, Nitro colours and badges are left as Discord's.

## Exact colours (optional)

To set one of Discord's colour names directly, add `tokens`. Values are
`#rrggbb` or `#rrggbbaa`. The names are in `Prism/debug/colors.json` after
tapping Export diagnostics in Pillar.

```json
"tokens": { "PANEL_BG": "#101018", "MENTION_BACKGROUND": "#cba6f74d" }
```

## A background picture (optional)

To put a picture behind the chat, add `background`:

```json
"background": { "url": "https://example.com/harbour.jpg", "blur": 6, "dim": 0.5 }
```

- `url` must start with `https://`. The picture is loaded from there every
  time, so host it somewhere that will stay up.
- `blur` goes from 0 (sharp) to 20.
- `dim` goes from 0 to 0.9: how much of the theme's `bg` colour is laid over
  the picture so messages stay readable. 0.5 is a good start.

Backgrounds show on iPhone. Use a picture you have the right to share.

## Making one on the phone

Pillar has a theme designer: Settings → Prism → Themes → **New theme**. Pick
the colours, add a picture if you like, and use **Export as a file**. The
file lands in the Prism folder under `my-themes/`, ready to add here once
you've put your name in `authors`.
