# Repair contract

When an answer is wrong, let people say exactly what must change and what must stay, then retry against that list and show it was kept to.

## Recipe

1. Give the AI `ChatMessage` a small "Fix this answer" Button in its `actions`.
2. Open a form under the thread, in a `Card`. A `TagInput` labelled "What should change" takes one change per
   tag, written as what is right: "Owner is Dana Okafor, not Lee Tanaka".
3. Add the constraints as `Checkbox`es: "Keep everything else the same", and "Use these changes for the rest of
   this conversation".
4. The primary Button is "Retry with these changes", disabled until there is at least one change. Cancel sits
   beside it.
5. Stream the new answer in the same message with `status="Repaired"`. Under it, write out the changes that were
   asked for, so the person can tick each one off against the text.

## Rules

- The list of changes is the contract. The retry must make those changes and, if asked, no others.
- Show the contract next to the repaired answer. A retry that hides what it was told can't be checked.
- A change says what is right, not only that something is wrong. "Wrong owner" gives the model nothing to use.
- Carrying changes into the rest of the conversation is the person's choice, and off by default.
- Still a draft: a repaired answer is no more approved than the first. Sending it needs its own confirmation.

## Example

See `patterns/examples/chatbot/RepairContract.tsx`.
