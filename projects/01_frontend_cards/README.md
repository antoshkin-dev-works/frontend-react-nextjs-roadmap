# Фронтенд-карточки

Учебное приложение для повторения фронтенда по карточкам (активное
вспоминание: вопрос → ответ → «знаю / повторить»). Junior-этап pet-проекта
курса (см. `ROADMAP.md` → «Pet-проект: учебное приложение»), вырастает из
прототипа `01_junior/cards/` — вёрстки и ванильного JS.

Сейчас в проекте — заглавная страница «Фронтенд-карточек» на React +
TypeScript (strict) + Vite: все секции прототипа, адаптив, тёмная тема,
клавиатурная навигация, интерактивная демо-карточка и список колод из данных.

## Основные возможности

Сейчас (заглавная страница):

- skip-link, шапка с навигацией по якорям и подвал;
- hero с интерактивной демо-карточкой: три состояния (вопрос → ответ →
  результат), перенос фокуса между шагами, «Ещё раз»;
- секции «Как проходит тренировка», «Из чего состоит разбор», «Колоды»,
  «Удобно с клавиатуры и с телефона», «Вопросы» (нативные `<details>`) и
  призыв «Открой первую карточку»;
- список колод строится из данных (`src/data/decks.ts`), число карточек
  склоняется через `Intl.PluralRules('ru')` (`src/utils/formatCards.ts`);
- тёмная тема и уменьшенная анимация — через системные настройки
  (`prefers-color-scheme`, `prefers-reduced-motion`);
- unit- и компонентные тесты: данные и склонение, демо-карточка, список
  колод, сборка страницы и якоря.

Планируется по ROADMAP (ещё не реализовано):

- тренажёр и колоды: карточка, ответ, «знаю / повторить», прогресс;
- форма создания и правки карточки с валидацией;
- колоды и прогресс через REST API, состояния загрузки и ошибки;
- роуты: список колод, колода, карточка по ID, фильтры в URL, страница 404;
- тесты: логика повторения — unit, ответ на карточку и загрузка колоды —
  компонентные;
- безопасность: текст карточек без `dangerouslySetInnerHTML`, без секретов в
  бандле.

## Структура проекта

```text
projects/01_frontend_cards/
├── index.html                  # точка входа Vite: шрифты, meta, подключает /src/main.tsx
├── src/
│   ├── main.tsx                # монтирование в #root, StrictMode, импорт базовых стилей
│   ├── App.tsx                 # корневой компонент — рендерит LandingPage
│   ├── App.test.tsx            # smoke лендинга: заголовок, якоря, призыв
│   ├── pages/
│   │   └── LandingPage.tsx     # сборка секций в порядке прототипа
│   ├── components/
│   │   ├── SkipLink/           # ссылка «К содержанию»
│   │   ├── Header/             # шапка с навигацией и CTA
│   │   ├── Hero/               # hero с children-слотом под демо-карточку
│   │   ├── DemoCard/           # интерактивная демо-карточка + RTL-тесты
│   │   ├── Steps/              # «Как проходит тренировка» (#how)
│   │   ├── Anatomy/            # «Из чего состоит разбор» (#card)
│   │   ├── Decks/              # «Колоды» (#decks) + RTL-тесты
│   │   ├── Comfort/            # клавиатура и телефон (#comfort)
│   │   ├── Faq/                # «Вопросы» на <details> (#faq)
│   │   ├── Invite/             # призыв «Открой первую карточку»
│   │   └── Footer/             # подвал
│   ├── data/
│   │   ├── decks.ts            # 11 колод + «все», totalCards + тесты
│   │   └── demoCard.ts         # данные демо-карточки 1.5-1
│   ├── utils/
│   │   ├── formatCards.ts      # formatCards / formatDecks через PluralRules + тесты
│   ├── styles/
│   │   ├── tokens.css          # цвета, шрифты, тёмная тема
│   │   ├── base.css            # сброс и базовая типографика
│   │   └── utilities.css       # .container, .section, .cta, .markdown, .key, .icon…
│   └── setupTests.ts           # подключение jest-dom для Vitest
├── vite.config.ts              # плагин React, dev-сервер на 5173 (strictPort)
├── tsconfig.json               # проверка типов кода приложения (браузер)
├── tsconfig.node.json          # проверка типов vite.config.ts (Node)
├── eslint.config.js            # flat-конфиг ESLint для проекта
├── package.json                # скрипты и диапазоны зависимостей
├── package-lock.json           # точные версии всего дерева зависимостей
└── README.md
```

У каждого компонента — своя папка с `.tsx` и `.css`; стили компонентов
подключаются импортом из `.tsx`.

Служебные `node_modules/` и `dist/` создаются локально и в git не попадают
(игнорируются корневым `.gitignore`).

## Используемые технологии

- **React 19** (`react`, `react-dom`) — компоненты, состояние, хуки.
- **TypeScript 6** — `strict: true`, без `any` в собственном коде.
- **Vite 8** + `@vitejs/plugin-react` — dev-сервер и сборка.
- **ESLint 10** (flat config): `@eslint/js`, `typescript-eslint`,
  `eslint-plugin-react-hooks` (правила хуков и чистоты компонентов),
  `@typescript-eslint/no-explicit-any: error`.
- **Prettier** — в корне репозитория (`.prettierrc.json`), проект проверяется
  корневой командой `npm run format:check`.
- **npm** — зависимости ставятся по `package-lock.json`.
- **Vitest + Testing Library** (jsdom, `@testing-library/react`, `jest-dom`,
  `user-event`) — unit- и компонентные тесты.
- **GitHub Actions** — джоба `project-01-frontend-cards` в
  `.github/workflows/tooling.yml`: `npm ci`, `lint`, `typecheck`, `test:run`,
  `build`.

Стилизация — нативный CSS (без Tailwind): CSS3 (Блок 1.2), дальше —
CSS Modules при необходимости.

## Запуск проекта

Нужны Node.js 24 (как в CI) и npm. Команды выполняются в папке проекта:

```bash
cd projects/01_frontend_cards
npm ci          # установить зависимости строго по package-lock.json
npm run dev     # dev-сервер: http://localhost:5173
```

Дополнительно:

```bash
npm run build    # production-сборка в dist/
npm run preview  # посмотреть собранную версию локально
```

## Полезные команды

| Команда (в папке проекта) | Что делает |
|---|---|
| `npm run dev` | dev-сервер Vite на `http://localhost:5173` |
| `npm run build` | production-сборка в `dist/` |
| `npm run preview` | локальный просмотр сборки из `dist/` |
| `npm run lint` | ESLint по проекту |
| `npm run typecheck` | `tsc` для `src/` и `tsconfig.node.json` |
| `npm run test:run` | один прогон тестов Vitest |
| `npm test` | тесты Vitest в watch-режиме |

Корневые команды (из корня репозитория):

| Команда | Что делает |
|---|---|
| `npm run format:check` | проверка форматирования Prettier по всему репо (включая проект) |
| `npm run format` | отформатировать файлы по Prettier |
| `npm run lint` | ESLint корня (папка `projects/` в его ignores — у проекта свой линт) |

## Что важно знать при работе с проектом

- Проект живёт в `projects/`, а не в `practice/`: он входит в гейт перехода
  на Middle (см. `projects/README.md`). После публикации добавляется строкой в
  таблицу `projects/README.md`.
- Dev-сервер закреплён на порту **5173** (`strictPort: true`): если порт
  занят, Vite остановится с ошибкой, а не уйдёт на другой порт.
- TypeScript проверяет два конфига: `tsconfig.json` — код приложения,
  `tsconfig.node.json` — `vite.config.ts`. Оба запускаются `npm run typecheck`.
- `any` запрещён правилом ESLint; правила хуков React включены.
- `package.json` хранит диапазоны версий, `package-lock.json` — точные;
  lock-файл коммитится, установка — через `npm ci`.
- Markdown-файлы репозитория Prettier не форматирует (`.prettierignore`).
- Статус проекта не дублируется в этом README: чек-бокс — в `ROADMAP.md`,
  записи сессий — в `PROGRESS.md`.
- Прототип `01_junior/cards/` (`index.html`, `index.css`, `trainer.html`,
  `trainer.js`, колоды `*.cards.md`) — источник вёрстки и логики для переноса,
  но не часть этого проекта.
- Ссылки CTA и подвала в S01 ведут на демо-карточку (`#demo`): отдельного
  тренажёра в приложении ещё нет.

### Что нужно уточнить

- Публичный адрес репозитория/деплоя — появится при публикации проекта,
  тогда же добавить строку в таблицу `projects/README.md`.
- Источник данных для колод и прогресса: реальный REST API или
  подменяемые данные на первом этапе; формат карточек — переносить
  `*.cards.md` из `01_junior/cards/` или хранить иначе.
- Полный набор возможностей Junior-этапа и порядок задач — декомпозирует
  тимлид по мере работы над проектом.
