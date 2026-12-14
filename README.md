# Legend UI

A UI kit for tech-focused apps: infrastructure, developer tools, data and AI products. Created by Kai Ho, and free
to use in your own products under the PolyForm Shield licence.

**Docs:** [legendui.pages.dev](https://legendui.pages.dev)

- **Calm by default.** Colour and chips appear only when something needs doing.
- **Instrument, not toy.** Tabular numbers, one hidden grid, and the facts first.
- **Three themes.** Techie (outlined, square, orange), enterprise (filled, quiet, navy in dark) and consumer (filled,
  soft, purple), each in dark and light. A theme changes token values only.
- **Honest about AI.** AI content is labelled and shows its sources and confidence. An agent acts only inside limits a person set.
- **Safe actions.** Confirm what can't be taken back. Offer Undo for what can.
- **Agent friendly.** The rules are machine-readable and enforced by checks.

React 18 or later, plain CSS variables, three themes in dark and light, WCAG 2.2 AA. See [BRIEF.md](BRIEF.md) for the
reasoning and [AGENTS.md](AGENTS.md) for the rules.

## Use it

Install the packages:

```sh
npm install @legendui/react @legendui/core @phosphor-icons/react
```

```tsx
import '@legendui/core/legend.css';
import '@legendui/react/styles.css';
import { Button, Card, Page, PageHead, Section } from '@legendui/react';
```

Or copy the source into your app, so you and your agent can read and change it:

```sh
npx @legendui/cli list
npx @legendui/cli add button card page
```

Pick a theme and a mode on the `html` element, or on any element to change just that part. Techie is the default
theme and dark the default mode; `auto` follows the system setting.

```html
<html data-theme="enterprise" data-mode="light">
```

Load the fonts of the theme you use; the kit does not bundle a font, and anything missing falls back to the
system font.

| Theme | Fonts and weights |
|---|---|
| `techie` | Manrope 400, 600, 700, and Saira Semi Condensed 700 for page and hero titles |
| `enterprise` | Geist 400, 500, 600, and Geist Mono 400, 500 for code |
| `consumer` | Atkinson Hyperlegible Next 400, 600; Hanken Grotesk 600 for titles |

All five are on Google Fonts under the SIL Open Font Licence. See [themes.md](themes.md) for what each theme
changes.

## What is in the repo

| Path | What it holds |
|---|---|
| `tokens/` | `legend.tokens.json`, the one source of truth (W3C Design Tokens format), and its build script |
| `packages/core` | The tokens as CSS variables (`--lgd-*`), a TypeScript object and flat JSON, plus base styles |
| `packages/react` | 78 components in 62 files, each with its CSS |
| `packages/lint` | `eslint-plugin-legend`: ten ESLint rules and six Stylelint rules |
| `packages/cli` | `legendui add`, the copy-in installer |
| `manifests/` | One generated JSON file per component, for agents |
| `decision-map.md` | Every component by the job it does, generated from the manifests, plus what the kit does not have (`not-built.json`) |
| `patterns/` | Six recipes with working examples, and in `patterns/chatbot/` fourteen chatbot patterns, eighteen input patterns in `patterns/inputs/` and, in `patterns/agents/`, twenty-seven agent patterns, all with scripted simulations |
| `docs/` | The docs site: left navigation, a page and playground per component, built from the manifests and patterns |
| `checks/` | Contrast, accessibility, spacing, focus and generated-file checks |

## Work on it

```sh
npm install
npm run docs:dev     # the docs site
npm run generate     # rebuild tokens, manifests and llms.txt
npm run check        # everything CI runs
```

`npm run check` runs, in order: token contrast, generated files are up to date, TypeScript, the Legend lint
rules on this repo's own code, unit tests, then the browser checks (axe-core, spacing, focus) on every example
in dark and light at 320px and 1280px.

The browser checks use Playwright. On Windows they drive the installed Microsoft Edge; elsewhere run
`npx playwright install chromium` once. Set `LG_BROWSER_CHANNEL` to pick another browser.

## Lint your own app

```js
// eslint.config.js
import legend from 'eslint-plugin-legend';
export default [legend.configs.recommended];
```

```js
// stylelint.config.js
import { recommended } from 'eslint-plugin-legend/stylelint';
export default { plugins: ['eslint-plugin-legend/stylelint'], rules: recommended };
```

## Credits

The AI patterns are based on the pattern collections at [AI UX Playground](https://aiuxplayground.com/): the
[chatbot](https://aiuxplayground.com/patterns/chatbot), [input](https://aiuxplayground.com/patterns/input) and
[agent](https://aiuxplayground.com/patterns/agents) sets. The list of patterns and what each one does come from
there. The words, the examples and the components in `patterns/chatbot/`, `patterns/inputs/` and
`patterns/agents/` are Legend UI's. Every one of those pattern pages on the docs site carries the same credit.

## Licence

Legend UI was created by Kai Ho and is released under the [PolyForm Shield licence 1.0.0](LICENSE). You may use,
copy and change it, and ship it in your own products, paid ones included, free of charge. You may not use it to make
a product that competes with Legend UI, such as another UI kit or design system. Anyone who gets a copy from you must
also get the licence terms and the line "Required Notice: Copyright (c) 2026 Kai Ho". Each published package carries
the same LICENSE file, and `legendui add` copies it beside the components it adds.

Code published before 13 December 2026 was released under the MIT licence, and copies of that code keep it.

The fonts (Manrope, Saira Semi Condensed, Geist, Geist Mono, Atkinson Hyperlegible Next and Hanken Grotesk) are licensed under the SIL Open Font
Licence and are loaded by your app, not bundled.
