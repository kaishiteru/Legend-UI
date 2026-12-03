import plugins, { recommended } from './packages/lint/stylelint.js';

export default {
  plugins,
  rules: recommended,
  // Generated token output holds the raw values by design.
  ignoreFiles: ['**/dist/**', '**/node_modules/**', 'packages/core/tokens.css', 'packages/cli/registry/**', 'agent-test/runs/**'],
};
