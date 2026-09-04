# 🗺️ Frontend Developer Roadmap: React / Next.js / TypeScript

> От 0 до Senior Frontend Developer на современном стеке **React + Next.js + TypeScript**.
> Этот документ — план учебного репозитория, построенный по паттернам реального работающего
> курса (`python-practice`, локальный соседний проект): три уровня (Junior → Middle → Senior),
> пронумерованные блоки с чек-боксами тем внутри, gate-критерии перехода между уровнями и
> единый источник истины для статуса.

**Длительность (ориентир):** 18–24 месяца при 10–15 ч/неделю
**Формат:** 3 уровня × N блоков × темы с чек-боксами × demo/task файлы × ассессменты по блокам
**Целевой стек:** React 19, Next.js (App Router), TypeScript 5+, CSS3 → CSS Modules
(без Tailwind — осознанный выбор, см. Блок 1.2 и Блок 2.8), TanStack Query,
Zustand/Redux Toolkit, Prisma, Vitest/Playwright, Vercel/Docker

---

## Содержание

- [Часть 0. Как организован этот курс](#часть-0-как-организован-этот-курс)
- [Часть 1. Принципы обучения](#часть-1-принципы-обучения)
- [Часть 2. Уровень Junior](#часть-2-уровень-junior-0--junior-ориентир-57-месяцев)
- [Часть 3. Уровень Middle](#часть-3-уровень-middle-ориентир-810-месяцев)
- [Часть 4. Уровень Senior](#часть-4-уровень-senior-ongoing)
- [Часть 5. Чек-листы самопроверки](#часть-5-чек-листы-самопроверки)
- [Часть 6. Полезные ссылки](#часть-6-полезные-ссылки)

---

## Часть 0. Как организован этот курс

Структура репозитория повторяет паттерны, доказавшие себя в `python-practice`:

```
frontend-react-nextjs-roadmap/
├── 01_junior/
│   ├── 1.1_html5_semantics_a11y/
│   │   ├── 01_semantic_html.demo.html
│   │   ├── 02_semantic_html.task.html
│   │   ├── 03_forms_and_inputs.demo.html
│   │   └── ...
│   ├── ...
│   ├── 1.1-1.6_fasttrack/           # практика единого фаст-трек ассессмента на Блоки 1.1–1.6
│   ├── review/                     # спейсд-репетишн: YYYY-MM-DD_review.task.tsx
│   └── README.md                   # только указатели на ROADMAP/PROGRESS, без дублирования статуса
├── 02_middle/
│   └── README.md                   # на старте — только README-заглушка (вход/выход из уровня)
├── 03_senior/
│   └── README.md                   # аналогично, заглушка
├── practice/                       # свободная практика вне блочной структуры (аналог programms/
│   └── README.md                   # в python-practice) — basic/intermediate/advanced создаются по мере наполнения
├── assessments/
│   ├── README.md                    # механика прохождения — см. Часть 0 → «Формат assessment-файлов»
│   ├── ASSESSMENT_Blocks_1_1-1_6.md # единый фаст-трек ассессмент на 6 блоков сразу
│   ├── ASSESSMENT_Block_1_7.md      # с Блока 1.7 — снова один ассессмент на один блок
│   └── REASSESSMENT_Block_X_Y.md    # создаётся только при необходимости (итог < 80%)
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
- Числа — сквозные внутри блока, каждая тема занимает два соседних номера — нечётный под
  `.demo`, чётный под парный `.task` (`01_topic.demo` / `02_topic.task`, `03_next_topic.demo` /
  `04_next_topic.task`...), с буквенными суффиксами (`03b`) для вставки новой темы без
  переномерации.
- Файлы без React-компонента (чистая TS-логика, алгоритмы, типы) — расширение `.ts`, не `.tsx`.
- Блоки 1.1 (HTML5) и 1.2 (CSS3) идут до JavaScript (Блок 1.3) и до React (Блок 1.9) —
  React-компонентов там быть не может. Файлы этих двух блоков — `NN_topic.demo.html` /
  `NN_topic.task.html` (при необходимости с `<style>` для 1.2), открываются прямо в
  браузере без сборки.
- Блоки 1.3–1.7 (чистый JavaScript, до TypeScript в Блоке 1.8) — расширение `.js`.
  Блок 1.8 (TypeScript, ещё до React) — расширение `.ts`. Начиная с Блока 1.9
  (React) — `.tsx`, как описано выше.

### Формат assessment-файлов

Как `ASSESSMENT_Block_2_N.md` в python-practice. **Механика прохождения — в
`assessments/README.md`**: коротко, микровопросы (Часть 1) отвечаются устно, в диалоге с
`/senior-frontend`, а не письменно в `.md`-файле; код практической части (Часть 2) кладётся
в папку блока, рядом с `demo`/`task` файлами, без числового префикса `NN_`.

Обычно один ассессмент = один блок (`ASSESSMENT_Block_X_Y.md`). Исключение — фаст-трек
Блоков 1.1–1.6 (см. Часть 2 ниже): для менти с уже подтверждённым опытом один общий
ассессмент (`ASSESSMENT_Blocks_1_1-1_6.md`) может закрывать сразу несколько блоков, чтобы
не превращать подтверждение уже известного в отдельный учебный цикл на каждую тему.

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

Чек-боксы есть на двух уровнях:
- **Уровень блока** (`### Блок 1.1. ...`) — итоговый статус блока, ставится `[x]` только
  после прохождения ассессмента блока (≥80%).
- **Уровень темы** (внутри блока) — отмечается `[x]`, когда для темы написаны и пройдены
  demo/task файлы, независимо от того, пройден ли уже ассессмент всего блока. Так видно,
  что именно сделано внутри блока, а не только факт «блок начат».

> 🔴 **ВАЖНО — единый источник истины.** Статус прогресса живёт **только** в `PROGRESS.md`
> (дневник сессий) и чек-боксах `ROADMAP.md` (блоки и темы). `README.md` — не более чем
> короткая таблица с указателем на эти два файла. В `python-practice` был антипаттерн: файл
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

> 🟡 **Персональный фаст-трек (есть коммерческий опыт до старта курса).** Блоки 1.1–1.6
> закрываются одним общим ассессментом — `assessments/ASSESSMENT_Blocks_1_1-1_6.md`
> (≥80%), без полного прохождения demo/task — кроме отдельного внимания к
> ARIA/доступности в Блоке 1.1. Блоки 1.7 и 1.8 проходятся полностью (первый —
> обязательная настройка окружения, второй — TS изучался, но не использовался в проде).
> Полноценная практика — с Блока 1.9, с усиленным вниманием к Блоку 1.10 (хуки) и Блоку 1.12
> (REST API). Детали решения и обоснование — в `PROGRESS.md` (записи «Fast-track план» и
> «Консолидация ассессмента 1.1–1.6»). Темы блоков 1.2–1.6 отмечаются `[x]` без отдельных
> demo/task-файлов — общий ассессмент (микровопросы по каждой теме + одна комплексная
> практическая постройка в `01_junior/1.1-1.6_fasttrack/`, покрывающая темы всех шести
> блоков) закрывает их разом, когда пройден порог ≥80% (см. запись «Фаст-трек 1.1–1.6
> закрыт» в `PROGRESS.md`).

### Блок 1.1. HTML5 и семантика, основы доступности (2 недели) `[x]`
- [x] Семантические теги, структура документа — `01_semantic_html.demo.html`, `02_semantic_html.task.html`
- [x] Формы и поля ввода — `03_forms_and_inputs.demo.html`, `04_forms_and_inputs.task.html`
- [x] Доступные атрибуты (ARIA-основы) — `05_a11y_basics.demo.html`, `06_a11y_basics.task.html`
- [x] Ассессмент — часть общего `assessments/ASSESSMENT_Blocks_1_1-1_6.md`, порог ≥80%

### Блок 1.2. CSS3, Flexbox/Grid, адаптивность (3 недели) `[x]`
- [x] Box model, каскад и специфичность — `01_box_model.demo.html`, `02_box_model.task.html`
- [x] Flexbox — `03_flexbox.demo.html`, `04_flexbox.task.html`
- [x] CSS Grid — `05_grid.demo.html`, `06_grid.task.html`
- [x] Медиа-запросы, CSS-переменные, адаптивная вёрстка — `07_responsive_design.demo.html`, `08_responsive_design.task.html`
- [x] Изображения и графика: форматы (JPEG/PNG/SVG/WebP/AVIF — когда что), `srcset`/`sizes`/`<picture>`,
      retina/DPR, `object-fit` — `09_images_and_graphics.demo.html`, `10_images_and_graphics.task.html`
- [x] Ассессмент — часть общего `assessments/ASSESSMENT_Blocks_1_1-1_6.md`, порог ≥80% (фаст-трек)

Нативный CSS3, без Tailwind/препроцессоров — осознанная база стека перед переходом
на CSS Modules в React/Next.js (Блок 2.8).

### Блок 1.3. JavaScript: основы (3 недели) `[x]`
- [x] Типы данных, операторы — `01_types_and_operators.demo.js`, `02_types_and_operators.task.js`
- [x] Условия, циклы — `03_control_flow.demo.js`, `04_control_flow.task.js`
- [x] Функции (объявления/выражения/стрелочные) — `05_functions.demo.js`, `06_functions.task.js`
- [x] Ассессмент — часть общего `assessments/ASSESSMENT_Blocks_1_1-1_6.md`, порог ≥80% (фаст-трек)

### Блок 1.4. JavaScript: структуры данных и замыкания (2 недели) `[x]`
- [x] Массивы и методы (`map`/`filter`/`reduce`) — `01_arrays_methods.demo.js`, `02_arrays_methods.task.js`
- [x] Объекты, деструктуризация, spread/rest — `03_objects_destructuring.demo.js`, `04_objects_destructuring.task.js`
- [x] Замыкания — `05_closures.demo.js`, `06_closures.task.js`
- [x] Ассессмент — часть общего `assessments/ASSESSMENT_Blocks_1_1-1_6.md`, порог ≥80% (фаст-трек)

### Блок 1.5. Асинхронный JavaScript (2 недели) `[x]`
- [x] Event loop, callbacks — `01_event_loop.demo.js`, `02_event_loop.task.js`
- [x] Promise — `03_promises.demo.js`, `04_promises.task.js`
- [x] async/await, обработка ошибок — `05_async_await.demo.js`, `06_async_await.task.js`
- [x] Ассессмент — часть общего `assessments/ASSESSMENT_Blocks_1_1-1_6.md`, порог ≥80% (фаст-трек)

### Блок 1.6. DOM API и работа с браузером (1 неделя) `[x]`
- [x] Выборка/изменение DOM — `01_dom_manipulation.demo.js`, `02_dom_manipulation.task.js`
- [x] События и делегирование — `03_events.demo.js`, `04_events.task.js`
- [x] localStorage/sessionStorage — `05_storage_apis.demo.js`, `06_storage_apis.task.js`
- [x] Ассессмент — часть общего `assessments/ASSESSMENT_Blocks_1_1-1_6.md`, порог ≥80% (фаст-трек)

### Блок 1.7. Инструменты и Git-workflow (1 неделя) `[ ]`
- [ ] Git/GitHub (branch/PR/commit conventions) — `01_git_github_workflow.demo.js`
- [ ] npm/pnpm, Vite — `02_package_managers_vite.demo.js`
- [ ] Базовый ESLint/Prettier — `03_eslint_prettier.demo.js`
- [ ] Без формального ассессмента — инструментальная тема, только demo, без task-файлов и
      коммитов-упражнений

### Блок 1.8. TypeScript: основы (2 недели) `[ ]`
- [ ] Примитивные типы — `01_basic_types.demo.ts`, `02_basic_types.task.ts`
- [ ] Interfaces vs type alias — `03_interfaces_vs_types.demo.ts`, `04_interfaces_vs_types.task.ts`
- [ ] Функции с типами, union/intersection в сигнатурах — `05_functions_typed.demo.ts`, `06_functions_typed.task.ts`
- [ ] Введение в generics — `07_generics_intro.demo.ts`, `08_generics_intro.task.ts`
- [ ] Ассессмент блока — `assessments/ASSESSMENT_Block_1_8.md` (создать при прохождении блока), порог ≥80%

### Блок 1.9. React: основы (3 недели) `[ ]`
- [ ] JSX, функциональные компоненты — `01_jsx_and_components.demo.tsx`, `02_jsx_and_components.task.tsx`
- [ ] Props — `03_props.demo.tsx`, `04_props.task.tsx`
- [ ] `useState`, обработка событий — `05_state_basics.demo.tsx`, `06_state_basics.task.tsx`
- [ ] Условный рендеринг, списки/keys — `07_lists_and_keys.demo.tsx`, `08_lists_and_keys.task.tsx`
- [ ] Ассессмент блока — `assessments/ASSESSMENT_Block_1_9.md` (создать при прохождении блока), порог ≥80%

### Блок 1.10. React хуки (2 недели) `[ ]`
- [ ] `useEffect` (жизненный цикл, cleanup) — `01_useEffect.demo.tsx`, `02_useEffect.task.tsx`
- [ ] `useRef` — `03_useRef.demo.tsx`, `04_useRef.task.tsx`
- [ ] `useMemo`/`useCallback` — `05_useMemo_useCallback.demo.tsx`, `06_useMemo_useCallback.task.tsx`
- [ ] Правила хуков — `07_rules_of_hooks.demo.tsx`, `08_rules_of_hooks.task.tsx`
- [ ] Ассессмент блока — `assessments/ASSESSMENT_Block_1_10.md` (создать при прохождении блока), порог ≥80%

### Блок 1.11. Формы и валидация (1 неделя) `[ ]`
- [ ] Controlled vs uncontrolled компоненты — `01_controlled_forms.demo.tsx`, `02_controlled_forms.task.tsx`
- [ ] Базовая клиентская валидация — `03_validation_basics.demo.tsx`, `04_validation_basics.task.tsx`
- [ ] Ассессмент блока — `assessments/ASSESSMENT_Block_1_11.md` (создать при прохождении блока), порог ≥80%

### Блок 1.12. Работа с REST API (2 недели) `[ ]`
- [ ] `fetch`/`axios` — `01_fetch_basics.demo.tsx`, `02_fetch_basics.task.tsx`
- [ ] `useEffect` + запросы, loading/error states — `03_loading_error_states.demo.tsx`, `04_loading_error_states.task.tsx`
- [ ] Отмена запросов, паттерны data fetching — `05_data_fetching_patterns.demo.tsx`, `06_data_fetching_patterns.task.tsx`
- [ ] Ассессмент блока — `assessments/ASSESSMENT_Block_1_12.md` (создать при прохождении блока), порог ≥80%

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

> Как и на Junior-уровне, `02_middle/` на старте — только README-заглушка (см. CLAUDE.md).
> Подпапки блоков 2.x и demo/task-файлы разворачиваются только после перехода с Junior —
> но темы и содержание блоков размечены целиком уже сейчас, как ориентир программы.

### Блок 2.1. TypeScript продвинутый (2 недели) `[ ]`
- [ ] Generics глубже: constraints, defaults, generic-компоненты и хуки
- [ ] Utility types: `Partial`, `Pick`, `Omit`, `Record`, `Readonly` и другие из коробки
- [ ] Discriminated unions и exhaustive checking (`never`)
- [ ] Type narrowing: type guards, `in`, `instanceof`, пользовательские предикаты
- [ ] Mapped types и conditional types

### Блок 2.2. React продвинутый (3 недели) `[ ]`
- [ ] Context API: избегание prop drilling, несколько независимых контекстов
- [ ] Кастомные хуки: выделение логики, конвенции именования
- [ ] Компаунд-компоненты (compound components)
- [ ] Render props и паттерны композиции (composition over inheritance)
- [ ] `React.memo`, мемоизация компонентов и её границы

### Блок 2.3. Продвинутая доступность (a11y) (2 недели) `[ ]`
- [ ] WCAG: уровни соответствия (A/AA/AAA), как проводить аудит (axe DevTools, Lighthouse)
- [ ] ARIA-паттерны для сложных виджетов: combobox, табы, аккордеон, custom select
- [ ] Focus management в SPA: перевод фокуса при смене роута/открытии модалки, focus trap
- [ ] `aria-live` в сложных сценариях: очередь уведомлений, состояние загрузки списков
- [ ] Тестирование скринридерами (NVDA/VoiceOver обзорно), автоматизированные a11y-тесты
      в CI (`jest-axe`/`axe-playwright`)

> Основы (семантика, `label`, `alt`, порядок заголовков) — уже в Блоке 1.1, это Junior-уровень
> «правильно написанного HTML», не отдельная экспертная тема. Здесь — то, что реально
> требует опыта: аудит целого приложения и доступность сложных интерактивных компонентов.

### Блок 2.4. State management (2 недели) `[ ]`
- [ ] Zustand: простые сторы, middleware (persist, devtools)
- [ ] Redux Toolkit: slices, `createAsyncThunk`, RTK Query обзорно
- [ ] Когда выбирать Zustand, а когда Redux Toolkit — критерии
- [ ] Нормализация состояния, selectors, избегание лишних ре-рендеров

### Блок 2.5. Server state: TanStack Query (2 недели) `[ ]`
- [ ] Отличие server state от client state — зачем отдельная библиотека
- [ ] Кэширование: query keys, `staleTime`/`cacheTime`
- [ ] Инвалидация кэша и рефетчинг
- [ ] Mutations и optimistic updates
- [ ] Обработка ошибок и retry-стратегии

### Блок 2.6. Next.js: основы App Router (3 недели) `[ ]`
- [ ] Файловая маршрутизация App Router: `page`, `layout`, `loading`, `error`, `not-found`
- [ ] Layouts и templates, вложенные роуты, route groups
- [ ] Server Components vs Client Components — где граница и `"use client"`
- [ ] Метаданные, `generateMetadata`, SEO-основы Next.js

### Блок 2.7. Next.js: данные и рендеринг (3 недели) `[ ]`
- [ ] Server Actions: мутации данных без отдельного API-слоя
- [ ] SSR/SSG/ISR — отличия и когда что выбирать
- [ ] Streaming и `Suspense` на сервере
- [ ] Стратегии выбора data fetching под конкретную страницу

### Блок 2.8. Стилизация в продакшене (2 недели) `[ ]`
- [ ] CSS Modules: scoped-стили, композиция классов
- [ ] Дизайн-токены через CSS custom properties
- [ ] Архитектура стилей на масштаб приложения (соглашения по неймингу, структуре)
- [ ] Headless UI-библиотеки (например, Radix UI) под кастомную стилизацию — без готовой
      Tailwind-обвязки, см. Часть 0 → стек

### Блок 2.9. Тестирование (3 недели) `[ ]`
- [ ] Unit-тесты: Vitest/Jest
- [ ] Component-тесты: React Testing Library (запросы по ролям, `user-event`)
- [ ] E2E-тесты: Playwright
- [ ] Пирамида тестирования и баланс unit/component/E2E

### Блок 2.10. Формы продакшн-уровня (1 неделя) `[ ]`
- [ ] React Hook Form: производительные controlled-формы
- [ ] Zod-схемы для валидации и вывод типов из схемы
- [ ] Асинхронная/серверная валидация
- [ ] Многошаговые (wizard) формы

### Блок 2.11. Аутентификация и авторизация (2 недели) `[ ]`
- [ ] Auth.js/NextAuth: настройка, провайдеры
- [ ] JWT vs сессии — модель хранения токенов
- [ ] OAuth-провайдеры (Google, GitHub и т.д.)
- [ ] RBAC: разграничение доступа на уровне UI и middleware Next.js

### Блок 2.12. Backend-интеграция (2 недели) `[ ]`
- [ ] REST vs GraphQL — trade-offs для фронтенда
- [ ] tRPC: типобезопасный API-слой без кодогенерации
- [ ] Prisma ORM: схема, клиент, базовые CRUD
- [ ] Миграции Prisma

### Блок 2.13. Производительность (2 недели) `[ ]`
- [ ] Core Web Vitals (LCP, CLS, INP) — что мерить и как
- [ ] Code-splitting и lazy loading (`next/dynamic`, `React.lazy`)
- [ ] Изображения: `next/image` поверх `srcset`/`<picture>` из Блока 1.2 — lazy loading,
      art direction, современные форматы (WebP/AVIF) в продакшене
- [ ] Шрифты: `next/font`, `font-display`, subsetting, variable fonts
- [ ] Профилирование через React Profiler, поиск лишних ре-рендеров

### Блок 2.14. CI/CD и деплой (1 неделя) `[ ]`
- [ ] GitHub Actions: lint/test/build как gate перед мерджем
- [ ] Деплой на Vercel
- [ ] Docker-контейнеризация Next.js-приложения
- [ ] Preview environments для PR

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
- Все блоки 2.1–2.14 закрыты на `[x]`
- Минимум 1 полноценный fullstack-проект в проде (реальный деплой, реальные пользователи или демо-домен)
- Покрытие тестами критичных путей ≥70% в собственных проектах

---

## Часть 4. УРОВЕНЬ SENIOR (ongoing)

**Цель уровня:** проектировать архитектуру фронтенд-платформ на масштаб команды/компании,
принимать решения по производительности и надёжности, растить других разработчиков.

> Как и `02_middle/`, `03_senior/` на старте — только README-заглушка. Темы блоков размечены
> целиком заранее как ориентир программы, подпапки разворачиваются только после перехода
> с Middle.

### Блок 3.1. Архитектура фронтенд-приложений (3 недели) `[ ]`
- [ ] Feature-sliced design — слои и границы
- [ ] Монорепозитории: Turborepo/Nx
- [ ] Границы модулей, public API фич
- [ ] Shared packages между приложениями монорепо

### Блок 3.2. Продвинутый CSS и графика на масштаб (2 недели) `[ ]`
- [ ] Container queries, `:has()`, cascade layers (`@layer`) — управление специфичностью
      на масштаб большого приложения
- [ ] View transitions API — анимация переходов между состояниями/страницами
- [ ] Progressive enhancement и feature detection (`@supports`, `CSS.supports()`) на
      масштаб продукта с разной поддержкой браузеров
- [ ] SVG глубже: инлайн vs `<img>` vs спрайты, программная манипуляция и анимация SVG
- [ ] Ретинизация и адаптация графики на масштаб дизайн-системы: художественное
      направление (art direction) для разных viewport, стратегия форматов
      (WebP/AVIF + фолбэк) на уровне CDN/сборки, а не отдельной страницы

> Основы адаптивных изображений (`srcset`/`<picture>`, форматы, DPR) — в Блоке 1.2;
> применение в Next.js (`next/image`, lazy loading) — в Блоке 2.13. Здесь — то, что
> появляется только на масштабе целого продукта/дизайн-системы.

### Блок 3.3. Дизайн-системы и component libraries (2 недели) `[ ]`
- [ ] Storybook: изолированная разработка компонентов
- [ ] Токенизация дизайна (design tokens) на уровне системы
- [ ] Публикация npm-пакетов
- [ ] Версионирование по semver, breaking changes

### Блок 3.4. Продвинутая производительность (3 недели) `[ ]`
- [ ] React Server Components в деталях — модель рендеринга
- [ ] Streaming SSR
- [ ] Edge runtime — ограничения и применимость
- [ ] Bundle-анализ на уровне графа зависимостей

### Блок 3.5. Микрофронтенды (2 недели) `[ ]`
- [ ] Module federation — как это работает
- [ ] Стратегии интеграции нескольких команд/репозиториев в одно приложение
- [ ] Разделение общих зависимостей между микрофронтендами
- [ ] Trade-offs микрофронтендов vs монорепо

### Блок 3.6. Наблюдаемость (2 недели) `[ ]`
- [ ] Error tracking: Sentry
- [ ] Real User Monitoring (RUM)
- [ ] Продуктовая аналитика на фронтенде
- [ ] Алертинг на регрессии производительности/ошибок

### Блок 3.7. Безопасность фронтенда (2 недели) `[ ]`
- [ ] XSS: векторы атак и защита
- [ ] CSRF и защита форм/мутаций
- [ ] Content Security Policy
- [ ] Безопасное хранение токенов (httpOnly cookies vs localStorage)
- [ ] OWASP Top 10 применительно к SPA/SSR

### Блок 3.8. DevOps для фронтенда (2 недели) `[ ]`
- [ ] Multi-environment инфраструктура (dev/staging/prod)
- [ ] Feature flags
- [ ] A/B тестирование
- [ ] Canary-релизы

### Блок 3.9. System design для фронтенда (3 недели) `[ ]`
- [ ] Real-time чат: WebSocket/SSE
- [ ] Дашборд с большими данными: виртуализация списков/таблиц
- [ ] Offline-first: Service Workers, кэширование ресурсов
- [ ] Компромиссы между этими кейсами на реальных собеседованиях

### Блок 3.10. Менторство и техническое лидерство (ongoing) `[ ]`
- [ ] Культура код-ревью — как давать и принимать замечания
- [ ] RFC/ADR-процессы — писать и читать
- [ ] Онбординг новых разработчиков
- [ ] Публичные технические доклады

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
- [ ] ≥80% чек-боксов блоков 2.1–2.14 закрыто

### Middle → Senior
- [ ] Проектирую архитектуру на масштаб нескольких команд (монорепо/микрофронтенды)
- [ ] Принимаю обоснованные решения по производительности и безопасности на уровне платформы
- [ ] Регулярно провожу код-ревью и менторю других разработчиков
- [ ] ≥80% чек-боксов блоков 3.1–3.10 закрыто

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

*Версия: 1.1 · Актуальный статус прогресса — только в PROGRESS.md и чек-боксах выше (см.
Часть 0 → единый источник истины), в этом футере статус намеренно не дублируется.*
