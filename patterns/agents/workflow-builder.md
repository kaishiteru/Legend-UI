# Workflow builder

Let people build what an agent does as a chain of steps they can read top to bottom, and change it with buttons, not by dragging boxes around a canvas.

## Recipe

1. Draw the workflow as a `Flow`: one `trigger` node for what starts it, a `step` node for each thing it does, and
   an `end` node that says what is true when it finishes.
2. Give each step's `action` three small Buttons: "Up", "Down" and a quiet "Remove". Name each with the step it
   acts on: "Move "Ask them to confirm" up".
3. After every change, say what happened in a line with `role="status"`: "Moved "Ask them to confirm" up. It is
   now step 2 of 4."
4. Add steps from a `Select` of what is available, with an "Add step" Button. A new step joins at the end.
5. Remove acts at once and shows a `Toast` with Undo.
6. One primary Button saves. Saving says when the workflow will next run and that the agent's limits still apply.

## Rules

- Everything that can be done by dragging can be done with a button and the keyboard. Dragging may be added; it is never the only way.
- At the first and last step, Up and Down stay focusable and are marked disabled, so focus never jumps away.
- A step that would send or change something says, in its `detail`, that it waits for approval.
- The workflow reads the same at every width. It is a list, not a picture of one.
- Saving a workflow does not run it, and running it never widens what the agent may do.

## Example

See `patterns/examples/agents/WorkflowBuilder.tsx`.
