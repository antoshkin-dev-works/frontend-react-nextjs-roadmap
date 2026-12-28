# S02 — Тренажёр «Фронтенд-карточек»: план

**Ветка:** `project/junior-frontend-cards` (продолжена после PR #63) · **Статус спринта:** In progress
**ТЗ:** [brief.md](brief.md) · **Прототип:** `01_junior/cards/trainer.html`
**Срок:** 22–28 декабря 2026 (7 дней). **Общий дедлайн MVP:** 28 декабря 2026.

## Цель спринта

Ядро тренажёра «Фронтенд-карточек» на React + TypeScript (strict): роутинг,
реальные 59 карточек из md-колод, взвешенный повтор, прогресс в `localStorage`,
фильтр в URL, клавиатура, тёмная тема, адаптив и тесты.

## Бэклог

| ID | Задача | SP | Исполнитель | Зависит от | Статус |
| --- | --- | --- | --- | --- | --- |
| S02-T01 | Роутинг, каркас маршрутов и страница 404 | 3 | Лид | — | Done |
| S02-T02 | Данные: парсер md-колод и unit-тесты | 3 | Junior | T01 | Done |
| S02-T03 | Компонент Markdown для вопроса и ответа | 2 | Лид | T01 | Done |
| S02-T04 | Логика повторения: веса, выбор, история + unit-тесты | 5 | Junior | T02 | Done |
| S02-T05 | Хранение прогресса в `localStorage` + unit-тесты | 3 | Junior | T02 | Done |
| S02-T06 | Экран тренажёра: колоды, прогресс, карточка, управление, клавиатура | 5 | Лид | T01, T03, T04, T05 | Done |
| S02-T07 | Компонентные RTL-тесты тренажёра | 3 | Junior | T06 | Done |
| S02-T08 | Переходы с лендинга в тренажёр и ссылки | 2 | Лид | T01, T02 | Done |
| S02-T09 | Интеграция, README, приёмка и PR S02 | 2 | Лид | T06–T08 | In progress |
| S02-T10 | Редизайн лендинга и тренажёра по референсам | 8 | Лид | T06, T08 | Done |
| S02-T11 | Мобильное меню лендинга по референсам | 3 | Junior | T10 | Done |

Статусы: `To do` → `In progress` → `Review` → `Done`; `Blocked` — всегда с
причиной в журнале.

**Итого:** 39 SP (лид — 22, junior — 17); T10 и T11 добавлены в ходе
спринта по просьбе заказчика.

## Порядок выполнения

С учётом зависимостей и правила «один писатель в рабочем дереве»:

1. S02-T01 — роутинг и 404 (лид, 3 SP).
2. S02-T02 — парсер md-колод и unit-тесты (junior, 3 SP) и S02-T03 — Markdown
   (лид, 2 SP) — параллельно, если дерево не пересекается по файлам.
3. S02-T04 — логика повторения (junior, 5 SP) и S02-T05 — `localStorage`
   (junior, 3 SP).
4. S02-T06 — экран тренажёра (лид, 5 SP).
5. S02-T07 — компонентные тесты тренажёра (junior, 3 SP).
6. S02-T08 — переходы с лендинга (лид, 2 SP).
7. S02-T09 — интеграция, README, приёмка и PR (лид, 2 SP).

## Правила спринта

- **Срок:** 22–28 декабря 2026. Если к середине спринта видно отставание, лид
  забирает часть задач junior'а или срезает необязательные детали; новые находки
  вне цели — в кандидаты (в журнал), а не в спринт.
- **Один писатель в рабочем дереве.** Перед стартом задачи дерево чистое:
  незаконченную работу junior коммитит или убирает в stash.
- **Junior пишет код своих задач сам.** Лид не реализует задачи junior'а:
  комментирует и ревьюит. Если junior застрял или не понимает — лид быстро
  объясняет и даёт готовое решение/подход, чтобы не тормозить срок; это
  отмечается в журнале.
- **Одна задача — один коммит** (доработки по ревью — отдельными коммитами),
  в футере `Refs: S02-TNN`; сообщения по конвенции репозитория (`/commit`).
  Документы спринта — `docs(sprint): …`.
- **Definition of Ready:** цель, проверяемые критерии приёмки, исполнитель,
  оценка, затрагиваемые файлы, зависимости закрыты.
- **Definition of Done** (как в S01): критерии приёмки выполнены; `npm run lint`,
  `npm run typecheck`, `npm run test:run`, `npm run build` в
  `projects/01_frontend_cards` зелёные; корневой `npm run format:check` чистый;
  TypeScript strict без `any`; комментарии на русском; BEM и нативный CSS; ревью
  Approve; для UI — визуальная проверка пользователем; статус Done и галочки
  критериев в карточке обновляются вместе, с указанием доказательства.
- **Проверки до выдачи:** шаги для пользователя сверяются с прототипом и
  прогоняются лидом (или самим junior'ом по задаче); к каждому «готово» —
  доказательство (команда и вывод, тест, замер).
- **Git:** ветка спринта `project/junior-frontend-cards-s02`; один PR в `main` в
  конце спринта (merge-коммит). Пушит и открывает PR пользователь. Демо и ретро
  спринта не проводим (решение пользователя 2026-12-21).
- **ТЗ не редактируется** — статусы, решения и находки ведутся здесь.

## Риски и допущения

- **Пересечение CSS-классов с лендингом.** В `trainer.css` блоки `.header`,
  `.footer`, `.decks`, `.progress`, `.card`, `.controls`; часть из них уже есть
  в S01 (`.header`, `.footer`, `.decks__list`, `.decks__item`). В тренажёре
  блоки получают свои имена (префикс `trainer-`), CSS переносится 1:1 по
  значениям; общие утилиты — из `src/styles/`. Проверка — визуальное сравнение
  с прототипом и точечные RTL-проверки классов.
- **Md-файлы лежат вне корня Vite-проекта** (`01_junior/cards/`). Импорт через
  `?raw` (`import.meta.glob`) проверяется на dev, build и в Vitest; если dev-сервер
  не отдаёт файлы вне корня — в `vite.config.ts` добавляется `server.fs.allow`
  на корень репозитория. Запасной вариант — скрипт генерации TS-модуля из md,
  но по умолчанию md — единственный источник истины.
- **Markdown:** `marked` из прототипа вставляет HTML-строки; в React берём
  `react-markdown` + `remark-gfm` (рендер в элементы, raw HTML выключен) —
  без `dangerouslySetInnerHTML` (тема 1.15).
- **Взвешенный случайный выбор** тестируется с подменяемым `Math.random`:
  функция `pickNext` принимает `random` параметром.
- **jsdom не проверяет вёрстку и скролл:** адаптив, прокрутку к ответу и фокус
  в браузере принимает пользователь (как в S01).
- **Шрифты** Google Fonts требуют сети; без сети — системный фолбэк прототипа.

## Вне scope

- Форма создания/правки карточки (1.11) и REST API (1.12) — S03.
- Маршрут карточки по ID — кандидат в S03.
- Переключатель темы в интерфейсе (светлая / тёмная / как в системе) с
  сохранением выбора в `localStorage` — кандидат в S03 (просьба пользователя
  2026-12-28): стили уже готовы, `data-theme` поддержан в `tokens.css`, в S02
  тема только по системному `prefers-color-scheme`, как в прототипе.
- Деплой, публикация, i18n, `CHANGELOG.md`, `DESIGN.md`.
- Правка контента md-колод.

## Журнал

- 2026-12-21 — S01 смержен в `main` (PR #61); ветка S02
  `project/junior-frontend-cards-s02` ответвлена от `main`. Заказчик утвердил
  скоуп S02 — ядро тренажёра (форма и REST API — вне MVP, S03); план S02
  утверждён, старт S02-T01.
- 2026-12-21 — S02-T01 → Done: `react-router@^8.5.5`, `BrowserRouter` в
  `main.tsx`, маршруты `/`, `/trainer` → `/trainer/all`, `/trainer/:deckId`
  (заглушка `TrainerPage`), `*` → `NotFoundPage`; тесты маршрутов в
  `App.test.tsx` (46 passed); lint, typecheck, build, format:check зелёные.
- 2026-12-21 — S02-T02 → Done (junior): `src/data/cards/` — `parseDeck` +
  `import.meta.glob` с `?raw` по 11 md-колодам, `cards: Card[]` (59 штук);
  unit-тесты `parseDeck.test.ts` (5) и `cards.test.ts` (5), всего 56 passed;
  lint, typecheck, build, format:check зелёные. Ревью в 3 раунда: глубина
  пути glob (ошибка была и в карточке — исправлена), `deck.id` в тесте,
  опечатка в шаблоне glob, CRLF → LF (формат и комментарий поправил лид по
  просьбе junior'а).
- 2026-12-21 — S02-T03 → Done: `react-markdown@^10.1.0` + `remark-gfm@^4.0.1`,
  `Markdown` (`block`/`inline`, класс `markdown` + `className`, без
  `dangerouslySetInnerHTML`/`rehype-raw`), 4 теста (GFM, XSS, inline,
  className), всего 60 passed; lint, typecheck, build, format:check зелёные.
- 2026-12-22 — S02-T04 → Done (junior): `src/trainer/types.ts` (`Grade`,
  `Status`, `Weights`), `weights.ts` (`weightOf`, `statusOf`, `gradeWeight`,
  `deckCards`, `countKnown`, `isLearned`, `pool`, `pickNext` с параметром
  `random`, `nextDeck`), `history.ts` (`applyGrade`, `undoGrade`, лимит 20);
  тесты `weights.test.ts` (16) и `history.test.ts` (8), всего 84 passed;
  lint, typecheck, build, format:check зелёные. Ревью в 3 раунда: хелпер
  `card` клал в `id` колоду, затем константу `'a'`; не было
  `history.test.ts`; CRLF → LF во всех файлах `src/trainer/`.
- 2026-12-23 — S02-T05 → Done (junior): `src/storage/progress.ts`
  (`PROGRESS_KEY = 'fe-cards:v1'`, `DEFAULT_PROGRESS`, `loadProgress`,
  `saveProgress`, `clearProgress`), тесты `progress.test.ts` (15), всего
  99 passed; lint, typecheck, build, format:check зелёные. Ревью в 1 раунд:
  замечаний по коду тестов нет; CRLF → LF в `progress.ts` и
  `progress.test.ts` — поправил лид.
- 2026-12-23 — S02-T06 → Done (лид): `TrainerPage` + компоненты
  `src/components/Trainer/` (`TrainerHeader`, `TrainerDecks`,
  `TrainerProgress`, `TrainerCard`, `TrainerControls`, `TrainerFooter`),
  стили из `trainer.css` с префиксом `trainer-`, токены `--track` и
  `--again-bg` в `tokens.css`; smoke-тесты `TrainerPage.test.tsx` (5) и
  обновлённые тесты маршрутов, всего 105 passed; lint, typecheck, build,
  format:check зелёные. В браузере (Playwright) сверены рендер и стили с
  прототипом; найдено и исправлено: порядок импорта стилей в `main.tsx`
  давал `.button` из utilities перебить кнопки и чипы тренажёра. Сборка
  предупреждает о чанке >500 kB (карточки и react-markdown в главном
  бандле) — кандидат в T09.
- 2026-12-23 — S02-T10 → In progress (лид): новый редизайн проекта по
  референсам `tasks/references/mockup-01…06` (лендинг и тренажёр, 1440/768/
  390), пиксель-в-пиксель; одна задача на весь редизайн, отдельные задачи
  на секции не создаются.
- 2026-12-23 — S02-T10 → Done (лид): редизайн лендинга и тренажёра по
  референсам 01–06, телефон из `mobile-phone.png`; границы секций и высоты
  сведены с макетами на 1440 (5300 из 5302), 768 (6395 из 6394) и 390
  (7229 из 7230); 103 passed, lint/typecheck/build/format:check зелёные.
- 2026-12-23 — S02-T11 → To do (junior): мобильное меню по референсам
  `mobile-menu-closed/open/active.png`; в карточке пошаговый план для
  джуна — компонент, бургер, оверлей, активный пункт через
  `IntersectionObserver`, фокус и `Escape`, блокировка прокрутки, тесты.
- 2026-12-25 — S02-T07 → In progress (junior): порядок сдвинут — сначала
  T07, затем T11. Карточка T07 поправлена: `TrainerPage.test.tsx` уже есть
  (5 smoke-тестов лида из T06/T10), задача — дописать сценарии; ветка
  `project/junior-frontend-cards`, базовый прогон 103 теста.
- 2026-12-25 — S02-T07 → Done (junior): 19 новых RTL-сценариев в
  `TrainerPage.test.tsx` (ответ и оценки, шапка, `onlyAgain`, итог колоды,
  «Назад», сброс с таймером, клавиатура, сохранение после `unmount`), всего
  122 passed; lint, typecheck, build, format:check зелёные. Ревью в 2 раунда:
  хуки `beforeEach`/`afterEach` протекали в новые `describe`; `userEvent` +
  fake timers виснет — тест таймера переведён на `fireEvent` + `act`; карточка
  переписана под экран после редизайна T10.
- 2026-12-25 — S02-T08 → In progress (лид): переходы лендинга в тренажёр
  (`Link` в колодах, шапке, hero, призыве, подвале) и resume-подсказка из
  прототипа; карточка сверена с экраном после T10 (класс `.header__cta`,
  ссылки колонки «Тренажёр» в подвале).
- 2026-12-25 — S02-T08 → Done (лид): колоды, шапка, hero, призыв и подвал
  ведут на `/trainer/all` и `/trainer/:id`, hover/focus у `.decks__link`;
  resume-подсказка в hero (`loadProgress`, «Продолжить тренировку», «В «Знаю»
  уже N карточек»); `Hero.test.tsx` (4), обновлены `Decks.test.tsx` и
  `App.test.tsx`, всего 128 passed; lint, typecheck, build, format:check
  зелёные; проверено в браузере (ссылки, hover, resume, переход на
  `/trainer/all`).
- 2026-12-25 — S02-T11 → In progress (junior): мобильное меню лендинга по
  референсам `mobile-menu-closed/open/active.png`.
- 2026-12-28 — S02-T11 → Done (junior): активный пункт через
  `IntersectionObserver`, `handleNavigate` (закрытие меню, прокрутка к
  секции, `#` в адресе), возврат фокуса на бургер; шаг 6 (тесты) по просьбе
  junior'а сделал ментор — `Header.test.tsx`, 9 сценариев с заглушкой
  `IntersectionObserver`, всего 137 passed; lint, typecheck, build,
  format:check зелёные; шаг 7 (браузер 390×844, 768, 1440) проверен
  пользователем.
- 2026-12-28 — S02-T09 → In progress (лид): интеграция, README, приёмка и
  PR S02. Маршруты пройдены на dev-сервере (Playwright, консоль чистая),
  README проекта обновлён, `acceptance.md` и `pr-draft.md` S02 готовы;
  ожидает визуальной приёмки пользователем.
