# Блок 1.10. React хуки

**Длительность:** 3 недели

## Темы
- `useEffect` (жизненный цикл, cleanup); когда эффект не нужен; почему в StrictMode эффект
  запускается дважды
- `useRef`
- `useMemo`/`useCallback`: зачем нужна мемоизация и что теперь делает React Compiler
- Правила хуков
- `useReducer` и `useContext` — базово: состояние, которое меняется многими
  способами, данные без prop drilling
- Свои хуки — базово: вынести повторяющуюся логику в функцию `use…` (`useLocalStorage`,
  `useToggle`)

## Файлы (план)
- `01_useEffect.demo.tsx`
- `02_useEffect.task.tsx`
- `03_useRef.demo.tsx`
- `04_useRef.task.tsx`
- `05_useMemo_useCallback.demo.tsx`
- `06_useMemo_useCallback.task.tsx`
- `07_rules_of_hooks.demo.tsx`
- `08_rules_of_hooks.task.tsx`
- `09_useReducer_useContext.demo.tsx`
- `10_useReducer_useContext.task.tsx`
- `11_custom_hooks.demo.tsx`
- `12_custom_hooks.task.tsx`

## Как запустить
В папке блока: `npm install` (один раз), затем `npm run dev` и открыть
адрес из терминала — слева список demo/task-файлов. Проверка типов —
`npm run typecheck`, линт — `npm run lint`. Устроено, как в Блоке 1.9 —
TOOLING_GUIDE.md → «Блок 1.9».

## Ассессмент
См. `assessments/ASSESSMENT_Block_1_10.md`; практика (Часть 2) — `shop-hooks.tsx` в этой
папке.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-2-уровень-junior-0--junior-ориентир-57-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
