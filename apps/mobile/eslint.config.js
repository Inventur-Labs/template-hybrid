// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    // Resolve the @/ alias from this app's tsconfig, whichever folder ESLint
    // runs from (the pre-commit hook runs it from the repo root).
    settings: {
      'import/resolver': {
        typescript: { project: require.resolve('./tsconfig.json') },
      },
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    // Build configuration runs in Node.js.
    files: ['*.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    ignores: ['dist/**', 'coverage/**', '.expo/**'],
  },
]);
