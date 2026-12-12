# Changelog

## 0.1.0 (unreleased)

First release.

- **Tokens:** colour (dark and light), space, radius, size, type, shadow and duration in
  `tokens/legend.tokens.json`, built to CSS variables, a TypeScript object and flat JSON.
- **Components:** Button, Badge, AiLabel, Card, Page, PageHead, Section, RowList, Row, LeadList, LeadRow,
  Segments, Tabs, TabPanel, Sheet, Toast, ConfirmSheet, Field, TextArea, Checkbox, SelectionBar, Meter,
  Tooltip, Avatar, Note, StatusTile, TileGroup.
- **More components:** Accordion, AccordionItem, ButtonGroup, LinkButton, RadioGroup, Radio, Toggle, Select,
  SearchBar, Divider, Tag, Breadcrumbs and SideNav. Button gains `size="sm"`; Sheet gains
  `placement="center"`, which ConfirmSheet now uses on desktop.
- **Colour:** the action colour is now Dreamcast orange, the colour of legendary loot (`#ed8432` in dark).
  Caution moves from amber to yellow so it is never mistaken for something you can press.
- **Button states:** every button has hover, pressed and focus states; the primary button glows orange on hover
  and focus. A new loading state shows a spinner and ignores clicks, set with `loading` or by returning a
  promise from `onClick`.
- **Data display:** Table (sortable, selectable, pinned first column), Metric, BarList and FileCard.
- **Charts:** Sparkline, LineChart, BarChart and DonutChart, plus a gauge Meter. Line-centric and neutral: series
  differ by line style, marker and fill pattern, never colour. Each has a title, legend, axis titles with units,
  written values and a hidden data table; LineChart reads point by point from the keyboard. No chart library.
- **Specialised inputs:** Slider (plain, or `kind="contained"` with the label and value inside a hatched track),
  TagInput, OtpInput (one real input under the boxes, so paste and autofill work), DatePicker (a calendar grid
  that hangs under its button, or rises from the bottom on phones), FileUpload and ImageUpload. Every value is
  written out, and every refused value says why.
- **Chat:** ChatThread, ChatMessage and ChatInput. AI messages carry the AiLabel and their sources; the person's
  messages sit on the right and the assistant's on the left, and the send button turns into Stop while an answer is written.
- **Chatbot patterns:** a new "AI · Chatbot" group in the docs with five patterns, each a recipe, rules and a
  scripted simulation that plays without a model: Streaming, Response refinement, Chat artifacts, Follow-up
  chips, and Interrupt and resume. ChatMessage gains `status` and a caret while `pending`; ChatSuggestions is new.
- **More chatbot patterns:** Thread branching, Regeneration carousel, Repair contract and Memory scope toggle.
  The new `Pager` steps through versions with a written count, "2 / 3".
- **Organising chats:** five more chatbot patterns: Conversation history search, Message pinning, Conversation
  tags and labels, Export conversation (real Markdown and JSON files) and Conversation templates. ChatMessage
  gains `id`, so a control can jump to a message. All fourteen chatbot patterns are now in.
- **Agent patterns:** a new "AI · Agents" group in the docs, starting with five patterns: Tool use, Autonomy
  budgets, Human in the loop, Suggest / ask first / act, and Per-action autonomy. The new `RunLog` lists an
  agent's steps with each state written out and what each tool was asked and gave back. Rule 8 now reads "AI never
  decides alone": an agent acts only inside limits a person set.
- **Before an agent acts:** five more agent patterns: Pre-task cost estimate, Sandbox preview, Blast radius,
  Reversibility marking and Time-delayed execution. All built from existing components.
- **While an agent runs:** five more: Autonomous mode display, Ambient presence, Escalation thresholds,
  Checkpoints and restore, and Agent orchestration. The new `AgentStatus` says what an agent is doing in a word,
  as a bar on the page or a chip in a header.
- **When an agent goes wrong or hands over:** five more: Error recovery strategies, Self-correction, Human
  handoff, Context portability and Memory management. ChatMessage gains `kind="colleague"` for another person
  in the conversation. The AiLabel now has a hairline border.
- **Building and running agents:** the last seven agent patterns: Workflow builder, Conditional logic and
  branching, Scheduled tasks, Multi-step forms with AI, Agent performance metrics, Agent versioning and Agent
  marketplace. The new `Flow` draws a workflow as a chain of boxes that splits at each condition. All 27 agent
  patterns are now in.
- **Checks:** the browser checks run against a built copy of the docs, which halves their time.
- **Built for agents to build from:** `decision-map.md` lists every component by the job it does, generated from
  the manifests, with a "Not built" list. `NewPart` labels a part built because no component fit, with its job
  and why, and `npm run new-parts` lists them for review. New lint rules: `legend/known-token` (a made-up token
  name fails), `legend/no-unlabelled-part` and `legend/new-part-needs-label`. Rule 13 is new. A component's own
  CSS variable now starts with `--_`, so the `--lgd-` prefix means a token.
- **Agent test:** six agents built the same screen, three from `AGENTS.md` and three from the component source
  alone; the brief, scorer and results are in `agent-test/`. What it found is fixed: a new `CodeBlock` (every
  build had made its own), RadioGroup now says when to start with nothing chosen, rule 5 says an open sheet is
  its own view, and `legend/no-unlabelled-part` follows helper components.
- **Input patterns:** a new "AI · Inputs" group in the docs, starting with the composer: Tool switching, Multimodal
  input, Context chip management, Prompt starters and Smart autocomplete. New `Menu` (a button that opens a list
  of actions or choices) and `Kbd` (a keyboard key). ChatInput gains `attachments`, and `completion`: faint text
  at the caret that Tab accepts.
- **Typing shortcuts:** four more input patterns: Slash commands, Context mentions, Predictive type and Command
  bar. New `CommandBar`, a search box in a dialog that finds any place or action. ChatInput gains `suggestions`,
  a list above the text that the arrow keys move through while focus stays in the box.
- **Shaping the text:** four more input patterns, all from existing components: Magic edit, AI context menu,
  Tone sliders and Persona selector.
- **Other ways in:** the last five input patterns: Input mode toggle, Voice input, Gesture input, File upload with
  AI preview and Batch input processing. The new `SketchPad` is an area to draw on, for signatures and marking
  up, with a required other way in for the keyboard. Voice is simulated: no microphone is used. All eighteen
  input patterns are now in.
- **Slashed divider:** `Divider` gains `kind="slashed"`, an 8px strip of diagonal slashes for a more technical
  break, horizontal or vertical.
- **Navigation and feedback:** TopNav, TreeView, Steps, Notification, NotificationList and StatusSheet. Tabs
  gains `kind="contained"`; Meter gains `shape="ring"`.
- **Display type:** Saira Semi Condensed for page titles (28/32) and the new `Hero` banner (40px, 64px from
  tablet up, in capitals), with `DitherBackdrop`, a dependency-free WebGL pixel swirl in neutral tokens.
- **Writing and motion:** two short guides, `writing.md` (voice, one name for one thing, buttons, states, numbers
  and dates) and `motion.md` (the three things that may move, and what never does), each with a docs page under
  Foundations. Two new checks: `legend/vague-label` rejects a button that only says "OK" or "Submit", and
  `legend/motion-tokens` rejects a raw time in a transition or animation. A new `duration.loop` token sets the
  speed of every spinner and caret.
- **Docs:** left navigation, and one page per component with a playground and controls.
- **Patterns:** AI suggestion with evidence, ownership hand-off, severity review, confirm or undo, partial
  failure, empty and done states.
- **Agent layer:** `AGENTS.md`, `llms.txt`, a generated manifest per component, `eslint-plugin-legend`
  (ESLint and Stylelint rules), and `npx legend-ui add`.
- **Checks:** contrast, accessibility (axe-core), spacing, focus, generated files and lint, all under
  `npm run check`.
- **Proof:** the ownership flow rebuilt on Legend UI alone, in `docs/src/proof`.
