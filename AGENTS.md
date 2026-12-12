# Rules for agents working with Legend UI

Thirteen rules. Each one names the check that enforces it. Read in this order: these rules, then
`decision-map.md` to find the component for each job, then the manifest in `manifests/` of each component you use.
Before writing any words a person will read, read `writing.md`. Before making anything move, read `motion.md`.

1. Use tokens. Never write a raw colour, spacing, font-size or duration value, or a token name that does not exist.
   Check: `legend/no-raw-color`, `legend/known-token`, `legend/spacing-scale`, `legend/font-size-roles`, `legend/motion-tokens` (ESLint and Stylelint).
2. Use only red, yellow, green and orange, with the meanings in BRIEF.md. Everything else is neutral.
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
11. Charts: outlined track, no background fill, value written as a number. Tell series apart by shape, never colour.
    Check: use `Meter`; `legend/no-raw-color` stops a hand-made fill.
12. Run `npm run check` before finishing. Do not disable a check to make it pass.
    Check: CI runs `npm run check` and blocks the merge if it fails.
13. Build with the components that exist: find them by job in `decision-map.md`. If none fits, build a NewPart and say its job and why. Never restyle a component.
    Check: `legend/no-unlabelled-part` and `legend/new-part-needs-label`. `npm run new-parts` lists every new part for review.

## Working in this repo

- Tokens live in `tokens/legend.tokens.json`. After changing them run `npm run tokens`.
- Component docs live in the JSDoc on each `XProps` interface. After changing them run `npm run manifests`, which
  also rebuilds `decision-map.md`.
- The `--lgd-` prefix belongs to tokens. A component's own CSS variable starts with `--_`.
- Props use the same words everywhere: `tone`, `kind`, `size`, `label`. Do not add synonyms.
- Gaps belong to the parent (`gap`). Do not add a margin to a child.
