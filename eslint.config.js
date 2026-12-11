import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';

// Catches undefined names (such as a missing import) and unused code before the site is built.
export default [
  { ignores: ['dist/**', 'dist-ssr/**', 'node_modules/**', 'public/**'] },
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { react },
    rules: {
      ...js.configs.recommended.rules,
      'no-undef': 'error',
      // React components used only in JSX count as used.
      'react/jsx-uses-vars': 'error',
      'react/jsx-uses-react': 'error',
      'no-useless-escape': 'off',
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
];
