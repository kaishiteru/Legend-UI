# Tool switching in the composer

Let people choose which of the assistant's tools answers the next message, and say before they send what that tool does and where the question goes.

## Recipe

1. Put a `Menu` labelled "Tool" in the `ChatInput`'s `actions`, with `value` set to the current tool. The button
   shows the tool in use.
2. Give every item a `detail` line: what the tool does, how long it takes, and whether the question leaves the product.
3. When the tool changes, change the `ChatInput`'s `label`, so the placeholder says what to type for that tool.
4. Put what matters most in the `hint`, in plain words: "Your question leaves Terra One and goes to a public
   search engine."
5. On the sent message, show the tool that was used as its `status`, and name the tool's data as the answer's `sources`.

## Rules

- The tool is the person's choice, made before sending. The assistant does not switch tools on its own without saying so.
- A tool that sends the question outside the product says so before sending, every time, not only in a setting.
- A tool that changes something is never in this menu. Tools here read, search or draft.
- The choice stays until the person changes it, and the button always shows it. A hidden mode is a trap.
- Keep it to a handful. More than five or six tools is a command bar, not a menu.

## Example

See `patterns/examples/inputs/ToolSwitching.tsx`.
