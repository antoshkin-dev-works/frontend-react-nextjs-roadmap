// Flat config ESLint 9+. Расширение .mjs, потому что корневой package.json
// намеренно без "type": "module" (файлы 1.3–1.5 — CommonJS).
import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules/',
      'dist/',
      '.claude/',
      // Закрытые блоки 1.1–1.6: demo/task-файлы нарочно содержат код, который
      // линтер считает ошибкой (NaN === NaN, null == 0, необъявленная
      // переменная для демонстрации ReferenceError). Править учебный код под
      // линтер нельзя, а отключать ради него правила — ослепить линтер для
      // нового кода. Линт действует с Блока 1.7.
      // Точные имена: глоб 1.1* зацепил бы и будущие блоки 1.10–1.13.
      '01_junior/1.1_html5_semantics_a11y/',
      '01_junior/1.1-1.6_fasttrack/',
      '01_junior/1.2_css3_flexbox_grid/',
      '01_junior/1.3_javascript_basics/',
      '01_junior/1.4_js_data_structures_closures/',
      '01_junior/1.5_async_javascript/',
      '01_junior/1.6_dom_api_browser/',
      // Vite-проект со своим конфигом и своим npm run lint
      '01_junior/1.7_tools_git_workflow/playground/',
    ],
  },
  js.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
  // В нерешённом task-файле параметры функций-заглушек ещё не используются
  // (// YOUR CODE HERE) — это не ошибка, а бэклог. warn видно, но
  // npm run lint и CI не падают.
  {
    files: ['**/*.task.js', '**/*.task.ts'],
    rules: {
      'no-unused-vars': 'warn',
    },
  },
];
