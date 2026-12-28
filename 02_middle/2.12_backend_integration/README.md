# Блок 2.12. Backend-интеграция

**Длительность:** 3 недели

## Темы
- REST vs GraphQL — trade-offs для фронтенда
- OpenAPI/Swagger: чтение контракта бэкенда и генерация типизированного клиента
- tRPC: типобезопасный API-слой без кодогенерации
- Prisma ORM: схема, клиент, базовые CRUD
- Миграции Prisma
- Real-time: WebSocket и SSE — подключение и переподключение (проектирование
  real-time-системы — Блок 3.9)

## Файлы (план)
- `01_rest_vs_graphql.demo.md`
- `03_openapi_client.demo.ts` / `04_openapi_client.task.ts`
- `05_trpc.demo.md` / `06_trpc.task`
- `07_prisma_crud.demo.md` / `08_prisma_crud.task`
- `09_prisma_migrations.demo.md`
- `11_websocket_sse.demo.tsx` / `12_websocket_sse.task.tsx`

> Опирается на Блок 1.12 (REST, HTTP) и 2.7 (Route Handlers). На старте — Prisma 7
> (Rust-free клиент, `prisma.config.ts`, driver adapters); состав уточняется при старте.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_12.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
