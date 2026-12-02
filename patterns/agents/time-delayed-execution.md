# Time-delayed execution

After a high-impact action is approved, hold it for a few seconds with a visible countdown and a Cancel button, so a slip can still be caught.

## Recipe

1. Show what will happen in a `LeadList`: who it goes to and what it says.
2. On the primary Button, start a countdown of about ten seconds instead of acting at once.
3. Show the wait in a `Note` with `role="status"`, titled "Sending in 10 seconds unless you cancel". The title
   stays the same, so it is announced once.
4. Under it, a `Meter` labelled "Time left to cancel" counts down, with the seconds written out.
5. Offer "Cancel sending" and a quiet "Send now" for people who are sure.
6. When the time is up, say it was sent and that it can't be taken back now. On Cancel, say nothing was sent.

## Rules

- The delay is for the person, not the agent. Nothing is half-done while it counts.
- Cancel is the main button during the wait, and it works until the last second.
- Do not announce every second to screen readers. Announce the start and the outcome.
- The countdown runs on real time, even for people who ask for less motion: it is information, not decoration.
- Use it for actions that can't be undone once they land. If an action can be undone afterwards, do it at once
  and offer Undo instead.

## Example

See `patterns/examples/agents/TimeDelayed.tsx`.
