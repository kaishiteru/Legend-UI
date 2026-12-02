# Regeneration carousel

When people ask for another answer to the same question, keep every version and let them step between them with a counter.

## Recipe

1. Give the AI `ChatMessage` a small "Regenerate" Button in its `actions`.
2. On press, stream a new answer in the same message, with `pending`. The earlier answer is kept, not replaced.
3. From the second version on, put a `Pager` labelled "Answer" before the button: "2 / 3".
4. Stepping shows that version whole, with its own `sources`. The newest is shown after each Regenerate.
5. If the conversation goes on, it continues from the version on screen. Say so if that could surprise.

## Rules

- Regenerating never deletes. People compare versions; they can't compare with what is gone.
- Each version shows its own sources. Two answers may rest on different evidence.
- The counter is written as numbers, "2 / 3", and read out as "Answer 2 of 3". Dots alone say too little.
- Versions are equals. Do not mark one as best: the model does not know, and the person decides.
- While a version is being written, the Pager and Regenerate are disabled.

## Example

See `patterns/examples/chatbot/RegenerationCarousel.tsx`. The simulation holds three answers, so Regenerate
stops at "3 / 3".
