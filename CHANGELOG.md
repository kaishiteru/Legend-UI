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
- **Slashed divider:** `Divider` gains `kind="slashed"`, an 8px strip of diagonal slashes for a more technical
  break, horizontal or vertical.
- **Navigation and feedback:** TopNav, TreeView, Steps, Notification, NotificationList and StatusSheet. Tabs
  gains `kind="contained"`; Meter gains `shape="ring"`.
- **Display type:** Saira Semi Condensed for page titles (28/32) and the new `Hero` banner (40px, 64px from
  tablet up, in capitals), with `DitherBackdrop`, a dependency-free WebGL pixel swirl in neutral tokens.
- **Docs:** left navigation, and one page per component with a playground and controls.
- **Patterns:** AI suggestion with evidence, ownership hand-off, severity review, confirm or undo, partial
  failure, empty and done states.
- **Agent layer:** `AGENTS.md`, `llms.txt`, a generated manifest per component, `eslint-plugin-legend`
  (ESLint and Stylelint rules), and `npx legend-ui add`.
- **Checks:** contrast, accessibility (axe-core), spacing, focus, generated files and lint, all under
  `npm run check`.
- **Proof:** the ownership flow rebuilt on Legend UI alone, in `docs/src/proof`.
