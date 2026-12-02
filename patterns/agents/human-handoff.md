# Human handoff

When an agent can't or may not do what is needed, pass the conversation to a person, along with what has been covered, and make it plain who is answering now.

## Recipe

1. The assistant says what it can't do and why, and who can: "I am not allowed to restore volumes; a Platform
   engineer does that."
2. Offer the way out as a small Button in the message's `actions`: "Talk to a person". It is there before the
   person has to ask twice.
3. While connecting, add an AI `ChatMessage` with `status="Handing over"` that names the person and how long
   they usually take.
4. The person's messages use `kind="colleague"`: on the left, in an outlined box, with their name, their role
   as `status`, and no AiLabel.
5. Say who is answering in a line with `role="status"`, and relabel the `ChatInput`: "Message Maya Chen".
6. Show what was passed on in a `LeadList`: what was asked, what was found, what was not done, and what else was sent.

## Rules

- The person who takes over never asks the customer to start again. The summary goes with the hand-over.
- It is always clear who is speaking. A human's message never carries the AiLabel, and an AI's always does.
- Once handed over, the assistant steps back and says so. Two voices answering at once is worse than either.
- Show the customer what was sent about them, and say what was not.
- If nobody is available, say so and say when. Never leave "Connecting…" on screen without an end.

## Example

See `patterns/examples/agents/HumanHandoff.tsx`.
