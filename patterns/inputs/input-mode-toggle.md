# Input mode toggle

Let people switch between typing, dictating and talking, and always say what the current mode does with their voice and when it sends.

## Recipe

1. Offer the modes as `Segments` labelled "How you ask": Type, Dictate, Talk.
2. Under the Segments, keep one line on screen that says what the mode does: where the words go, when they are
   sent, and whether the microphone stays on.
3. Type and Dictate use the `ChatInput`. In Dictate it has a "Dictate" Button, and the words wait in the box.
4. Talk replaces the box with an `AgentStatus` labelled "Microphone": "Listening" with "Stop talking", or "Off"
   with "Start talking". Its detail shows what has been heard so far.
5. On a change of mode, stop listening and clear what was half-heard.

## Rules

- The difference that matters is when words are sent. Dictate waits for Send; Talk sends on a pause. Say so, in the mode's own line.
- Changing mode always turns the microphone off. It never carries over, on and unnoticed, into another mode.
- Talk needs a state people can see from across the room and a Stop they can reach in one press.
- Typing is always one of the modes, and the starting one. Nobody is made to speak.
- What was said in Talk still appears as text in the conversation, so it can be read back and checked.

## Example

See `patterns/examples/inputs/InputModeToggle.tsx`.
