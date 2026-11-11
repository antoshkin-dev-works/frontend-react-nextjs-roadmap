# Блок 1.12. Работа с REST API

**Длительность:** 2 недели

## Темы
- HTTP и браузер: что происходит от ввода URL до отрисовки страницы (DNS → TLS → HTTP →
  DOM/CSSOM → layout/paint), REST: адрес — ресурс, метод — действие; методы и коды
  ответов, заголовки, CORS и preflight, куки vs токен в заголовке
- `fetch`/`axios`; переменные окружения Vite (`import.meta.env`) и почему API-ключ во
  фронтенде виден всем
- `useEffect` + запросы, loading/error states, Error Boundary как страховка от падения
  рендера
- Отмена запросов, паттерны data fetching

## Файлы (план)
- `01_http_and_cors.demo.tsx`
- `02_http_and_cors.task.tsx`
- `03_fetch_basics.demo.tsx`
- `04_fetch_basics.task.tsx`
- `05_loading_error_states.demo.tsx`
- `06_loading_error_states.task.tsx`
- `07_data_fetching_patterns.demo.tsx`
- `08_data_fetching_patterns.task.tsx`

> HTTP/CORS и Error Boundary добавлены аудитом программы 2026-09-08. HTTP идёт **первой**
> темой, до `fetch`: запрос, упавший на preflight или отсутствующем
> `Access-Control-Allow-Origin`, — самая частая причина «ничего не работает» у джуна на
> реальном бэкенде, и чинится она во вкладке Network (Блок 1.7), а не в коде компонента.
> Error Boundary разбирается вместе с loading/error states — это тот же вопрос «что видит
> пользователь, когда сломалось», только на уровне рендера. Блок ещё не начат, поэтому
> нумерация плана переставлена свободно, без буквенных суффиксов.

## Ассессмент
См. `assessments/ASSESSMENT_Block_1_12.md` (создать при прохождении блока).

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-2-уровень-junior-0--junior-ориентир-57-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
