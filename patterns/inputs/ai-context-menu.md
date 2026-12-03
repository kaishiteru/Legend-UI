# AI context menu

Put a small menu of AI actions on each block of text a person reads, such as Explain and Summarise, so help is one press from the thing it is about.

## Recipe

1. Give each paragraph, or other block, its own `Menu` under it: "Ask about paragraph 1".
2. Offer two or three actions with a `detail` line each: Explain ("Say it in plain words"), Summarise ("One
   sentence"), Show the source.
3. If the person has selected words inside the block, the menu acts on those, and its label says so: "Ask about
   the selection".
4. Show the result under the block, in a `data-ai` region with the `AiLabel`, headed by what it is and what it is
   about: `Explanation of "Principal"`.
5. Name where the block's facts come from, under the result.

## Rules

- The menu is a button on the page, reachable by Tab. A menu that only appears on right-click or on selecting text leaves out keyboard and touch users.
- It never replaces the browser's own menu. Copy, look up and translate must still work.
- The result sits beside the text it explains and never replaces it. The original stays what was written.
- Every result is labelled as AI and shows the source of the text it worked from.
- Keep the actions few and about reading. Actions that change something belong to Buttons with their own confirmation.

## Example

See `patterns/examples/inputs/AiContextMenu.tsx`. In the simulation a selection changes what the result is headed, not what it says.
