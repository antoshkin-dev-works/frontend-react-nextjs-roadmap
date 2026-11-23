// Flat config: у блока свой package.json с "type": "module", поэтому здесь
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
  // В нерешённом task-файле параметры заглушек ещё не используются
  // (// YOUR CODE HERE) — это бэклог, а не ошибка: warn видно, но
  // npm run lint и CI не падают. Как в корне репозитория.
  {
    files: ['**/*.task.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
  // Практика ассессмента — тот же бэклог: параметры заглушек ждут решения
  // шага.
  {
    files: ['catalog-fetch.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
  // Учебный API и конфиг Vite работают в Node, а не в браузере
  {
    files: ['vite.config.ts', 'api-server.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
);
