# Smart autocomplete

As people type, offer to finish the name of a real thing in their workspace (a resource, a person, a region), so questions are precise and nobody has to remember an exact id.

## Recipe

1. Keep a list of the real things the person can ask about: resources, people, regions.
2. As they type, look at the last word. If it is the start of exactly one of those things, pass the rest of the
   name to the `ChatInput` as `completion`.
3. The `ChatInput` shows it faint at the caret, with "Tab to accept" beside the toolbar, and announces it.
4. Say what kind of thing it is in the `hint`: "Completes to a resource in your workspace."
5. Tab adds it. Typing on ignores it. Escape calls `onCompletionDismiss`: stop offering it for that text.

## Rules

- Only complete to things that exist. A made-up id that looks right is worse than no help.
- If two names start the same way, offer neither until the person has typed enough to tell them apart.
- Never complete without being asked: nothing is added until Tab. Enter still sends what was typed.
- Tab accepts only while a completion is shown. The rest of the time it moves focus, so the box is not a keyboard trap.
- Do not complete what the person may not see. The list is their workspace, not everyone's.

## Example

See `patterns/examples/inputs/SmartAutocomplete.tsx`.
