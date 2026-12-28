# Блок 2.2. React продвинутый

**Длительность:** 3 недели

## Темы
- Context API глубже (база — Блок 1.10): несколько независимых контекстов
- Кастомные хуки глубже (база — Блок 1.10): выделение логики, конвенции именования
- Компаунд-компоненты (compound components)
- Render props и паттерны композиции (composition over inheritance)
- Как React рендерит: реконсиляция, батчинг обновлений, роль `key`; конкурентный
  рендеринг — `useTransition`, `useDeferredValue`
- `React.memo`, мемоизация компонентов и её границы; React Compiler — что он
  мемоизирует сам
- Порталы: модалки, дропдауны и тултипы вне потока документа (в паре с focus
  management из Блока 2.3)
- React 19: Actions, `useActionState`, `useOptimistic`, `use` — что из этого заменяет
  ручные loading/error состояния из Блока 1.12; React 19.2: `useEffectEvent`, `<Activity>`

## Файлы (план)
- `01_context_deep.demo.tsx` / `02_context_deep.task.tsx`
- `03_custom_hooks_deep.demo.tsx` / `04_custom_hooks_deep.task.tsx`
- `05_compound_components.demo.tsx` / `06_compound_components.task.tsx`
- `07_render_props_composition.demo.tsx` / `08_render_props_composition.task.tsx`
- `09_rendering_and_concurrent.demo.tsx` / `10_rendering_and_concurrent.task.tsx`
- `11_memo_and_compiler.demo.tsx` / `12_memo_and_compiler.task.tsx`
- `13_portals.demo.tsx` / `14_portals.task.tsx`
- `15_react19_features.demo.tsx` / `16_react19_features.task.tsx`

> Опирается на Блоки 1.9–1.10 (компоненты, состояние, хуки) и 1.12
> (loading/error states). Порталы идут в паре с focus management из Блока 2.3.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_2.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
