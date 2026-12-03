# Command bar

Give people one search box, opened from anywhere, that finds any place or action by name, and offers to ask the assistant when nothing matches.

## Recipe

1. Show a Button that opens it, "Search or run a command", and say the shortcut beside it with `Kbd`: Ctrl + K.
2. Open a `CommandBar` with the places and actions in `groups`: "Go to" first, then "Actions".
3. Give each item a `detail`: what kind of place it is, or what the action will do. Give an action its own
   `shortcut` if it has one.
4. Pass a `fallback` that offers the typed text to the assistant: `Ask the assistant: "…"`.
5. Put the keys in the `footer`.
6. After a pick, say what happened in a line with `role="status"`.

## Rules

- The bar is a second way to everything, never the only way. Every place and action is also on a screen.
- It has a visible button. A shortcut alone is found only by people who already know it.
- An action that can't be undone does not run from the bar. The item opens its own screen or a ConfirmSheet, and its `detail` says so.
- Asking the assistant is clearly a separate item, last in the list, so typed text is never sent by surprise.
- Results are things the person may open or run. Do not list what they can't use.

## Example

See `patterns/examples/inputs/CommandBarPattern.tsx`.
