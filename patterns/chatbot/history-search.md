# Conversation history search

Let people find a past chat by what was said in it, and show the matching line so they can tell it is the right one before opening it.

## Recipe

1. Put a `SearchBar` labelled "Search chats" above the list. Search titles and message text as the person types.
2. Add one filter people already think in, as `Segments`: a team, a project, or who started the chat.
3. Say how many chats match in a line with `role="status"`: "2 of 4 chats mention "cost"."
4. List the results in a `RowList`. The `name` is the chat's title, the `detail` is the matching message with
   its writer, and the `meta` is the date.
5. Pressing a row opens the chat at the matching message, not at its top.

## Rules

- A result shows why it matched. A title alone makes people open chats to check.
- The matching line names who wrote it, so an AI answer is never read as the person's own words.
- Zero results says so in words, suggests what to try, and offers one button to clear the search.
- Search what the person can already see. Never surface chats from other people or other projects.
- No colour on results. A match is not a status.

## Example

See `patterns/examples/chatbot/HistorySearch.tsx`.
