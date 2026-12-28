// Flat config ESLint 9+. Расширение .mjs, потому что корневой package.json
// намеренно без "type": "module" (файлы 1.3–1.5 — CommonJS).
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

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
      // Точные имена: глоб 1.1* зацепил бы и будущие блоки 1.10–1.15.
      '01_junior/1.1_html5_semantics_a11y/',
      '01_junior/1.1-1.6_fasttrack/',
      '01_junior/1.2_css3_flexbox_grid/',
      '01_junior/1.3_javascript_basics/',
      '01_junior/1.4_js_data_structures_closures/',
      '01_junior/1.5_async_javascript/',
      '01_junior/1.6_dom_api_browser/',
      // Vite-проекты со своим конфигом и своим npm run lint
      '01_junior/1.7_tools_git_workflow/playground/',
      '01_junior/1.9_react_basics/',
      '01_junior/1.10_react_hooks/',
      '01_junior/1.11_forms_validation/',
      '01_junior/1.12_rest_api/',
      '01_junior/1.13_routing/',
      '01_junior/1.14_testing_basics/',
      '01_junior/1.15_web_security_basics/',
      // Vite-проекты Middle (02_middle): свой конфиг и свой npm run lint
      '02_middle/2.1_typescript_advanced/',
      // Pet-проекты со своим конфигом и своим npm run lint
      'projects/',
    ],
  },
  js.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
  // С Блока 1.8: typescript-eslint только для .ts — глобально он заменил бы
  // правила и для .js-файлов. recommended включает no-explicit-any: error
  // (STYLE_GUIDE.md → «без any в собственном коде»).
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['**/*.ts'],
  })),
  // В нерешённом task-файле параметры функций-заглушек ещё не используются
  // (// YOUR CODE HERE) — это не ошибка, а бэклог. warn видно, но
  // npm run lint и CI не падают. Для .ts то же правило в версии
  // typescript-eslint — поэтому блок стоит после его конфига.
  {
    files: ['**/*.task.js'],
    rules: {
      'no-unused-vars': 'warn',
    },
  },
  // Тренажёры (practice/**/*.drill.js): исходные данные заготовлены под
  // решение менти, поэтому до решения они «не используются», а let-заготовки
  // ещё не присвоены. Та же логика, что у task-файлов: warn, не error.
  {
    files: ['**/*.drill.js'],
    rules: {
      'no-unused-vars': 'warn',
      'no-unassigned-vars': 'warn',
    },
  },
  // То же для TS-тренажёров: заготовки используют параметры только после
  // решения, поэтому до него — warn, а не error.
  {
    files: ['**/*.drill.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
  {
    files: ['**/*.task.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
];
