# Блок 1.9. React: основы

**Длительность:** 4 недели

## Темы
- JSX, функциональные компоненты, чистота компонента; стили компонентов: `className`,
  условные классы
- Props и их типизация (`children: ReactNode`)
- `useState`, обработка событий: render и commit, state как снимок, функция-обновитель
  `setX(x => x + 1)`, иммутабельное обновление объектов и массивов, типизация событий
  (`ChangeEvent<HTMLInputElement>`) и `useState<T>`
- Условный рендеринг, списки/keys
- Где живёт состояние: поднятие состояния, state без дублей (вычислять, а не хранить
  копию), сброс состояния через `key`

## Файлы (план)
- `01_jsx_and_components.demo.tsx`
- `02_jsx_and_components.task.tsx`
- `03_props.demo.tsx`
- `04_props.task.tsx`
- `05_state_basics.demo.tsx`
- `06_state_basics.task.tsx`
- `07_lists_and_keys.demo.tsx`
- `08_lists_and_keys.task.tsx`
- `09_state_structure.demo.tsx`
- `10_state_structure.task.tsx`

## Как запустить
В папке блока: `npm install` (один раз), затем `npm run dev` и открыть
адрес из терминала — слева список demo/task-файлов. В task-файле у каждого
задания ✓ или ✗: разметка сверяется с ожидаемой посимвольно. Проверка
типов — `npm run typecheck`, линт — `npm run lint`. Подробнее —
TOOLING_GUIDE.md → «Блок 1.9».

## Ассессмент
См. `assessments/ASSESSMENT_Block_1_9.md`. Практическая часть — файл
`shop-cart.tsx` в этой папке, в просмотрщике — «shop-cart».

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-2-уровень-junior-0--junior-ориентир-57-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
