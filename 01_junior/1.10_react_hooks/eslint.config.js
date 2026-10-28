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
  // rules-of-hooks — так же: в task 08 нарушение правил хуков — стартовый
  // код заданий, а задание решено, только когда предупреждений нет.
  {
    files: ['**/*.task.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
    },
  },
  // Практика ассессмента — тот же бэклог: параметры заглушек ждут решения
  // шага. Правила хуков здесь остаются ошибками.
  {
    files: ['shop-hooks.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
);
