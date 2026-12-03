# File upload with AI preview

After someone picks a file, show what the assistant read from it (what it holds, what it covers, what stands out) so they can check it before asking anything.

## Recipe

1. Take the file with a `FileUpload`, single file, and say that a preview comes before anything is sent.
2. Show the file as a `FileCard` with a "Remove" action. Its `meta` follows the state: "Reading it…", then
   "Read. Not sent yet."
3. While reading, say so in a line with `role="status"`.
4. Show the preview in a `Section` with `ai`, headed "What the assistant read", as a `LeadList`: what it holds,
   what it covers, what stands out.
5. Add a row for what was not read: pages skipped, rows cut off, or "Nothing was skipped."
6. Offer "Use this file" and "Choose another". After use, say where the file goes and that it goes nowhere else.

## Rules

- The preview is the assistant's reading, labelled as AI. It can be wrong, and the screen says to check it.
- Always say what was left out. A summary of the first ten pages that reads like the whole file is the mistake this pattern exists to prevent.
- The file is not attached, sent or kept until the person presses the button.
- Numbers in the preview come from the file, with the same units, so they can be checked by opening it.
- If the file can't be read, say why and what kind can. Do not show an empty preview.

## Example

See `patterns/examples/inputs/FilePreview.tsx`.
