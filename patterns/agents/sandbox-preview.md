# Sandbox preview

Let an agent rehearse a task first: show every step it would take and every side effect, change nothing, and run for real only when a person says so.

## Recipe

1. Head the preview "Dry run" and say in one line that nothing changes until it is run for real.
2. Show the plan as a `RunLog`. Every step reads "Would run", with the `tool` it would use and, as `input`,
   exactly what it would write.
3. Sum up the side effects in a `LeadList`, one row per kind: what it changes, sends, creates, and what it leaves alone.
4. Say for each kind whether it can be undone.
5. The primary Button counts the steps: "Run these 3 steps for real". Beside it, "Don't run".
6. Run the same plan in the same log, and end by saying it went as previewed, or where it did not.

## Rules

- A dry run has no side effects at all. If a step can't be rehearsed without one, say so on that step.
- The real run does what was previewed and nothing more. A changed plan needs a new preview.
- "Leaves alone" is part of the preview. People need to know the edge of what is touched.
- The preview is not an approval of things it does not show. Steps added later stop and ask.
- If the real run differs from the preview, say where, at the step where it happened.

## Example

See `patterns/examples/agents/SandboxPreview.tsx`.
