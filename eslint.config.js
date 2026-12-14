import tseslint from 'typescript-eslint';
import legend from './packages/lint/index.js';

export default [
  {
    // Generated token output holds the raw values by design; everything else must use tokens.
    // agent-test/runs holds what agents built for the agent test, mistakes included; agent-test/score.mjs scores it.
    ignores: ['**/dist/**', '**/node_modules/**', 'packages/core/tokens.ts', 'packages/core/tokens.js', 'packages/core/tokens.d.ts','packages/cli/registry/**', 'test-results/**', 'agent-test/runs/**'],
  },
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
    },
    ...legend.configs.recommended,
  },
  {
    // The docs site is an app built with the kit, and its own layout classes start with docs-.
    files: ['docs/**'],
    rules: { 'legend/no-unlabelled-part': ['error', { allow: ['docs-'] }] },
  },
  {
    // The lint plugin's own tests are full of the mistakes it is meant to catch.
    files: ['packages/lint/test/**'],
    rules: Object.fromEntries(Object.keys(legend.rules).map((name) => [`legend/${name}`, 'off'])),
  },
];
