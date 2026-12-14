# Legend UI: project brief

Put this file at the root of the new repo as `BRIEF.md`. It is written for two readers: a person joining the project,
and an AI agent asked to build it. Everything an agent needs to start is here.

## What Legend UI is

A UI kit, and later a design system, for tech-focused apps: infrastructure, developer tools, data and AI products.
It began as the interface of Terra One, a concept prototype for finding owners of unmanaged cloud resources.

**Who it is for:** designers and engineers building tools for technical people who scan under pressure and value
tidiness. And the AI agents those teams now build with.

**What makes it different:**

1. **Calm by default.** Colour and chips appear only when something needs doing.
2. **Instrument, not toy.** Tabular numbers, one hidden grid, the facts first. Techie adds outlines and square
   corners; enterprise and consumer fill instead.
3. **Honest about AI.** AI content is labelled and shows its sources and confidence. An agent acts only inside limits a person set.
4. **Safe actions.** Confirm what can't be taken back. Offer Undo for what can.
5. **Agent friendly.** The rules are machine-readable and enforced by checks, so an agent can't quietly break them.

## Hard constraints

- **Standalone.** No dependency on Versa UI, Helios or any other component library. Do not copy their source code.
  Terra One was built on Versa UI; Legend UI re-implements the look from its own tokens.
- **Runtime dependencies:** React 18+ only. Icons are a peer dependency (Phosphor), never bundled.
- **WCAG 2.2 AA** in dark and light. Text 4.5:1, non-text 3:1, visible focus, 44px touch targets.
- **Mobile first.** Every component works at 320px wide before it is styled for desktop.
- **Techie is the default theme and dark the default mode.** Light is a full second mode, not an inversion.
- **Three themes:** techie, enterprise and consumer, each in dark and light. A theme changes token values and
  nothing else, so every rule and check holds in all of them. See `themes.md`.
- **Licence:** PolyForm Shield 1.0.0, created by Kai Ho: free to use in any product that does not compete with the kit. Fonts, all SIL Open Font Licence and loaded by the app, not bundled:
  Manrope and Saira Semi Condensed in techie, Geist and Geist Mono in enterprise, Atkinson Hyperlegible Next, with Hanken Grotesk for titles, in consumer.

## Tokens

One source of truth: `tokens/legend.tokens.json` in the W3C Design Tokens format. It builds to CSS variables
(`--lgd-*`), a TypeScript object and a flat JSON file for agents. Its values are the techie theme. Each other theme
is a file in `tokens/themes/` that lists only the tokens it changes (enterprise follows the manner of Vercel's
Geist, consumer the manner of Stripe), in seven groups: colour, radius, border, font,
type, shadow and chart. Space, size, duration and easing are the same in every theme. The tables below are techie's values.

These starting values were measured from Terra One. Check contrast again before release.

### Colour

| Token | Dark | Light | Used for |
|---|---|---|---|
| `page` | `#000000` | `#f4f4f4` | Page background |
| `surface` | `#000000` | `#ffffff` | Cards and sheets |
| `border` | `#393939` | `#e0e0e0` | Card and row outlines |
| `border-strong` | `#8d8d8d` | `#8d8d8d` | Inputs, groups, anything that must read as a boundary |
| `fg-strong` | `#f4f4f4` | `#161616` | Titles, names, values |
| `fg` | `#e0e0e0` | `#393939` | Body text |
| `fg-faint` | `#a8a8a8` | `#525252` | Captions and metadata |
| `action` | `#ed8432` | `#d26a1c` | Fill of the primary button |
| `action-hover` | `#f39a55` | `#c4601a` | Primary button under the pointer |
| `action-text` | `#ed8432` | `#b35309` | Links, selected tab, focus ring |
| `critical` | `#ff6467` | `#c10007` | Critical or failed |
| `caution` | `#facc15` | `#8a6a00` | Needs a look |
| `success` | `#00d492` | `#007a55` | Goal reached |
| `chart-fill` | `#f4f4f4` | `#161616` | Chart marks |
| `chart-outline` | `#a8a8a8` | `#525252` | Chart tracks |

**The colour rule.** Red means critical or failed. Yellow means caution. Green means a goal was reached. Orange marks
things you can press: the Dreamcast orange of legendary loot. Everything else is neutral. No other hues, and no colour
used for decoration.

### Space

Base unit 4px. Only these steps exist: `4, 8, 12, 16, 24, 32`.

- 32px between sections, 12px between items in a section, 8px inside a header, 16px card padding and phone gutter.
- Gaps belong to the parent (`gap`), never to a child's margin.

### Type

These are techie's values; `themes.md` has what enterprise and consumer change. One family (Manrope) for
everything you read. Saira Semi Condensed only for titles: the page title, and the
title of a hero banner in capitals. Monospace only inside code.

| Role | Size / line | Weight | Used for |
|---|---|---|---|
| Display | 40 / 40, 64 / 64 from tablet up | 700 | A hero banner's title, in Saira Semi Condensed |
| Title | 28 / 32 | 700 | One per screen, in Saira Semi Condensed |
| Heading | 16 / 24 | 600 | Section headings |
| Name | 15 / 22 | 600 | The first thing to read in a row |
| Body | 14 / 20 | 400 | Everything you read |
| Caption | 12 / 16 | 400 | Sources, times, eyebrows (eyebrows and group headings in capitals) |

Numbers that line up use tabular figures.

### Shape

Radius, named by what it rounds: `mark` 0 (tiles, charts), then 2px for `control`, `panel` (notes, toasts, menus),
`card`, and `round` (toggles, avatars, slider thumbs: circles in a softer theme). Techie is square. Borders are 1px. Shadows only on things that
float above the page (sheets, toasts, tooltips), with one exception: the primary button glows orange under the pointer
and on keyboard focus.

Every button has a hover, a pressed and a focus state, and a loading state that shows a spinner and ignores clicks.

### Layout

- **One left edge.** Titles, links, chips and controls on a screen share the same left edge. The one exception is a
  chat transcript: the person's own messages sit on the right, so a scan tells them from the assistant's.
- **The lead column.** A row that pairs a short label with text is a two-column grid: 16px padding, an 88px lead
  column, a 16px gap, then text. So text in every such list starts 120px from the card edge.

### Charts

Line-centric and calm: hairline grids, thin lines, hollow markers, and a boxed label on the point being read.

- **Shapes, not colours.** Series are told apart by line style and marker (solid and circle, dashed and square,
  dotted and triangle) and fills by pattern (solid, hatched, outline, dotted, cross-hatched). Charts stay in the
  neutral `chart-fill` and `chart-outline` tokens. At most three series per chart and five slices per donut.
- **Every chart says what it shows.** A title, a legend that draws each series' shape, the y axis named with its
  unit ("CPU (%)"), labelled x axis, and values written as numbers: on bars, beside slices, in the boxed label.
- **Nothing only in the picture.** Every chart has a hidden data table, and a line chart reads point by point
  from the keyboard.
- **No chart library.** Small helpers in `packages/react/src/chart.tsx` handle scales, round ticks and paths, so
  the kit stays React-only. Adopt `d3-scale` and `d3-shape` if date axes or curves are ever needed.

## Components, first release

Build in this order. Each one ships with its accessibility behaviour, a manifest and tests.

| Component | Notes |
|---|---|
| `Button` | Primary, secondary, quiet, destructive. 44px tall. One primary per view. |
| `Badge` | Tones: critical, caution, success, neutral. Auto width. Use only when something needs doing. |
| `AiLabel` | The spark icon and "AI". Sits beside any AI-written heading or draft. |
| `Card`, `Section`, `PageHead` | The page skeleton: eyebrow, title, lede, then sections 32px apart. |
| `Row` and `LeadRow` | List rows, including the 88px lead column. |
| `Segments`, `Tabs` | Switching views. Selected state uses `action-text`, never another hue. |
| `Sheet` | Bottom sheet on phones, side panel on desktop. Traps focus, closes on Escape. |
| `Toast` with Undo | Stays until dismissed when it is the only way back; otherwise 10 seconds. Never covers a sheet. |
| `ConfirmSheet` | Title is a question about the action. Button repeats the action. Cancel always present. |
| `Field`, `TextArea` | Single line uses a placeholder. Multi-line has the label inside the box. |
| `Checkbox`, `SelectionBar` | Bulk select, with secondary actions under an "Other actions" header. |
| `Meter` | Outlined track, 2px inset, solid fill, value written beside it. `role="meter"`. |
| `Tooltip` | Opens on tap, hover and focus. |
| `Avatar` | Initials in a circle, with enough contrast in dark mode. |
| `Note` | Inline warning or error with a plain-words title. |
| `StatusTile`, `TileGroup` | The rack: 48px tiles whose border style shows health, grouped in labelled bays. |

## Patterns

Written recipes with working examples, in `patterns/`:

- **AI suggestion with evidence:** the suggestion, a confidence level with an explanation, and clues with sources.
- **Ownership hand-off:** ask, answer in one tap, record both sides.
- **Severity review:** rules rank, AI explains, a person can overrule with a reason.
- **Confirm or undo:** the decision table for which one an action gets.
- **Partial failure:** say what worked, what did not, and what to do next.
- **Empty and done states:** green appears only when the goal is reached.

## Making it agent friendly

1. **`AGENTS.md` at the root.** A short list of imperative rules, thirteen today, each with the check that enforces it.
   Three short guides sit beside it: `writing.md` for the words on screen, `motion.md` for what may move and
   `themes.md` for what a theme may change.
2. **`llms.txt` at the root.** A short index that links to every manifest and pattern.
3. **A manifest per component,** generated from the source into `manifests/<name>.json`:
   name, purpose, props with types and defaults, variants, when to use, when not to use, accessibility notes, one
   correct example and one common mistake. Generated in CI, so it can't drift from the code.
4. **Rules as lint.** An ESLint and Stylelint plugin, `eslint-plugin-legend`:
   - no raw hex, rgb or named colours outside the token file
   - spacing values must be on the 4px scale
   - font sizes must be one of the type roles
   - no `Badge` with a decorative tone
   - a destructive `Button` must sit inside a `ConfirmSheet` or be paired with an Undo
   - every AI-generated region needs an `AiLabel`
   - a transition or animation takes its time from a duration token
   - a button label says what it does, never "OK" or "Submit"
   - no component CSS looks at the theme or the mode

   Each failure message says what to do instead.
5. **Copy-in install.** `npx @legendui/cli add button` copies the component source into the app, as well as the normal
   package install. Agents work better with code they can read and change.
6. **Stable names.** Props use the same words everywhere (`tone`, `size`, `kind`). No synonyms.
7. **Later:** an MCP server that answers "which component for X?" and returns the manifest.

### Starter `AGENTS.md`

```md
# Rules for agents working with Legend UI

1. Use tokens. Never write a raw colour, spacing, font-size or duration value, or a token name that does not exist.
2. Use only red, yellow, green and the theme's action colour, with the meanings in BRIEF.md. Everything else is neutral, except the series colours inside a chart, which mean nothing but "a different series", and the tint of a backdrop, which is decoration.
3. Add a Badge only when the person must act on it.
4. Keep one left edge per screen. Use LeadRow for label-and-text lists. In a ChatThread, the person's own messages sit on the right.
5. One primary Button per view. An open sheet is its own view, so its confirm button may be primary too.
6. Irreversible action: ConfirmSheet. Reversible action: Toast with Undo.
7. Label AI-written content with AiLabel, and show its sources.
8. AI never decides alone. An agent acts only inside limits a person set. A person approves anything that can't be undone or goes over a limit, and confirms owners and severity.
9. Build for 320px wide first. Touch targets are at least 44px.
10. Every interactive element has a visible focus state and an accessible name that says what it does: never "OK", "Yes" or "Submit".
11. Charts: use the chart components and write the value as a number; the theme decides whether they are outlined or filled. Tell series apart by shape in techie; a filled theme adds a colour to each series, never red, yellow or green.
12. Run `npm run check` before finishing. Do not disable a check to make it pass.
13. Build with the components that exist: find them by job in `decision-map.md`. If none fits, build a NewPart and say its job and why. Never restyle a component, and never make one look at the theme.
```

## Repo layout

```
legend-ui/
  BRIEF.md  AGENTS.md  llms.txt  README.md  LICENSE
  tokens/        legend.tokens.json, build script
  packages/
    core/        CSS variables and base styles
    react/       components
    lint/        eslint-plugin-legend, stylelint rules
    cli/         npx @legendui/cli add
  patterns/      recipes with examples
  manifests/     generated, one JSON per component
  docs/          the docs site, built from manifests and patterns
  checks/        spacing, accessibility, focus, contrast
```

Tooling: TypeScript, Vite, Vitest, Playwright with axe-core, plain CSS with variables (no CSS-in-JS, no Tailwind
requirement). npm workspaces.

## Checks

`npm run check` runs all of these, and CI blocks a merge if any fail:

- **Contrast:** every text and non-text token pair, in every theme and both modes.
- **Accessibility:** axe-core on every component example, in every theme and both modes.
- **Spacing:** nothing off the 4px scale; no doubled gaps; left edges line up.
- **Focus:** every control is reachable by keyboard and shows a focus ring.
- **Manifests:** regenerated and identical to what is committed.
- **Lint:** the Legend rules pass on the repo's own code.

## Build order

1. **Foundation:** tokens, base CSS, `Button`, `Badge`, `Card`, `Section`, `PageHead`, `AGENTS.md`, the contrast and
   accessibility checks.
2. **Lists and actions:** `Row`, `LeadRow`, `Segments`, `Sheet`, `Toast`, `ConfirmSheet`, fields.
3. **Signature pieces:** `AiLabel`, `Meter`, `Tooltip`, `StatusTile`, the patterns.
4. **Agent layer:** manifests, `llms.txt`, the lint plugin, the copy-in CLI.
5. **Proof:** rebuild Terra One's main ownership flow on Legend UI with no Versa UI import.
6. **Release 0.1:** docs site, npm package, changelog.

**Done for 0.1 means:** an agent given only `AGENTS.md` and the manifests can build the ownership card screen, and
`npm run check` passes on what it wrote.

## Component roadmap

Legend UI covers the same ground as Versa UI's main components, under Legend's own names, tokens and rules.
The hard constraint above still holds: read Versa UI's public docs for behaviour, re-implement from Legend's
tokens, and copy no source.

Each new component ships the same way as the first release: tokens only, its own CSS file, a manifest, tests,
an example, and a pass through every check.

| Phase | Theme | Components | State |
|---|---|---|---|
| 0 | Docs shell | Left navigation, a page per component, playground with controls | Done |
| 1 | Core gaps | `Accordion`, `ButtonGroup`, `LinkButton`, `Button` `size="sm"`, `RadioGroup`, `Toggle`, `Select`, `SearchBar`, `Divider`, `Tag`, `Breadcrumbs`, `SideNav`, `Sheet` `placement="center"` | Done |
| 2 | Navigation and feedback | `TopNav`, `TreeView`, `Steps`, `Tabs` `kind="contained"`, `Notification` and `NotificationList`, `StatusSheet`, `Meter` `shape="ring"` | Done |
| 3 | Data display | `Table`, `Metric`, `BarList`, `FileCard`, `Sparkline`, `LineChart`, `BarChart`, `DonutChart`, `Meter` `shape="gauge"` | Done |
| 4 | Specialised inputs | `DatePicker`, `Slider` and `kind="contained"`, `TagInput`, `OtpInput`, `FileUpload`, `ImageUpload`, `ChatThread`, `ChatMessage`, `ChatInput` | Done |

Not planned: a social button (brand colours break the colour rule) and Versa UI's alternative visual themes.
Deferred: a colour picker.

## AI patterns roadmap

Patterns for AI products live under "AI" in the docs, one group per kind of product. All three groups are based
on the pattern collections at AI UX Playground (https://aiuxplayground.com/), and are credited to it in the README
and on every pattern page: keep that credit when a pattern is added or changed. The first group is the
chatbot. The list of patterns follows AI UX Playground's chatbot set (aiuxplayground.com/patterns/chatbot); the
patterns and their behaviour are taken from it. The words, the content and the look are Legend's own.

Each pattern ships as a recipe and rules in `patterns/chatbot/`, plus a scripted simulation in
`patterns/examples/chatbot/` that plays on its docs page with no model behind it. In the checks, a simulation
rests in its settled state, and people who ask for less motion get every answer whole.

| Step | Theme | Patterns | New kit pieces | State |
|---|---|---|---|---|
| 1 | Essentials | Streaming, Response refinement, Chat artifacts, Follow-up chips, Interrupt and resume | `ChatSuggestions`; `ChatMessage` `status` and streaming caret; `useStream` simulation helper | Done |
| 2 | Steering the conversation | Thread branching, Regeneration carousel, Repair contract, Memory scope toggle | `Pager` | Done |
| 3 | Organising conversations | History search, Message pinning, Tags and labels, Export, Templates | `ChatMessage` `id`, for jumping to a message | Done |

The third group is inputs, after aiuxplayground.com/patterns/input, in `patterns/inputs/` and
`patterns/examples/inputs/`. Follow-up chips is on that list too; it is already a chatbot pattern and is not built twice.

| Step | Theme | Patterns | New kit pieces | State |
|---|---|---|---|---|
| 1 | The composer | Tool switching, Multimodal input, Context chips, Prompt starters, Smart autocomplete | `Menu`, `Kbd`; `ChatInput` `attachments` and `completion` | Done |
| 2 | Typing shortcuts | Slash commands, Context mentions, Command bar, Predictive type | `CommandBar`; `ChatInput` `suggestions` | Done |
| 3 | Shaping the text | Magic edit, AI context menu, Tone sliders, Persona selector | None | Done |
| 4 | Other ways in | Input mode toggle, Voice input (simulated), Gesture input, File upload with AI preview, Batch input processing | `SketchPad`; `useDictation` simulation helper | Done |

The second group is agents, after aiuxplayground.com/patterns/agents, in `patterns/agents/` and
`patterns/examples/agents/`. An agent acts only inside limits a person set (rule 8), so every pattern shows
where those limits are and who moves them.

| Step | Theme | Patterns | New kit pieces | State |
|---|---|---|---|---|
| 1 | Essentials | Tool use, Autonomy budgets, Human in the loop, Suggest / ask first / act, Per-action autonomy | `RunLog`; `useRun` simulation helper | Done |
| 2 | Before it acts | Pre-task cost estimate, Sandbox preview, Blast radius, Reversibility marking, Time-delayed execution | None | Done |
| 3 | While it runs | Autonomous mode display, Ambient presence, Escalation thresholds, Checkpoints and restore, Agent orchestration | `AgentStatus` | Done |
| 4 | When it goes wrong or hands over | Error recovery, Self-correction, Human handoff, Context portability, Memory management | `ChatMessage` `kind="colleague"`; `useFrames` simulation helper | Done |
| 5 | Building and running agents | Workflow builder, Conditional logic, Scheduled tasks, Multi-step forms, Performance metrics, Versioning, Marketplace | `Flow`: a chain of steps edited with buttons and the keyboard, not a free canvas | Done |

## Out of scope for now

- Figma library (after 0.1, generated from the tokens)
- Frameworks other than React
- Theming beyond dark and light

## Source material

The Terra One repo holds the working reference: `docs/grid-system.md`, `docs/charts.md`,
`docs/error-prevention.md`, `docs/heuristic-evaluation.md`, the components in `src/ui.tsx` and the checks in
`checks/`. Read them for the reasoning behind each rule. Re-implement, do not copy, anything that imports
`@versaui/ui`.
