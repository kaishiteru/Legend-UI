import plugins, { recommended } from './packages/lint/stylelint.js';

export default {
  plugins,
  rules: recommended,
  // Generated token output holds the raw values by design.
  // The base styles are where a theme or mode set part-way down a page takes effect.
  overrides: [{ files: ['packages/core/base.css'], rules: { 'legend/no-theme-selector': null } }],
  ignoreFiles: ['**/dist/**', '**/node_modules/**', 'packages/core/tokens.css', 'packages/cli/registry/**', 'agent-test/runs/**'],
};
