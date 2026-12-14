# Changelog

Version 0.1.0, not yet released. One line per change, newest first.

## 14 December 2026

- The "Buy me a coffee" link in the docs is a filled button in the theme's action colour.
- The docs site is live at https://legendui.pages.dev, linked from the README and each package.
- The packages are renamed for npm: `@legendui/core`, `@legendui/react` and `@legendui/cli`, whose command is `legendui`, because `legend-ui` was taken and npm turns away names too close to it.
- `@legendui/core/tokens` ships as JavaScript with type definitions, so any app can import it.
- Each package has its own README and links back to the repository.

## 13 December 2026

- Legend UI moves from the MIT licence to the PolyForm Shield licence 1.0.0: free to use in any product that does not compete with it.
- Every package's LICENSE, `license` field and built notice name the new licence.
- The LICENSE names Legend UI's line of business, so the no-competing rule holds even if the kit stops being offered.
- `legendui add` copies the LICENSE file beside the components it adds.
- The docs link the licence to its page on polyformproject.org instead of GitHub.
- The docs site has a `robots.txt` that asks AI training crawlers to stay away and lets AI assistants and search engines in.
- ButtonGroup separates its buttons with a hairline of space instead of a drawn line.
- The PathBackdrop and GlowBackdrop pages show a live preview, like DitherBackdrop.
- ChatThread gains `scroll`: it stops growing at 360px and scrolls inside itself, starting at the newest message.
- A scrolling ChatThread shows a line and soft shadow along its bottom edge while more messages wait below.
- New tokens `shadow.scroll` and `size.chat-scroll`.
- A ChatThread has 8px more room below it, so a ChatInput under it is less crowded.
- The docs can show a "Buy me a coffee" link in the top right corner of every page, set by `COFFEE_URL`.
- Consumer headings, titles and names are semibold, so they stand out from body text.
- Consumer content is set in Atkinson Hyperlegible Next, with body text at regular weight instead of light.
- Hanken Grotesk stays in consumer for the page title and hero only.
- `GlowBackdrop` is new: a still glow that rises from the foot of a hero, purple in consumer.
- New token `backdrop-glow` sets the glow's colour in each theme.
- Rule 2 now names a backdrop's tint as decoration, like a chart's series colours.
- Chat messages sit 32px apart instead of 24px.
- A chat answer's sources sit in a faint box, using the new token `quiet-fill`.
- Getting started ends with "Created by Kai Ho. MIT licence."
- `PathBackdrop` is new: fine curved lines that drift slowly, in flow, crossing, waves and orbits patterns.
- New token `duration.drift` (24s) sets the speed of a PathBackdrop.
- The enterprise home page uses the Flow path backdrop.
- The Getting started title follows the theme: technical tools, business apps or day-to-day apps.
- `AGENTS.md` gains "Building an app with Legend UI", seven steps from install to lint.
- `AGENTS.md` gains "When you are stuck", including what to offer when a design needs something the kit can't do.
- The Rules page shows the reading order at the top and every section of `AGENTS.md` after the rules.
- Getting started, the README, the brief and `themes.md` describe all three themes and the fonts each one loads.
- Slider's thumb is filled with the action colour, the same as the filled part of the line.
- New class `lgd-detail` sets supporting lines in caption size.
- Every titled card in the patterns and docs uses Card `title`.
- A Meter bar's number sits in a fixed 128px column, so the bar keeps one width as the number changes.
- Icon marks are outlined in techie and filled in enterprise and consumer, with new tokens `mark-fill` and `border.mark`.
- The contrast check blends a see-through colour over its surface before measuring it.
- Badge takes `size`: `sm`, `md` or `lg`.
- Button and LinkButton add `size="lg"`, 52px tall.
- Avatar adds `size="lg"`, 48px.
- Another person's chat message sits in a grey box instead of an outline.
- Legend UI is credited to its creator, Kai Ho, under the MIT licence, in every package and in the docs.
- Every sheet's content has 16px more room above and below.
- Metric's label is body size, a step above the caption under the value.
- Card gains `title`, a heading a step larger than body text, and `titleLevel`.
- LinkButton's `secondary` and `quiet` kinds are plain text, with no fill and no side padding.
- FileUpload has a larger icon and more room above and below.
- Menu gains `caret={false}`, which hides the down arrow.
- Secondary buttons have a neutral fill instead of an outline.
- Destructive buttons have a red fill with white text.
- No button is underlined under the pointer; quiet buttons take a faint fill instead.
- AiLabel is a plain chip with no spark icon, as tall as the AI mark beside a chat message.
- RadioGroup gains `orientation="horizontal"`, which puts the options on one line.
- Toast gains `placement`: any edge or corner of the screen.
- The small Avatar sets its initials in a new `micro` type role, so they have room inside the circle.
- Breadcrumbs with more than four levels fold the middle ones into a "…" menu.
- Steps gains `orientation="vertical"`.
- Tooltip's `placement` also takes `left` and `right`.
- The docs playground has a larger Controls heading, and its options are radio buttons.
- Enterprise's dark mode is a deep navy instead of black.
- In the docs navigation, the brand, search, theme and mode stay put; only the list of pages scrolls.
- The chatbot, input and agent patterns credit [AI UX Playground](https://aiuxplayground.com/), which they are based on.

## 12 December 2026

- Three themes, each in dark and light: techie (the default), enterprise and consumer.
- A theme is a file in `tokens/themes/` that changes token values and nothing else.
- Dark and light move from `data-theme` to `data-mode`, which also takes `auto`.
- Radius tokens are named by what they round: `mark`, `control`, `panel` and `card`.
- New check `legend/no-theme-selector` stops a component from looking at the theme.
- The contrast, accessibility, spacing and focus checks run in every theme.
- Enterprise and consumer charts are filled, with a colour per series; techie keeps outlines and patterns.
- New chart tokens: `color.chart-1` to `chart-5`, `color.chart-track` and a `chart` group.
- Every techie radius is 2px, and 0 on small marks.
- New token `radius.round` carries the shapes that are circles or pills in enterprise and consumer.
- The selected outline in Segments and the underline in Tabs slide to the new option.
- Sheets, menus, the date picker, the command bar, toasts and tooltips fade in and travel a short way.
- New tokens `duration.move` (240ms) and `ease.out`.
- An Accordion panel grows open and shrinks closed, with its content fading.
- SelectionBar is a compact toolbar: the count, the actions and Clear share one line from tablet up.

## 11 December 2026

- `writing.md` is new: voice, one name for one thing, buttons, states, numbers and dates.
- `motion.md` is new: the three things that may move, and what never does.
- New check `legend/vague-label` rejects a button that only says "OK" or "Submit".
- New check `legend/motion-tokens` rejects a raw time in a transition or animation.
- New token `duration.loop` sets the speed of every spinner and caret.

## 2 December 2026

- Slider, TagInput, OtpInput, DatePicker, FileUpload and ImageUpload are new.
- ChatThread, ChatMessage and ChatInput are new; AI messages carry the AiLabel and their sources.
- The docs gain an "AI · Chatbot" group of fourteen patterns, each with a simulation that plays without a model.
- ChatSuggestions and Pager are new.
- ChatMessage gains `status`, `id` and `kind="colleague"`.
- The docs gain an "AI · Agents" group of 27 patterns.
- RunLog, AgentStatus and Flow are new.
- Rule 8 now reads "AI never decides alone": an agent acts only inside limits a person set.
- The docs gain an "AI · Inputs" group of eighteen patterns.
- Menu, Kbd, CommandBar and SketchPad are new.
- ChatInput gains `attachments`, `completion` and `suggestions`.
- `decision-map.md` lists every component by the job it does, generated from the manifests.
- `NewPart` labels a part built because no component fit; `npm run new-parts` lists them for review.
- New checks: `legend/known-token`, `legend/no-unlabelled-part` and `legend/new-part-needs-label`.
- Rule 13 is new: build with the components that exist.
- A component's own CSS variable starts with `--_`, so the `--lgd-` prefix always means a token.
- Six agents built the same screen as a test; the brief, scorer and results are in `agent-test/`.
- CodeBlock is new, because every agent in the test had made its own.
- The browser checks run against a built copy of the docs, which halves their time.

## 30 November 2026

- The action colour is Dreamcast orange.
- Caution moves from amber to yellow, so it is never mistaken for something to press.
- Every button has hover, pressed and focus states, and a loading state with a spinner.
- Table, Metric, BarList and FileCard are new.
- Sparkline, LineChart, BarChart and DonutChart are new, with no chart library.
- Meter gains a gauge and `shape="ring"`.
- Divider gains `kind="slashed"`.
- TopNav, TreeView, Steps, Notification, NotificationList and StatusSheet are new.
- Tabs gains `kind="contained"`.

## 29 November 2026

- Tokens for colour, space, radius, size, type, shadow and duration, built to CSS, TypeScript and JSON.
- The first 27 components, from Button and Card to Sheet, Toast and StatusTile.
- Thirteen more components, including Accordion, Select, Toggle, Breadcrumbs and SideNav.
- Button gains `size="sm"`; Sheet gains `placement="center"`.
- Saira Semi Condensed sets page titles and the new Hero banner.
- `DitherBackdrop` is new: a WebGL pixel field in neutral tokens.
- The docs have left navigation and one page per component, with a playground and controls.
- Six patterns: AI suggestion, ownership hand-off, severity review, confirm or undo, partial failure, empty states.
- The agent layer: `AGENTS.md`, `llms.txt`, a manifest per component, the lint plugin and `npx legend-ui add`.
- `npm run check` runs contrast, accessibility, spacing, focus, generated files and lint.
- The ownership flow is rebuilt on Legend UI alone as proof, in `docs/src/proof`.
