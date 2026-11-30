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
