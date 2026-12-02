# Thread branching

Let people edit an earlier message and send it again as a new branch, keeping the old one, so trying a different question never costs the first answer.

## Recipe

1. Give the person's `ChatMessage` a small quiet "Edit" Button in its `actions`.
2. On Edit, swap the message for a `TextArea` holding its text, with "Send as a new branch" and "Cancel".
   The hint says the earlier version is kept.
3. On send, add a branch: the edited message, then a fresh answer streamed under it. Show the new branch.
4. Once there is more than one branch, put a `Pager` labelled "Branch" in the same `actions`: "2 / 2".
   Stepping swaps the message and everything under it.
5. Mark any branch after the first with `status="Edited"`.

## Rules

- Editing never overwrites. Every branch stays reachable from the Pager, with its own answers.
- The Pager sits on the message that was edited, because that is where the conversation forks.
- Send is disabled until the text differs from the branch being edited. An identical branch is noise.
- While an answer is being written, the Pager and Edit are disabled, so a half-written branch is never left behind.
- Only the person's own messages can be edited. To change an answer, use Regenerate or Refine.

## Example

See `patterns/examples/chatbot/ThreadBranching.tsx`.
