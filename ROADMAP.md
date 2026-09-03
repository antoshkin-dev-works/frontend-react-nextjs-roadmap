# 🗺️ Frontend Backend Developer Roadmap: React / Next.js / TypeScript

> От 0 до Senior Frontend Developer на современном стеке **React + Next.js + TypeScript**.
> Этот документ — образец организации учебного репозитория, построенный по паттернам
> реального работающего курса ([python-practice](../python-practice)): три уровня
> (Junior → Middle → Senior), пронумерованные блоки, чек-боксы прогресса, gate-критерии
> перехода между уровнями и единый источник истины для статуса.

**Длительность (ориентир):** 18–24 месяца при 10–15 ч/неделю
**Формат:** 3 уровня × N блоков × demo/task файлы × ассессменты по блокам
**Целевой стек:** React 19, Next.js (App Router), TypeScript 5+, CSS3 → CSS Modules
(без Tailwind — осознанный выбор, см. Блок 1.2 и Блок 2.7), TanStack Query,
Zustand/Redux Toolkit, Prisma, Vitest/Playwright, Vercel/Docker

---

## Содержание

- [Часть 0. Как организован этот курс](#часть-0-как-организован-этот-курс)
- [Часть 1. Принципы обучения](#часть-1-принципы-обучения)
- [Часть 2. Уровень Junior](#часть-2-уровень-junior-0--junior-ориентир-5–7-месяцев)
- [Часть 3. Уровень Middle](#часть-3-уровень-middle-ориентир-8–10-месяцев)
- [Часть 4. Уровень Senior](#часть-4-уровень-senior-ongoing)
- [Часть 5. Чек-листы самопроверки](#часть-5-чек-листы-самопроверки)
- [Часть 6. Полезные ссылки](#часть-6-полезные-ссылки)

---

## Часть 0. Как организован этот курс

Этот роадмап — **план**, а не сам курс. Если/когда его материализуют в рабочий репозиторий,
рекомендуется в точности повторить структуру, доказавшую себя в `python-practice`:

```
frontend-react-nextjs-course/
├── 01_junior/
│   ├── 1.1_html_css/
│   │   ├── 01_semantic_html.demo.tsx
│   │   ├── 02_semantic_html.task.tsx
│   │   ├── 03_flexbox_grid.demo.tsx
│   │   ├── 04_flexbox_grid.task.tsx
│   │   └── README.md
│   ├── 1.2_javascript_fundamentals/
│   ├── ...
│   ├── review/                     # спейсд-репетишн: YYYY-MM-DD_review.task.tsx
│   └── README.md                   # только указатели на ROADMAP/PROGRESS, без дублирования статуса
├── 02_middle/
│   └── README.md                   # на старте — только README-заглушка (вход/выход из уровня)
├── 03_senior/
│   └── README.md                   # аналогично, заглушка
├── assessments/
│   ├── ASSESSMENT_Block_1_1.md
│   └── REASSESSMENT_Block_1_1.md
├── CLAUDE.md / AGENTS.md           # конвенции для AI-ассистента, если используется
├── PROGRESS.md                     # хронологический дневник сессий (единственный источник статуса)
├── STYLE_GUIDE.md                  # ESLint/Prettier + TypeScript naming conventions
├── TOOLING_GUIDE.md                # шпаргалка: eslint → prettier → tsc → тесты → dev-сервер
├── README.md                       # короткий обзор + таблица прогресса + ссылка на ROADMAP.md
└── ROADMAP.md                      # этот документ
```

### Naming convention для demo/task файлов

Прямая адаптация питоновского `NN_topic_demo.py` / `NN_topic_task.py` под TS/React:

- **`NN_topic.demo.tsx`** — теория: концепция, живой рабочий пример, комментарии объясняющие
  WHY, ожидаемое поведение/вывод в комментариях рядом с кодом.
- **`NN_topic.task.tsx`** — практика: 6–12 упражнений, банер `// ЗАДАНИЕ N: ...`, плейсхолдер
  `// YOUR CODE HERE` на месте решения, сложность растёт от простого к комплексному.
- Числа — сквозные внутри блока (`01`, `02`, `03`...), с буквенными суффиксами (`03b`, `03c`)
  для вставки новой темы без переномерации.
- Файлы без React-компонента (чистая TS-логика, алгоритмы, типы) — расширение `.ts`, не `.tsx`.
- Блоки 1.1 (HTML5) и 1.2 (CSS3) идут до JavaScript (Блок 1.3) и до React (Блок 1.9) —
  React-компонентов там быть не может. Файлы этих двух блоков — `NN_topic.demo.html` /
  `NN_topic.task.html` (при необходимости с `<style>` для 1.2), открываются прямо в
  браузере без сборки.
- Блоки 1.3–1.7 (чистый JavaScript, до TypeScript в Блоке 1.8) — расширение `.js`.
  Блок 1.8 (TypeScript, ещё до React) — расширение `.ts`. Начиная с Блока 1.9
  (React) — `.tsx`, как описано выше.

### Формат assessment-файлов

Как `ASSESSMENT_Block_2_N.md` в python-practice:

- **Часть 1: Микровопросы** — не «что выведется», а «что произойдёт и почему» (объяснение
  через понимание, не угадывание).
- **Часть 2: Комплексная практическая задача** — собирает все темы блока в одну постройку,
  явные шаги (Шаг 1…Шаг N), точные требования (сигнатуры компонентов/хуков, поведение).
- **Весовая формула итога:**
  ```
  Микровопросы: X/N (%) × 50% вклад
  Практика:     Y/M (%) × 50% вклад
  Итог: ... %
  Порог прохода: ≥80%
  ```

### Конвенция чек-боксов роадмапа

- `[ ]` — не начато
- `[~]` — в процессе (демо готово, практика не вся, или наоборот)
- `[x]` — завершено (≥80% на ассессменте блока)

> 🔴 **ВАЖНО — единый источник истины.** Статус прогресса живёт **только** в `PROGRESS.md`
> (дневник сессий) и чек-боксах `ROADMAP.md`. `README.md` — не более чем короткая таблица
> с указателем на эти два файла. В `python-practice` был антипаттерн: файл
> `PROJECT_STATUS.md` с собственными процентами и версиями, который со временем разошёлся
> с реальным состоянием и вводил в заблуждение. **Не создавайте второй файл со статусом.**

---

## Часть 1. Принципы обучения

1. **Гейт перехода:** блок считается пройденным при ≥80% на ассессменте блока (микровопросы +
   практика). Меньше 80% — переразобрать слабые темы и переприйти.
2. **Explain-to-a-friend тест:** прежде чем отмечать тему как понятую — объяснить её словами,
   без подсматривания в документацию.
3. **Practice-first:** каждая demo-концепция должна быть тут же закреплена практикой в
   парном `.task.tsx` файле, а не отложена на потом.
4. **Один PR — одна тема/блок**, коммиты по каждому решённому заданию отдельно (не пачками) —
   упрощает ревью и историю.
5. **TypeScript strict mode с первого дня.** `tsconfig.json` со `"strict": true` — не опция,
   а базовая конфигурация курса (аналог `pyrightconfig.json` в strict-режиме у Python-курса).

---

## Часть 2. УРОВЕНЬ JUNIOR (0 → Junior, ориентир 5–7 месяцев)

**Цель уровня:** уверенно верстать адаптивные интерфейсы, писать типобезопасный TypeScript,
строить SPA на React с хуками и интеграцией REST API — без посторонней помощи на типовых
задачах.

### Блок 1.1. HTML5 и семантика, основы доступности (2 недели) `[~]`
- Семантические теги, структура документа, формы, доступные атрибуты (ARIA-основы)
- Файлы: `01_semantic_html`, `02_forms_and_inputs`, `03_a11y_basics`

### Блок 1.2. CSS3, Flexbox/Grid, адаптивность (3 недели) `[ ]`
- Box model, каскад и специфичность, Flexbox, CSS Grid, медиа-запросы, CSS-переменные
- Нативный CSS3, без Tailwind/препроцессоров — осознанная база стека перед переходом
  на CSS Modules в React/Next.js (Блок 2.7)
- Файлы: `01_box_model`, `02_flexbox`, `03_grid`, `04_responsive_design`

### Блок 1.3. JavaScript: основы (3 недели) `[ ]`
- Типы данных, операторы, условия, циклы, функции (объявления/выражения/стрелочные)
- Файлы: `01_types_and_operators`, `02_control_flow`, `03_functions`

### Блок 1.4. JavaScript: структуры данных и замыкания (2 недели) `[ ]`
- Массивы и методы (`map`/`filter`/`reduce`), объекты, деструктуризация, spread/rest, замыкания
- Файлы: `01_arrays_methods`, `02_objects_destructuring`, `03_closures`

### Блок 1.5. Асинхронный JavaScript (2 недели) `[ ]`
- Event loop, callbacks, Promise, async/await, обработка ошибок
- Файлы: `01_event_loop`, `02_promises`, `03_async_await`

### Блок 1.6. DOM API и работа с браузером (1 неделя) `[ ]`
- Выборка/изменение DOM, события и делегирование, localStorage/sessionStorage
- Файлы: `01_dom_manipulation`, `02_events`, `03_storage_apis`

### Блок 1.7. Инструменты и Git-workflow (1 неделя) `[ ]`
- Git/GitHub (branch/PR/commit conventions), npm/pnpm, Vite, базовый ESLint/Prettier
- Файлы: только demo + README (инструментальная тема — без task-файлов и коммитов-упражнений)

### Блок 1.8. TypeScript: основы (2 недели) `[ ]`
- Примитивные типы, интерфейсы vs type alias, union/intersection, функции с типами, введение в generics
- Файлы: `01_basic_types`, `02_interfaces_vs_types`, `03_functions_typed`, `04_generics_intro`

### Блок 1.9. React: основы (3 недели) `[ ]`
- JSX, компоненты (функциональные), props, `useState`, обработка событий, условный рендеринг, списки/keys
- Файлы: `01_jsx_and_components`, `02_props`, `03_state_basics`, `04_lists_and_keys`

### Блок 1.10. React хуки (2 недели) `[ ]`
- `useEffect` (жизненный цикл, cleanup), `useRef`, `useMemo`/`useCallback`, правила хуков
- Файлы: `01_useEffect`, `02_useRef`, `03_useMemo_useCallback`, `04_rules_of_hooks`

### Блок 1.11. Формы и валидация (1 неделя) `[ ]`
- Controlled vs uncontrolled компоненты, базовая клиентская валидация
- Файлы: `01_controlled_forms`, `02_validation_basics`

### Блок 1.12. Работа с REST API (2 недели) `[ ]`
- `fetch`/`axios`, `useEffect` + запросы, loading/error states, отмена запросов
- Файлы: `01_fetch_basics`, `02_loading_error_states`, `03_data_fetching_patterns`

### Pet-проекты Junior
1. Адаптивная лендинг-страница (чистые HTML/CSS/JS)
2. To-do приложение на React + TypeScript с localStorage
3. Погодное/новостное приложение с REST API интеграцией
4. Небольшой SPA-каталог (список + фильтры + детальная страница, React Router)

### Книги и ресурсы Junior
- *Eloquent JavaScript* — Marijn Haverbeek
- *You Don't Know JS* (серия) — Kyle Simpson
- Официальная документация React (react.dev) — раздел "Learn"
- *TypeScript Handbook* (официальный)
- MDN Web Docs — как основной референс

### Критерии перехода на Middle
- Все блоки 1.1–1.12 закрыты на `[x]` (≥80% на ассессменте каждого блока)
- Минимум 3 pet-проекта опубликованы на GitHub с чистой историей коммитов
- Уверенное владение TypeScript strict mode без `any` в собственном коде

---

## Часть 3. УРОВЕНЬ MIDDLE (ориентир 8–10 месяцев)

**Цель уровня:** самостоятельно проектировать и строить production-ready fullstack-приложения
на Next.js, разбираться в стратегиях рендеринга, писать тесты, деплоить и поддерживать
CI/CD.

### Блок 2.1. TypeScript продвинутый (2 недели) `[ ]`
- Generics глубже, utility types (`Partial`/`Pick`/`Omit`/`Record` и др.), discriminated unions, type narrowing, mapped/conditional types

### Блок 2.2. React продвинутый (3 недели) `[ ]`
- Context API, кастомные хуки, компаунд-компоненты, render props, паттерны композиции, `React.memo`

### Блок 2.3. State management (2 недели) `[ ]`
- Zustand vs Redux Toolkit — когда что выбирать, нормализация состояния, selectors

### Блок 2.4. Server state: TanStack Query (2 недели) `[ ]`
- Кэширование, инвалидация, mutations, optimistic updates, отличие server state от client state

### Блок 2.5. Next.js: основы App Router (3 недели) `[ ]`
- Файловая маршрутизация, layouts/templates, Server Components vs Client Components, метаданные

### Блок 2.6. Next.js: данные и рендеринг (3 недели) `[ ]`
- Server Actions, SSR/SSG/ISR, streaming и Suspense, стратегии выбора data fetching

### Блок 2.7. Стилизация в продакшене (2 недели) `[ ]`
- CSS Modules (scoped-стили в React/Next.js), дизайн-токены через CSS custom properties,
  архитектура стилей на масштаб приложения, headless UI-библиотеки под кастомную
  стилизацию (например, Radix UI — без готовой Tailwind-обвязки, см. Часть 0 → стек)

### Блок 2.8. Тестирование (3 недели) `[ ]`
- Vitest/Jest (unit), React Testing Library (component), Playwright (E2E), тестовые стратегии/пирамида

### Блок 2.9. Формы продакшн-уровня (1 неделя) `[ ]`
- React Hook Form + Zod, сложная/асинхронная валидация, wizard-формы

### Блок 2.10. Аутентификация и авторизация (2 недели) `[ ]`
- Auth.js/NextAuth, JWT vs сессии, OAuth-провайдеры, RBAC на уровне UI и middleware

### Блок 2.11. Backend-интеграция (2 недели) `[ ]`
- REST vs GraphQL, tRPC (типобезопасный API-слой), Prisma ORM — базовые CRUD и миграции

### Блок 2.12. Производительность (2 недели) `[ ]`
- Core Web Vitals, code-splitting/lazy loading, оптимизация изображений/шрифтов, React Profiler

### Блок 2.13. CI/CD и деплой (1 неделя) `[ ]`
- GitHub Actions (lint/test/build gate), деплой на Vercel, Docker-контейнеризация, preview environments

### Pet-проекты Middle
1. Fullstack-приложение на Next.js (auth + БД + CRUD) — например, трекер задач с командами
2. E-commerce витрина с оптимизированным рендерингом (ISR) и корзиной
3. Дашборд с графиками, server state и ролевым доступом

### Книги и ресурсы Middle
- *Learning React* (2nd ed.) — Alex Banks, Eve Porcello
- Официальная документация Next.js (nextjs.org/docs)
- *Effective TypeScript* — Dan Vanderkam
- *Testing JavaScript Applications* — Lucas da Costa

### Критерии перехода на Senior
- Все блоки 2.1–2.13 закрыты на `[x]`
- Минимум 1 полноценный fullstack-проект в проде (реальный деплой, реальные пользователи или демо-домен)
- Покрытие тестами критичных путей ≥70% в собственных проектах

---

## Часть 4. УРОВЕНЬ SENIOR (ongoing)

**Цель уровня:** проектировать архитектуру фронтенд-платформ на масштаб команды/компании,
принимать решения по производительности и надёжности, растить других разработчиков.

### Блок 3.1. Архитектура фронтенд-приложений (3 недели) `[ ]`
- Feature-sliced design, монорепозитории (Turborepo/Nx), границы модулей, shared packages

### Блок 3.2. Дизайн-системы и component libraries (2 недели) `[ ]`
- Storybook, токенизация дизайна, публикация npm-пакетов, версионирование (semver)

### Блок 3.3. Продвинутая производительность (3 недели) `[ ]`
- React Server Components в деталях, streaming SSR, edge runtime, bundle-анализ на уровне графа зависимостей

### Блок 3.4. Микрофронтенды (2 недели) `[ ]`
- Module federation, стратегии интеграции нескольких команд/репозиториев в одно приложение

### Блок 3.5. Наблюдаемость (2 недели) `[ ]`
- Error tracking (Sentry), Real User Monitoring, продуктовая аналитика, алертинг

### Блок 3.6. Безопасность фронтенда (2 недели) `[ ]`
- XSS/CSRF, Content Security Policy, безопасное хранение токенов, OWASP для SPA/SSR

### Блок 3.7. DevOps для фронтенда (2 недели) `[ ]`
- Multi-environment инфраструктура, feature flags, A/B тестирование, canary-релизы

### Блок 3.8. System design для фронтенда (3 недели) `[ ]`
- Кейсы: real-time чат (WebSocket/SSE), дашборд с большими данными (виртуализация), offline-first (Service Workers)

### Блок 3.9. Менторство и техническое лидерство (ongoing) `[ ]`
- Культура код-ревью, RFC/ADR-процессы, онбординг новых разработчиков, публичные технические доклады

### Pet/портфолио-проекты Senior
1. Open-source библиотека/дизайн-система с документацией и CI
2. Референсная монорепо-архитектура для нескольких продуктов
3. Технический доклад/статья с разбором реального архитектурного решения

### Книги и ресурсы Senior
- *Staff Engineer* — Will Larson
- *Designing Data-Intensive Applications* — Martin Kleppmann (для полного стека контекста)
- React RFC-репозиторий и блог react.dev/blog — следить за развитием платформы
- Патентованные инженерные блоги (Vercel, Netflix, Airbnb) — практики масштаба

### Критерии «senior-ready»
- Способность самостоятельно спроектировать архитектуру нового продукта с нуля и обосновать trade-offs
- Опыт менторства минимум одного junior/middle разработчика
- Минимум один вклад в архитектурное решение, повлиявшее на несколько команд/продуктов

---

## Часть 5. Чек-листы самопроверки

### 0 → Junior
- [ ] Верстаю адаптивные интерфейсы без референса под рукой
- [ ] Пишу TypeScript в strict mode без `any`
- [ ] Строю React SPA с хуками, роутингом и REST-интеграцией самостоятельно
- [ ] ≥80% чек-боксов блоков 1.1–1.12 закрыто

### Junior → Middle
- [ ] Проектирую Next.js приложение с осознанным выбором SSR/SSG/ISR под каждую страницу
- [ ] Пишу unit/component/E2E тесты без напоминания
- [ ] Настраиваю CI/CD пайплайн с нуля
- [ ] ≥80% чек-боксов блоков 2.1–2.13 закрыто

### Middle → Senior
- [ ] Проектирую архитектуру на масштаб нескольких команд (монорепо/микрофронтенды)
- [ ] Принимаю обоснованные решения по производительности и безопасности на уровне платформы
- [ ] Регулярно провожу код-ревью и менторю других разработчиков
- [ ] ≥80% чек-боксов блоков 3.1–3.9 закрыто

---

## Часть 6. Полезные ссылки

**Официальная документация**
- [react.dev](https://react.dev) — актуальная документация React (Learn + Reference)
- [nextjs.org/docs](https://nextjs.org/docs) — документация Next.js
- [typescriptlang.org/docs](https://www.typescriptlang.org/docs) — TypeScript Handbook
- [developer.mozilla.org](https://developer.mozilla.org) — MDN, референс по Web API/JS/CSS

**Спецификации и стандарты**
- [ECMA-262 (спецификация JavaScript)](https://tc39.es/ecma262/)
- [web.dev](https://web.dev) — Core Web Vitals, производительность, best practices от Google

**Обучающие платформы**
- Stepik — курсы React/JS (уже есть в личных материалах пользователя)
- Frontend Masters
- Egghead.io

**Блоги и инженерные практики**
- vercel.com/blog — команда Next.js
- overreacted.io — Dan Abramov
- Инженерные блоги Netflix/Airbnb/Vercel — практики масштаба для Senior-блоков

**Сообщества**
- Reactiflux (Discord)
- r/reactjs, r/nextjs
- Русскоязычные сообщества: JavaScript Ninja (Telegram), Frontend Weekend

---

*Последнее обновление: —  ·  Версия: 1.0  ·  Статус: шаблон/образец, курс не запущен*
