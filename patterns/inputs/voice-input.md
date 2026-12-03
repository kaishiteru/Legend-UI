# Voice input

Let people speak a message instead of typing it, show that they are being heard, and put the words in the box to check before anything is sent.

## Recipe

1. Put a small quiet "Dictate" Button in the `ChatInput`'s `actions`. While listening it becomes "Stop listening".
2. While listening, show a `Meter` labelled "Hearing you", with its value in words: "Loud and clear" or "Quiet".
3. Put the words into the `ChatInput` as they are heard, and disable typing until listening stops.
4. Say the state in a line with `role="status"`: "Listening. Press Stop when you have finished." then "Stopped
   listening. Check the words, correct any that are wrong, then send."
5. After stopping, the text is ordinary text: it can be edited, and Send sends it.
6. Mark the sent message with `status="Dictated"`.

## Rules

- Whether the microphone is on is always stated in words, never only by a colour or a moving shape.
- Speech becomes text the person can read and correct. It is not sent as heard.
- Stop is one press and takes effect at once. The microphone is never left on by accident.
- Ask for the microphone only when Dictate is pressed, and say what the audio is used for and whether it is kept.
- The level meter shows that sound is arriving, not that the words are right. Do not let it suggest accuracy.

## Example

See `patterns/examples/inputs/VoiceInput.tsx`. It uses `useDictation` from `voice.ts`: no microphone is used.
