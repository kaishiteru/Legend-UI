import tseslint from 'typescript-eslint';
import legend from './packages/lint/index.js';

export default [
  {
    // Generated token output holds the raw values by design; everything else must use tokens.
    ignores: ['**/dist/**', '**/node_modules/**', 'packages/core/tokens.ts', 'packages/cli/registry/**', 'test-results/**'],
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
    // The lint plugin's own tests are full of the mistakes it is meant to catch.
    files: ['packages/lint/test/**'],
    rules: Object.fromEntries(Object.keys(legend.rules).map((name) => [`legend/${name}`, 'off'])),
  },
];
