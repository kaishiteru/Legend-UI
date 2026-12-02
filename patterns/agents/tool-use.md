# Tool use

When an answer rests on tools, show each tool the agent used, what it asked and what came back, so the answer can be checked step by step.

## Recipe

1. Put a `RunLog` at the top of the AI `ChatMessage`, labelled "Tools used for this answer".
2. Give each tool call a step: a `label` in plain words, the `tool`'s name, the `input` it was asked and the
   `output` that came back.
3. While the tools run, the step in progress reads "Now" and the rest "Next". Keep the message `pending`.
4. Write the answer under the log only after the last tool has come back.
5. Name the tools' data as the message's `sources`.

## Rules

- Every number in the answer can be traced to a step's output. If it can't, the step is missing.
- Show what was asked as well as what came back. A result without its question can't be judged.
- Tools that only read run without asking. A tool that changes something is a different pattern: it needs approval.
- A failed tool is shown as "Failed", with what went wrong. The answer says what it could not check.
- The log stays with the answer. Do not collapse it away once the answer has arrived.

## Example

See `patterns/examples/agents/ToolUse.tsx`. It uses `useRun` from `sim.tsx` in place of a real agent.
