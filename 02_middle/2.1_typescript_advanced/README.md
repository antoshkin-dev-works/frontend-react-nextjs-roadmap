# Блок 2.1. TypeScript продвинутый

**Длительность:** 2 недели

## Темы
- Generics глубже: constraints, defaults, generic-компоненты и хуки
- Utility types: `Partial`, `Pick`, `Omit`, `Record`, `Readonly` и другие из коробки
- Discriminated unions и exhaustive checking (`never`)
- Type narrowing: type guards, `in`, `instanceof`, пользовательские предикаты
- Mapped types и conditional types
- `as const`, `satisfies`; `.d.ts` для библиотек без типов; строгие флаги `tsconfig`
  (`noUncheckedIndexedAccess`)

## Файлы (план)
- `01_generics_deep.demo.tsx` / `02_generics_deep.task.tsx`
- `03_utility_types.demo.tsx` / `04_utility_types.task.tsx`
- `05_discriminated_unions.demo.tsx` / `06_discriminated_unions.task.tsx`
- `07_type_narrowing.demo.tsx` / `08_type_narrowing.task.tsx`
- `09_mapped_conditional.demo.tsx` / `10_mapped_conditional.task.tsx`
- `11_as_const_satisfies_dts.demo.tsx` / `12_as_const_satisfies_dts.task.tsx`

> Первый блок уровня: TypeScript strict без `any` из Блока 1.8 закрепляется
> системно — на типах, а не на выводе из примеров. База (union/intersection,
> введение в generics) — Блок 1.8; размеченные объединения и `never` там
> только забегали вперёд (темы 03/04), здесь уже полноценные темы.
> В `tsconfig.json` блока включён `noUncheckedIndexedAccess: true` — строгий
> флаг из темы 6 действует на весь код блока.

## Как запустить
В папке `02_middle/2.1_typescript_advanced`:
- `npm ci` → `npm run dev` → `http://localhost:5173/#01_generics_deep.demo`
  (`npm run dev` показывает список файлов блока; файл — в адресе после `#`);
- `npm run typecheck` и `npm run lint` — проверка перед сдачей задания.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_1.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
