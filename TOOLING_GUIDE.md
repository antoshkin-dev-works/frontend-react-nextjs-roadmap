# 🛠️ TOOLING GUIDE

Точные команды проверки кода. Тулчейн настроен в Блоке 1.7; где что лежит и
почему — ROADMAP.md → Часть 0 → naming convention (решение 2026-09-30).

## Где живёт тулчейн

- **Корень репо** — `package.json` без `"type": "module"`: Prettier, ESLint,
  TypeScript на весь репозиторий. Закрытые блоки 1.1–1.6 исключены из обоих
  (см. `.prettierignore` и `eslint.config.mjs` — там же причина).
- **`01_junior/1.7_tools_git_workflow/playground/`** — Vite + TypeScript со
  своим `package.json`, `tsconfig.json` (strict) и `eslint.config.js`.

Первый запуск после клонирования: `npm install` в корне и в `playground/`.

## Проверка перед коммитом

```bash
# корень репо
npm run format:check   # prettier --check . (починить: npm run format)
npm run lint           # eslint .

# playground/
npm run lint           # eslint . (typescript-eslint, без any)
npm run typecheck      # tsc — типы в strict mode
npm run build          # tsc && vite build — прод-сборка собирается
npm run dev            # визуальная проверка перед PR
```

Эти же проверки гоняет CI на каждом PR в `main` —
`.github/workflows/tooling.yml`. Тесты (Vitest, RTL, Playwright) добавятся
с Блока 2.9.

## Самопроверка перед коммитом

Три пункта из «Повторяющихся ошибок» `SKILLS.md`:

1. Сверить вывод с ожидаемым посимвольно, а не «похоже».
2. Прогнать на данных, отличных от тестовых из условия.
3. Править только то место, на которое указали.

## Блок 1.8: запуск `.ts` без сборщика

Node ≥ 22.18 / 24 исполняет `.ts` напрямую, стирая типы:
`node 01_basic_types.demo.ts`. Ограничения:

- `enum`, `namespace`, parameter properties в конструкторе — нужен флаг
  `--experimental-transform-types` (или не использовать их).
- Импорты между файлами — с расширением: `import { x } from './a.ts'`.
- `node` **не проверяет типы** — ошибку типа он молча пропустит. Проверка —
  `npx tsc -p 01_junior/1.8_typescript_basics` (`tsconfig.json` блока:
  `strict`, `noEmit`, `erasableSyntaxOnly` — тот же код, что понимает `node`).
- `npm run lint` в корне линтит `.ts` через typescript-eslint (`no-explicit-any`).
- Корневой TypeScript — `~6.0.2`, как в playground: typescript-eslint 8.x
  пока не поддерживает TypeScript 7.
- `tsc` блока 1.8 в CI нет: в нерешённых task-файлах ошибки типов — это и
  есть задания. «Задание решено» = `tsc` по папке без ошибок.
