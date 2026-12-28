# Блок 2.7. Next.js: данные и рендеринг

**Длительность:** 4 недели

## Темы
- Server Actions: мутации данных без отдельного API-слоя
- Route Handlers (`route.ts`): свой API-эндпоинт внутри Next.js-приложения
- SSR/SSG/ISR — отличия и когда что выбирать
- Кэширование и ревалидация: `use cache` (Cache Components), ревалидация по пути и
  по тегу — с Next.js 16 кэш включается явно
- Streaming и `Suspense` на сервере
- Стратегии выбора data fetching под конкретную страницу

## Файлы (план)
- `01_server_actions` / `02_server_actions`
- `03_route_handlers` / `04_route_handlers`
- `05_ssr_ssg_isr` / `06_ssr_ssg_isr`
- `07_cache_and_revalidate` / `08_cache_and_revalidate`
- `09_streaming_suspense` / `10_streaming_suspense`
- `11_fetching_strategy` / `12_fetching_strategy`

> Опирается на Блок 2.6 (App Router, Server/Client Components). Состав файлов
> уточняется при старте блока. На старте — Next.js 16: Cache Components и
> `"use cache"`, `revalidateTag` с профилем кэша, `updateTag`/`refresh`.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_7.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
