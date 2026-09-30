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
      '01_junior/1.1*/',
      '01_junior/1.2*/',
      '01_junior/1.3*/',
      '01_junior/1.4*/',
      '01_junior/1.5*/',
      '01_junior/1.6*/',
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
];
