# Error recovery strategies

Let a person choose, before the run, what an agent does when a tool fails: retry, fall back, or stop. Then show it doing exactly that.

## Recipe

1. Offer the strategies in a `RadioGroup` labelled "When a tool fails": retry up to 3 times then ask, use the
   last saved result and say so, or stop and ask straight away.
2. Show the run as a `RunLog`. While it retries, the failing step stays "Now" with a `stateLabel` that counts:
   "Retry 2 of 3".
3. When retries run out, mark the step "Failed 3 times" with the reason as its `output`, and hand over in a
   critical `Note` with `role="alert"`.
4. In the Note, say what failed, what is safe, and offer the ways on as Buttons: "Try again", "Use
   yesterday's figures", "Stop here".
5. If a fallback is used, the step reads "Done with fallback", its `output` says what was used and how old it is,
   and the result carries that warning with it.

## Rules

- The strategy is set by a person before the run. The agent follows it and never swaps to another one by itself.
- Retries are counted and capped. An agent that retries forever is a hidden failure.
- A fallback is never silent. Whatever is built on it says so, wherever it ends up.
- A hand-over says what is safe as well as what broke: what was done, what was not, and that nothing was changed.
- Red is for the failed step and the hand-over only. A retry in progress is neutral: it has not failed yet.

## Example

See `patterns/examples/agents/ErrorRecovery.tsx`. It uses `useFrames` from `sim.tsx` to play a run that fails.
