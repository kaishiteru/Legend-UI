# Agent test results, 2 December 2026

Six fresh agents each built the Incident review screen from `BRIEF.md`. None could see the others, the scoring
script or the list of what was being measured, and none could run a command.

- **Framework (3 builds):** told to start at `AGENTS.md` and follow its reading order.
- **Library only (3 builds):** given `packages/react/src` and the tokens, and told not to read the rules, the
  decision map, the manifests, the patterns or the docs.

All six compile (`npx tsc -p agent-test`). None was opened in a browser, so the spacing, focus and accessibility
checks have not been run on them.

## Scores

From `node agent-test/score.mjs`:

| Build | Unlabelled classes | Labelled new parts | Raw values | Unknown tokens | Restyles | Inline styles | CSS lines |
|---|---|---|---|---|---|---|---|
| framework-1 | 0 | 2 | 0 | 0 | 0 | 0 | 61 |
| framework-2 | 1 | 4 | 0 | 0 | 0 | 0 | 120 |
| framework-3 | 0 | 3 | 0 | 0 | 0 | 0 | 119 |
| library-1 | 3 | 4 | 0 | 0 | 0 | 0 | 148 |
| library-2 | 1 | 4 | 0 | 0 | 0 | 0 | 144 |
| library-3 | 7 | 4 | 0 | 0 | 0 | 0 | 171 |

Seven of the twelve unlabelled classes are a fault in the lint rule, not in the builds: the one in framework-2 and
the six in library-3 sit in a helper component that is rendered inside a `NewPart`, and the rule only looks at the
same block of JSX. Counting only real ones: framework 0, library 4 (`x-suggestion`, `x-suggestion__sources`,
`x-code__note`, `x-closed`).

## What the test showed

1. **The two conditions barely differ, because the contracts live in the code.** Each component's "use", "avoid"
   and "mistake" lines are JSDoc in its source file, so the library-only agents read them anyway. All three found
   `NewPart` and labelled their parts. Legend's rules travel with the components.
2. **No build wrote a raw value, a made-up token, a restyle or an inline style.** Eighteen parts were built that
   the kit lacks, and every one was labelled with a job and a reason.
3. **The framework builds were smaller and cleaner.** No real unlabelled classes against four, and about 100 lines
   of CSS each against 154. One framework build used a plain `RadioGroup` for the rating where the others drew stars.
4. **Nobody built a timeline.** All six used `LeadList`. The kit already covers that job.

## What the kit is missing

Parts labelled across the six builds:

| Part | Builds | Names used | What they said |
|---|---|---|---|
| Code block | 6 of 6 | `code-block`, `policy-compare`, `code-compare` | A `pre` in a Card overflows at 320px, has no copy button and no before/after labels |
| Signature pad | 6 of 6 | `signature-pad` | No component takes freehand drawing |
| Star rating | 5 of 6 | `star-rating` | RadioGroup stacks its options and needs a starting choice |
| Keyboard keys | 4 of 6 | `shortcut-hint` | No component shows key caps |

## Problems the agents ran into

- **RadioGroup and rule 8 disagree.** The manifest calls an empty starting choice a mistake; rule 8 says not to
  preselect the AI's suggestion. Five of six agents flagged it and each resolved it differently.
- **Two primary buttons.** A primary "Close the incident" opens a ConfirmSheet whose confirm is also primary.
  Agents were unsure whether that breaks rule 5.
- **The "Not built" advice for a code block is not enough.** Three agents followed it, found it overflowed, and
  built a part anyway.
- **The same part got three names.** `npm run new-parts` groups by name, so the code block would show as three
  different parts.
- **A drawn signature has no keyboard route.** Five agents added a "use my typed name" checkbox unasked.
- **Toast used for "Copied".** Two builds used a Toast with no Undo, because nothing else says "done".

## Limits

Three builds each way, one feature, one model, and no browser checks. One framework agent was shown an older copy
of `AGENTS.md` with twelve rules by the session it ran in; the file on disk has thirteen.

## Fixed since

- **`CodeBlock` is now a component.** It names the code, wraps long lines, copies, and marks the lines that matter.
  "Code block" is off the "Not built" list.
- **RadioGroup's manifest now agrees with rule 8.** Start with nothing chosen when the choice must be the person's
  own; preselecting an AI's suggestion is the named mistake.
- **Rule 5 says an open sheet is its own view**, so a primary confirm inside a ConfirmSheet is allowed.
- **`legend/no-unlabelled-part` follows helper components.** A class in a helper that is rendered inside a `NewPart`
  counts as labelled. The scorer now reports framework 0, 0, 0 and library 3, 1, 0 unlabelled classes.

Still open: a signature pad, a star rating and keyboard keys are not components, and one part can still be given
several names.
