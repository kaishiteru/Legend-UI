# Prompt starters

Give an empty chat three or four example questions about what is on screen, so people see what can be asked and start with one press.

## Recipe

1. Above the `ChatInput`, say in one line what the chat is about: "Ask about the 3 unowned resources in eu-west-1".
2. Show `ChatSuggestions` labelled "Try one", with three or four starters. Each is a whole question, as it would be sent.
3. Pressing a starter puts it in the `ChatInput`. It does not send.
4. Say so in the `hint`, and announce it in a line with `role="status"`: "Put … in the box. Change it or press Send."
5. Offer a small quiet "Show others" Button if there are more.
6. Once the first message is sent, the starters step aside.

## Rules

- Starters are about this screen and this data, with real names in them. "Tell me a joke" teaches nothing.
- A starter fills the box and stops, so the person reads what they are about to ask.
- Every starter must work. An example that leads to "I can't do that" is worse than none.
- No more than four at once. They are a hint, not a menu.
- They differ from templates, which have blanks to fill, and from follow-up chips, which send at once after an answer.

## Example

See `patterns/examples/inputs/PromptStarters.tsx`. The chatbot patterns Conversation templates and Follow-up chips are its neighbours.
