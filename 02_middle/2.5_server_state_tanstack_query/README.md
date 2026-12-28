# Блок 2.5. Server state: TanStack Query

**Длительность:** 2 недели

## Темы
- Отличие server state от client state — зачем отдельная библиотека
- Кэширование: query keys, `staleTime`/`gcTime` (до v5 — `cacheTime`)
- Инвалидация кэша и рефетчинг
- Mutations и optimistic updates
- Пагинация и бесконечная прокрутка (`useInfiniteQuery`) — типовая продуктовая лента
- Обработка ошибок и retry-стратегии

## Файлы (план)
- `01_server_vs_client_state.demo.tsx` / `02_server_vs_client_state.task.tsx`
- `03_caching_query_keys.demo.tsx` / `04_caching_query_keys.task.tsx`
- `05_invalidation_refetch.demo.tsx` / `06_invalidation_refetch.task.tsx`
- `07_mutations_optimistic.demo.tsx` / `08_mutations_optimistic.task.tsx`
- `09_infinite_query.demo.tsx` / `10_infinite_query.task.tsx`
- `11_errors_and_retry.demo.tsx` / `12_errors_and_retry.task.tsx`

> Опирается на Блок 1.12 (`fetch`, отмена запросов, loading/error states, паттерны
> data fetching) — там это делалось руками на `useEffect`, здесь — библиотекой.
> Актуальная версия на старте блока — TanStack Query v5 (`gcTime`).

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_5.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
