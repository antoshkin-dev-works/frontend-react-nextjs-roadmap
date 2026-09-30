// Flat config: у playground свой package.json с "type": "module",
// поэтому здесь обычный .js (в корне репозитория — .mjs).
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Принцип 4 ROADMAP: без any в собственном коде
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
);
