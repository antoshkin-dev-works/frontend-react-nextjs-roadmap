# Блок 2.17. Веб-безопасность приложения на Next.js

**Длительность:** 2 недели

## Темы
- CSRF в мутациях: как Next.js защищает Server Actions (сверка `Origin`) и где этой
  защиты нет (Route Handlers); флаги кук сессии `HttpOnly`/`Secure`/`SameSite`
- XSS в Next.js: пользовательский HTML и Markdown — санитизация на сервере; заголовки
  безопасности в `next.config` — базово (CSP целиком — Блок 3.7)
- Утечка серверных данных в клиент: что уходит в props клиентских компонентов,
  `server-only`, переменные `NEXT_PUBLIC_`
- Авторизация на сервере: проверка прав в каждом Server Action и Route Handler, а не
  только в UI и `proxy.ts`

## Файлы (план)
- `01_csrf_server_actions.demo.md` / `02_csrf_server_actions.task`
- `03_xss_sanitize_and_headers.demo.md` / `04_xss_sanitize_and_headers.task`
- `05_server_data_leaks.demo.md` / `06_server_data_leaks.task`
- `07_server_authorization.demo.md` / `08_server_authorization.task`

> Основы (XSS в React, токен, секреты) — в Блоке 1.15, аутентификация — в 2.11. Стоит
> последним блоком уровня: проверяется приложение, собранное за весь Middle
> (2.6–2.7, 2.11–2.12). Состав уточняется при старте.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_17.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
