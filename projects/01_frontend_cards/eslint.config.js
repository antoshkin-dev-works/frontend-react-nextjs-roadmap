// Flat config: у проекта свой package.json с "type": "module", поэтому здесь
// обычный .js (в корне репозитория — .mjs).
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // Правила React: хуки и чистота компонентов (react.dev → Rules of React)
  reactHooks.configs.flat.recommended,
  {
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Принцип 4 ROADMAP: без any в собственном коде
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  // Конфиг Vite работает в Node, а не в браузере
  {
    files: ['vite.config.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
);
