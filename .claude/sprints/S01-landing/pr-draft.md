# Черновик PR — S01: лендинг «Фронтенд-карточек»

**Ветка:** `project/junior-frontend-cards` → `main` (merge-коммит, пушит и
открывает пользователь).

## Заголовок

`feat(project): S01 landing page on React + TypeScript`

## Описание

Главная страница приложения «Фронтенд-карточки» целиком перенесена на
React 19 + TypeScript (strict) + Vite по прототипу `01_junior/cards/index.html`:
все секции, адаптив, тёмная тема, клавиатурная навигация, интерактивная
демо-карточка и колоды из данных, покрыты тестами. Тренажёр, роутинг и
API — вне scope S01.

### Задачи спринта

| ID | Задача | Исполнитель |
| --- | --- | --- |
| S01-T01 | Фундамент стилей и шрифтов | Лид |
| S01-T02 | Тестовая инфраструктура (Vitest + RTL + CI) | Лид |
| S01-T03 | Данные колод, демо-карточки и склонение + unit-тесты | Junior |
| S01-T04 | Header, skip-link, footer | Junior |
| S01-T05 | Hero | Junior |
| S01-T06 | Интерактивная демо-карточка + RTL-тесты | Junior |
| S01-T07 | Секция «Как проходит тренировка» | Лид |
| S01-T08 | Секция «Из чего состоит разбор» | Лид |
| S01-T09 | Секции «Комфорт» и FAQ | Лид |
| S01-T10 | Секция «Колоды» (11 колод + «все») + тест списка | Junior |
| S01-T11 | Призыв и сборка `LandingPage` | Лид |
| S01-T12 | Интеграция и приёмка | Лид |

### Что сделано

- `src/pages/LandingPage.tsx` собирает `SkipLink`, `Header`, `main#main`
  (`Hero` + `DemoCard`, `Steps`, `Anatomy`, `Decks`, `Comfort`, `Faq`,
  `Invite`) и `Footer` в порядке прототипа.
- Данные: 11 колод + «все» (59) в `src/data/decks.ts`, демо-карточка 1.5-1 в
  `src/data/demoCard.ts`; склонение `formatCards` / `formatDecks` через
  `Intl.PluralRules('ru')`.
- Демо-карточка: состояния `question` / `answer` / `result`, перенос фокуса
  (`preventScroll`), «Ещё раз».
- Список колод строится через `.map` с `key`, без ссылок на `trainer.html`
  (CTA ведут на `#demo`).
- Тесты: Vitest + jsdom + RTL + jest-dom + user-event, шаг в CI-джобе
  `project-01-frontend-cards`.

### Проверки

- `npm run lint`, `npm run typecheck`, `npm run test:run` (43), `npm run build`
  в `projects/01_frontend_cards` — зелёные.
- Корневой `npm run format:check` — чистый.
- Визуальная приёмка пользователем — `acceptance.md`.

### Вне scope (кандидаты в бэклог)

- Тренажёр, роутинг, форма карточки, REST API, прогресс и `localStorage` —
  S02+.
