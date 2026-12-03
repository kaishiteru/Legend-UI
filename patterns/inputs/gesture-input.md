# Gesture input

Let people draw on what they see (a circle to ask about something, a line through it to leave it out), read the drawing back to them, and act only when they confirm.

## Recipe

1. Put what can be drawn on behind a `SketchPad`, as its `children`, and say what the gestures are in its `hint`.
2. When a stroke ends, read it: which gesture it is, and what it is over.
3. Say what was read in a `data-ai` line with the `AiLabel`: "Read your drawing as a circle round vol-0a31f2."
4. Offer the action as a primary Button that names it in full, beside "That is not what I meant".
5. If the stroke is not a known gesture, say so and suggest clearing, or using the other way.
6. Pass an `alternative` that does the same without drawing: a `Select` for the target and a Button for each action.

## Rules

- A drawing is a guess at what someone meant. Read it back and wait; never act on the stroke alone.
- Everything a gesture can do, a control can do. Drawing is a shortcut for people who can and want to draw.
- Keep the gestures few and unlike each other. Two that look similar will be read wrong half the time.
- An unreadable stroke is said to be unreadable. Do not pick the nearest gesture and hope.
- The drawing stays on screen until the action is taken or cleared, so the person can see what was read.

## Example

See `patterns/examples/inputs/GestureInput.tsx`. The reading is done by simple geometry, standing in for a model.
