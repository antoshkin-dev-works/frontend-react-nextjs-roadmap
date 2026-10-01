# 🎨 STYLE GUIDE

Конвенции кода курса. Форматирование и линт настроены в Блоке 1.7, правила
TypeScript уточняются в Блоке 1.8 (TypeScript: основы).

## TypeScript

- `strict: true` в `tsconfig.json` с первого дня — см. Часть 1 ROADMAP.md,
  принцип 5.
- Без `any` в собственном коде — правило ESLint
  `@typescript-eslint/no-explicit-any: error` (в корне для `.ts` и в playground).

## Naming conventions

- Переменные и функции — `camelCase`; константы-настройки уровня модуля —
  `UPPER_SNAKE_CASE` (`const STORAGE_KEY = 'app:settings'`).
- Классы, типы, интерфейсы, React-компоненты — `PascalCase`.
- Хуки — `useXxx` (с Блока 1.10).
- Булевы — с глаголом-вопросом: `isOpen`, `hasError`, `canSubmit`.
- Файлы demo/task — Часть 0 ROADMAP.md → naming convention
  (`NN_topic.demo.ts`, `NN_topic.task.ts`).

## Prettier

Конфиг — `.prettierrc.json` в корне:

- одинарные кавычки, trailing commas везде, `printWidth` 80 (по умолчанию —
  из 80–120 дал наименьший diff по уже написанному коду), точки с запятой,
  отступ 2 пробела, LF.
- Не форматируются: Markdown, закрытые блоки 1.1–1.6 (комментарии с
  ожидаемым выводом там выровнены в колонку намеренно), `.claude/`.

Форматирование при сохранении включено в `.vscode/settings.json`.

## ESLint

- Корень: `eslint.config.mjs` — `@eslint/js` recommended; для `.ts` (с
  Блока 1.8) плюс `typescript-eslint` recommended.
- Playground: `eslint.config.js` — плюс `typescript-eslint` recommended.
- Форматирование — забота Prettier, в ESLint правил стиля нет.
- Код под линтер не «подгоняется» отключением правил в строке
  (`// eslint-disable-next-line`) без комментария, почему.
