# Blast radius

Before an agent acts on many things at once, show how many it will touch, which ones, and what is left alone, and let the person narrow the scope.

## Recipe

1. State the scope as a sentence with numbers: "This will archive 10 of 24 volumes in 2 accounts, worth $2,150 a
   month. The other 14 are left alone."
2. Give the person the control that sets the scope, such as a `Slider` for "unattached for at least 60 days".
   The sentence and the picture follow it as it moves.
3. Draw every item as a `StatusTile` in a `TileGroup` per account. Tiles in scope take the `caution` tone and say
   "will be archived"; the rest stay neutral.
4. Break the affected items down the way people will ask about them, such as a `BarList` by team.
5. Put the count on the primary Button: "Archive 10 volumes". If the action can be undone, follow it with a `Toast`
   and Undo.

## Rules

- Show what is left alone as well as what is hit. The edge of the scope is the point.
- The number on the button is the number in the sentence and the number of marked tiles. Always the same count.
- A tile in scope is marked by its tone and by words, never by colour alone.
- Zero is a valid scope. Say the agent would change nothing, and disable the button.
- If the action can't be undone, this preview does not replace a ConfirmSheet. It comes before it.

## Example

See `patterns/examples/agents/BlastRadius.tsx`.
