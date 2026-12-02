# Context portability

When work moves from the agent into another app, show exactly what will cross over, let the person take things out, and say who will see it there.

## Recipe

1. Name the destination and its audience in a `LeadList`: where it goes, and who can see it there, with a number.
2. Show the summary the assistant wrote in a `TextArea`, inside a `data-ai` block with the `AiLabel`. The
   person can edit it before it leaves.
3. List everything else that would go as `Checkbox`es, each with a line of detail: which messages, which files
   and how big, which links.
4. Private things, such as saved memories, start unticked and say whose they are.
5. Put the count on the primary Button: "Send 4 things to Tracker".
6. Afterwards, say what was sent and where it now lives, and what stayed behind.

## Rules

- Nothing crosses the boundary that was not listed. The list is the whole payload, not a sample of it.
- Each item is described in words and numbers a person can check: "the last 6 messages", "2 files".
- What is personal to the user is opt-in. What belongs to the work can be opt-out.
- The audience on the other side is stated before sending. "14 people" changes what people include.
- AI-written text is labelled until a person has read and edited it. Sending is the person's act.

## Example

See `patterns/examples/agents/ContextPortability.tsx`.
