# Legend UI

A UI kit for tech-focused apps: infrastructure, developer tools, data and AI products.

- **Calm by default.** Colour and chips appear only when something needs doing.
- **Instrument, not consumer app.** Outlines, square-ish corners, tabular numbers, one hidden grid.
- **Honest about AI.** AI content is labelled and shows its sources and confidence. An agent acts only inside limits a person set.
- **Safe actions.** Confirm what can't be taken back. Offer Undo for what can.
- **Agent friendly.** The rules are machine-readable and enforced by checks.

React 18 or later, plain CSS variables, dark and light themes, WCAG 2.2 AA. See [BRIEF.md](BRIEF.md) for the
reasoning and [AGENTS.md](AGENTS.md) for the rules.

## Use it

Install the packages:

```sh
npm install @legend-ui/react @legend-ui/core @phosphor-icons/react
```

```tsx
import '@legend-ui/core/legend.css';
import '@legend-ui/react/styles.css';
import { Button, Card, Page, PageHead, Section } from '@legend-ui/react';
```

Or copy the source into your app, so you and your agent can read and change it:

```sh
npx legend-ui list
npx legend-ui add button card page
```

Load Manrope in your app; the kit does not bundle a font. Dark is the default theme. Set `data-theme="light"`
on the `html` element, or on any element, for light.

## What is in the repo

| Path | What it holds |
|---|---|
| `tokens/` | `legend.tokens.json`, the one source of truth (W3C Design Tokens format), and its build script |
| `packages/core` | The tokens as CSS variables (`--lgd-*`), a TypeScript object and flat JSON, plus base styles |
| `packages/react` | 76 components in 60 files, each with its CSS |
| `packages/lint` | `eslint-plugin-legend`: nine ESLint rules and four Stylelint rules |
| `packages/cli` | `legend-ui add`, the copy-in installer |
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

## Licence

MIT. Manrope is licensed under the SIL Open Font Licence and is loaded by your app.
