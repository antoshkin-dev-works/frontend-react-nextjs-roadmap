# Блок 1.14. Тестирование: основы

**Длительность:** 1 неделя

## Темы

- Vitest: `describe`/`it`/`expect`, тест чистой функции и reducer, запуск тестов
- React Testing Library: `render`, поиск по роли (`getByRole`), `user-event` — клик и
  ввод в поле; проверять то, что видит пользователь, а не state компонента
- Асинхронный тест: `findBy…`, подменённый `fetch` (`vi.fn`) — загрузка и ошибка; что
  тестировать, а что нет

## Файлы (план)

- `01_vitest_basics.demo.ts` + `01_vitest_basics.demo.test.ts` — код под
  тестами и теория в тестах
- `02_vitest_basics.task.ts` + `02_vitest_basics.task.test.ts`
- `02b_vitest_basics.task.ts` + `02b_vitest_basics.task.test.ts` —
  дополнительная практика (10 заданий, 2026-12-02)
- `03_rtl_basics.demo.tsx` + `03_rtl_basics.demo.test.tsx`
- `04_rtl_basics.task.tsx` + `04_rtl_basics.task.test.tsx`
- `05_async_tests.demo.tsx` + `05_async_tests.demo.test.tsx`
- `06_async_tests.task.tsx` + `06_async_tests.task.test.tsx`

Запуск: `npm test` (следит за файлами) / `npm test -- --run` (один прогон).
Просмотрщика у блока нет — интерфейс один: тесты. Имена файлов и запуск
закреплены в `CLAUDE.md`.

> Блок добавлен по решению менти 2026-10-26: базово писать тесты нужно на работе уже
> сейчас. Стоит в конце уровня, без перенумерации 1.11–1.13: в тесты сразу входят формы
> (1.11) и запросы (1.12). Продолжение — Блок 2.9 и 3.11.

## Ассессмент

См. `assessments/ASSESSMENT_Block_1_14.md` (создать при прохождении блока), порог ≥80%.

## Статус

Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-2-уровень-junior-0--junior-ориентир-57-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
