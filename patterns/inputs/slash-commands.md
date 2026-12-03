# Slash commands

Let people run a common request by typing a slash and a word, with the list of commands appearing as they type.

## Recipe

1. When the message is a slash and nothing else, pass the commands to the `ChatInput` as `suggestions`, labelled
   "Commands". Each has the command as its `label` and what it does as its `detail`.
2. Narrow the list as more is typed: "/co" leaves "/cost".
3. On pick, put the command and a space in the box, and clear the suggestions. Do not send.
4. Say in the `hint` what the command takes next: "/owner takes a resource: type its name, then press Enter."
5. If the word after the slash matches nothing, say so in the `hint` and how to see the list.
6. Say the way in on the placeholder: "Ask, or type / for commands".

## Rules

- A command is a shortcut for something that can also be asked in plain words. Nothing is reachable only by a slash.
- While the list is open, Enter picks from it; it does not send. Escape closes the list and leaves the text as typed.
- A command that would change something still stops for approval. Typing it is not consent.
- Keep the list short and the names plain verbs. Ten commands with clever names is a language to learn.
- An unknown command is never sent as if it were a question. Say it is not a command.

## Example

See `patterns/examples/inputs/SlashCommands.tsx`.
