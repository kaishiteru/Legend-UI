# Themes

A theme changes how Legend UI feels without changing how it works. There are three, each in dark and light, and every rule and check applies to all of them.

## Choosing a theme

Set two attributes, on the `html` element or on any part of a page.

| Attribute | Values | Default |
|---|---|---|
| `data-theme` | `techie`, `enterprise`, `consumer` | `techie` |
| `data-mode` | `dark`, `light`, `auto` | `dark` |

```html
<html data-theme="enterprise" data-mode="light">
```

- `auto` follows the person's system setting.
- A theme or mode set part-way down a page applies from there inward, so one screen can hold a light panel or a preview in another theme.
- Load the fonts of the theme you use. The kit never bundles a font.

| Theme | Fonts to load |
|---|---|
| Techie | Manrope (400, 600, 700), and Saira Semi Condensed (700) for page and hero titles |
| Enterprise | Geist (400, 500, 600), and Geist Mono for code |
| Consumer | Atkinson Hyperlegible Next (400, 600) for everything a person reads or presses; Hanken Grotesk (600) for the page title and hero |

## What a theme changes

Only these seven groups of tokens. The components read tokens and nothing else, so no component knows which theme it is in.

| Group | What it carries | Techie | Enterprise | Consumer |
|---|---|---|---|---|
| `color` | The neutrals and the action colour, and a backdrop's glow (`backdrop-glow`): the page colour in techie and enterprise, a faint purple in consumer | Black and greys, orange | Deep navy in dark, near-white in light, with grey text; a black or white button, one blue for links | A white page, black text, cool blue-grey lines, one vivid purple |
| `radius` | Corners, named by what they round | Square: 2px at most, none on small marks; toggles and avatars are squared too | One 6px corner, and 4px on small marks | 3 to 8px |
| `font` | Families, and how titles and small labels are cased | Condensed capitals in a hero; small labels in capitals | One grotesque sans; everything as written | One grotesque sans; everything as written |
| `type` | Size, weight and tracking of each role | As measured, no tracking | Body text and labels at 16px; larger titles set tight; medium-weight labels and buttons | Semibold titles and headings over regular body text, a size up; titles set tight |
| `shadow` | What floats, what glows, what a card sits on | Flat; an orange glow on the primary button | Flat; no glow | Cards on a low, faint shadow; no glow |
| `chart` | Whether charts are outlined or filled: `solid`, `track-line`, `track-gap`. The series colours `chart-1` to `chart-5` and `chart-track` are in `color` | Outlined tracks with an inset fill; series in one neutral, told apart by pattern and line style | Filled bands and solid shapes; blue first, then violet, pink, cyan, grey | Filled bands and solid shapes; the purple first, then blue, pink, cyan, slate |
| `border` | Line weights, and whether icon marks are outlined (`border.mark`) | Marks outlined, 1px | Marks filled with `mark-fill`, no outline | Marks filled with `mark-fill`, no outline |

## Using each theme well

A theme sets the values. These habits are what make a screen read as that theme, and no token can enforce them.

**Techie**

- A `DitherBackdrop` behind a hero title is at home here, and nowhere else.
- Let the outlines do the grouping. Orange is for what can be pressed.

**Enterprise**

- Design in black, white and grey. Colour is for a state, an action or data, never because something is good news.
- Build the hierarchy with type first: size, weight and space. Add a card or a line only when spacing can't show the grouping.
- Use the monospace font for code, paths and short identifiers such as a region or an ID. Numbers, dates and money stay in the sans.
- Leave out a backdrop, and prefer `data-mode="auto"` so the screen follows the person's system.
- Lead with the answer and the evidence for it. One focal thing per screen, not a row of equal boxes.

**Consumer**

- It is made for light mode first. Dark mode is complete, but light is where it looks as intended.
- Purple is for actions only: the primary button, links and the focus ring. Prose is black.
- Give it room. Titles and headings are semibold over regular body text, so the hierarchy comes from weight; space keeps it calm.
- It is the theme for the easiest reading. Body text is Atkinson Hyperlegible Next at regular weight; never set text lighter than the tokens give it.

## What a theme never changes

- **The meanings of colour.** Red is critical, yellow is caution, green is a goal reached, in every theme. Only the action colour differs.
- **Space, size and time.** The 4px scale, the 44px touch target, the lead column and the durations are the same everywhere.
- **The rules.** All thirteen rules in `AGENTS.md` hold in every theme, and `writing.md` and `motion.md` with them.
- **The components.** A theme has no CSS of its own and no component variants. If a theme seems to need one, it needs a token.

## Making your own theme

1. Copy `tokens/themes/enterprise.tokens.json` to `tokens/themes/<name>.tokens.json`. The file name is the theme's name.
2. Keep only the tokens you want to differ from techie, and change their values. Anything you leave out is inherited.
3. Give every colour both modes: `$value` is dark, and `$extensions.legend.light` is light.
4. Run `npm run tokens`, then `npm run check`.
5. Set `data-theme="<name>"`.

The build refuses a theme that:

- names a token that does not exist. Add the token to `tokens/legend.tokens.json` first, with a value for techie;
- changes space, size or duration;
- gives a colour in one mode only;
- gives a shadow different offsets or blur in dark and light. Only its colour may differ.

## Checks

- The contrast check runs every text and non-text pair in every theme, in dark and light.
- The accessibility, spacing and focus checks run every example in every theme.
- `legend/known-token` reads the built tokens, so a token name that only one theme wishes existed still fails.
- Do not write `[data-theme='…']` in a component's CSS. A component that looks at the theme has stopped reading tokens.
