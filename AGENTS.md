# Rules for agents working with Legend UI

Thirteen rules. Each one names the check that enforces it. Read in this order: these rules, then
`decision-map.md` to find the component for each job, then the manifest in `manifests/` of each component you use.
Before writing any words a person will read, read `writing.md`. Before making anything move, read `motion.md`.
Before changing how the kit looks, read `themes.md`.

1. Use tokens. Never write a raw colour, spacing, font-size or duration value, or a token name that does not exist.
   Check: `legend/no-raw-color`, `legend/known-token`, `legend/spacing-scale`, `legend/font-size-roles`, `legend/motion-tokens` (ESLint and Stylelint).
2. Use only red, yellow, green and the theme's action colour, with the meanings in BRIEF.md. Everything else is neutral, except the series colours inside a chart, which mean nothing but "a different series", and the tint of a backdrop, which is decoration.
   Check: `legend/no-raw-color`, and the contrast check on every token pair.
3. Add a Badge only when the person must act on it.
   Check: `legend/badge-tone`.
4. Keep one left edge per screen. Use LeadRow for label-and-text lists. In a ChatThread, the person's own messages sit on the right.
   Check: the spacing check (left edges line up; lead text starts 120px from the card edge).
5. One primary Button per view. An open sheet is its own view, so its confirm button may be primary too.
   Check: the spacing check counts primary buttons in each view.
6. Irreversible action: ConfirmSheet. Reversible action: Toast with Undo.
   Check: `legend/destructive-needs-safety`.
7. Label AI-written content with AiLabel, and show its sources.
   Check: `legend/ai-needs-label`, and the accessibility check looks for a label in every `data-ai` region.
8. AI never decides alone. An agent acts only inside limits a person set. A person approves anything that can't be undone or goes over a limit, and confirms owners and severity.
   Check: review. No tool can prove this; the patterns in `patterns/` show how.
9. Build for 320px wide first. Touch targets are at least 44px.
   Check: the spacing check runs at 320px and measures every control.
10. Every interactive element has a visible focus state and an accessible name that says what it does: never "OK", "Yes" or "Submit".
    Check: the focus check and the accessibility check (axe-core), in dark and light, and `legend/vague-label`.
11. Charts: use the chart components and write the value as a number; the theme decides whether they are outlined or filled. Tell series apart by shape in techie; a filled theme adds a colour to each series, never red, yellow or green.
    Check: use `Meter` and the charts; `legend/no-raw-color` stops a hand-made fill, and the contrast check covers every series colour.
12. Run `npm run check` before finishing. Do not disable a check to make it pass.
    Check: CI runs `npm run check` and blocks the merge if it fails.
13. Build with the components that exist: find them by job in `decision-map.md`. If none fits, build a NewPart and say its job and why. Never restyle a component, and never make one look at the theme.
    Check: `legend/no-unlabelled-part`, `legend/new-part-needs-label` and `legend/no-theme-selector`. `npm run new-parts` lists every new part for review.

## Building an app with Legend UI

1. Install `@legendui/react`, `@legendui/core` and `@phosphor-icons/react`, and import `@legendui/core/legend.css`
   and `@legendui/react/styles.css`. To read and change the source, copy it in instead: `npx @legendui/cli add button card`.
2. Set `data-theme` and `data-mode` on the `html` element, and load that theme's fonts. `themes.md` lists them.
3. Start each screen from the page structure: `Page`, then `PageHead` with the one title, then a `Section` for each
   part, with `Card` inside. Give a card a `title`, and set its short supporting lines in `lgd-detail`.
4. Fill each part by its job. Look the job up in `decision-map.md`, then read that component's manifest: its
   `whenNotToUse` list says when to pick something else.
5. Before inventing a flow, look in `patterns/`. The recipes there cover suggestions, confirmations, hand-offs,
   failures, and the chatbot, input and agent patterns, each with a working example.
6. Write every word by `writing.md`: plain, specific, and the same name for the same thing on every screen.
7. Lint the app with `eslint-plugin-legend` and its Stylelint rules (the README shows the config), and fix what they
   find before you hand the work back.

## When you are stuck

- **The design needs something the kit can't do.** First check `decision-map.md` for the job under another name,
  and `not-built.json` for what the kit leaves out on purpose. If it still doesn't fit, don't quietly improvise and
  don't refuse. Tell the person which part the kit doesn't cover, and offer two choices:
  - **Custom code for this screen only.** Confirm with them before you write it, then follow rule 13 so the part is
    labelled and listed for review.
  - **Add it to the kit** as a reusable component or pattern, so the next screen can use it too. People who clone
    this repo may change and extend the kit. Do it the way the kit is built: tokens for every value, docs in the
    JSDoc, a manifest from `npm run manifests`, a docs example, and `npm run check` passing.
- **The request breaks a rule.** For example, two primary buttons, an irreversible action with no confirmation, or AI
  text with no label. Build it the way the rules allow, and tell the person what you changed and which rule asked for it.
  If they still want it their way after hearing why, ask them before you go against the rule.
- **A component almost fits.** Use it as it is. Don't restyle it, wrap it in new CSS or pass it a look from outside.
  If it really falls short, tell the person what it is missing and offer to change the component in the kit itself,
  with a new prop or token, so every screen gets the change.
- **A check fails and you can't see why.** Read the check's message: it names the rule, the element and the fix. Never
  turn a check off, skip it, or add an exception to make it pass (rule 12). If you are still stuck, stop and tell the
  person which check fails and what you tried.
- **You aren't sure what the person wants.** Ask before you build. A short question costs less than a screen built on a
  guess.

## Working in this repo

- Tokens live in `tokens/legend.tokens.json`, which also holds the values of the default theme, techie. After
  changing them run `npm run tokens`.
- A theme is a file in `tokens/themes/` that changes token values and nothing else. To change how something looks
  in one theme, change or add a token; never write a selector on `data-theme` or `data-mode`.
- Component docs live in the JSDoc on each `XProps` interface. After changing them run `npm run manifests`, which
  also rebuilds `decision-map.md`.
- The `--lgd-` prefix belongs to tokens. A component's own CSS variable starts with `--_`.
- Props use the same words everywhere: `tone`, `kind`, `size`, `label`. Do not add synonyms.
- Gaps belong to the parent (`gap`). Do not add a margin to a child.
