# Блок 1.3. JavaScript: основы

**Длительность:** 3 недели

## Темы
- Типы данных, операторы
- Условия, циклы
- Функции (объявления/выражения/стрелочные)
- ES-модули: `import`/`export`, именованный vs default, циклические зависимости,
  `<script type="module">` — *доп. после ассессмента*

## Файлы (план)
- `01_types_and_operators.demo.js`
- `02_types_and_operators.task.js`
- `03_control_flow.demo.js`
- `04_control_flow.task.js`
- `05_functions.demo.js`
- `06_functions.task.js`
- `07_modules.demo.js`
- `08_modules.task.js`
- `07_modules/` — модули-фикстуры к demo, между которыми происходит
  `import`/`export` (`math.js`, `config.js`, `index.js` — бочка,
  `user.js` + `orders.js` — цикл).
- `08_modules/` — фикстуры к практике, часть из них дописывает сам менти
  (`strings.js`, `numbers.js`, `counter.js`, `index.js` — бочка,
  `session.js` + `logger.js` — сломанный цикл для задания 10).
  Фикстуры — не отдельные темы, поэтому без сквозной нумерации `NN_`.
- `index.html` — стенд для темы 07–08.

> Темы 1–3 запускаются через `node NN_файл.js`. Тема 4 — нет: `import`/`export`
> живут только внутри `<script type="module">`, а без `package.json` node
> прочитает `.js` как CommonJS. Нужен `index.html` и локальный сервер
> (`npx serve .`) — по `file://` браузер блокирует модули из-за CORS.

> Тема 07–08 добавлена аудитом программы 2026-09-08, уже после фаст-трек-ассессмента:
> без модулей не объясняются ни сборка Vite (Блок 1.7), ни импорты компонентов React
> (Блок 1.9). Блочный `[x]` в ROADMAP сохранён — см. ROADMAP.md → Часть 0 → «Темы,
> добавленные после закрытия блока».

> Расширение `.js`, не `.tsx` — этот блок идёт до TypeScript (Блок 1.8) и до
> React (Блок 1.9). См. ROADMAP.md → Часть 0 → naming convention.

## Ассессмент
Часть единого фаст-трек ассессмента на Блоки 1.1–1.6 — см.
`assessments/ASSESSMENT_Blocks_1_1-1_6.md`. Практическая часть — в
`01_junior/1.1-1.6_fasttrack/`, не в этой папке.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-2-уровень-junior-0--junior-ориентир-57-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
