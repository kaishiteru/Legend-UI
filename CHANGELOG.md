# Changelog

## 0.1.0 (unreleased)

First release.

- **Tokens:** colour (dark and light), space, radius, size, type, shadow and duration in
  `tokens/legend.tokens.json`, built to CSS variables, a TypeScript object and flat JSON.
- **Components:** Button, Badge, AiLabel, Card, Page, PageHead, Section, RowList, Row, LeadList, LeadRow,
  Segments, Tabs, TabPanel, Sheet, Toast, ConfirmSheet, Field, TextArea, Checkbox, SelectionBar, Meter,
  Tooltip, Avatar, Note, StatusTile, TileGroup.
- **Patterns:** AI suggestion with evidence, ownership hand-off, severity review, confirm or undo, partial
  failure, empty and done states.
- **Agent layer:** `AGENTS.md`, `llms.txt`, a generated manifest per component, `eslint-plugin-legend`
  (ESLint and Stylelint rules), and `npx legend-ui add`.
- **Checks:** contrast, accessibility (axe-core), spacing, focus, generated files and lint, all under
  `npm run check`.
- **Proof:** the ownership flow rebuilt on Legend UI alone, in `docs/src/proof`.
