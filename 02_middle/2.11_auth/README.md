# Блок 2.11. Аутентификация и авторизация

**Длительность:** 2 недели

## Темы
- Better Auth: настройка, провайдеры (Auth.js/NextAuth с 2025 — часть Better Auth,
  только патчи безопасности; встречается в существующих проектах)
- JWT vs сессии — модель хранения токенов
- OAuth-провайдеры (Google, GitHub и т.д.)
- RBAC: разграничение доступа на уровне UI и `proxy.ts` (до Next.js 16 — `middleware.ts`)

## Файлы (план)
- `01_better_auth.demo.md` / `02_better_auth.task` — настройка в Next.js-приложении
- `03_jwt_vs_sessions.demo.md`
- `04_oauth_providers.demo.md` / `05_oauth_providers.task`
- `06_rbac.demo.md` / `07_rbac.task`

> Опирается на Блок 1.12 (куки vs токен, CORS), 1.13 (защищённые маршруты) и 2.6–2.7
> (App Router, Route Handlers). Веб-безопасность вынесена в Блок 2.17.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_11.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
