# Блок 1.7. Инструменты, Git-workflow и отладка

**Длительность:** 1 неделя

## Темы
- Git/GitHub: ветки, PR, commit conventions, разрешение конфликтов, `rebase` vs `merge`
- npm/pnpm, `package.json` и скрипты, Vite
- Базовый ESLint/Prettier
- Chrome DevTools и отладка: Elements и вычисленные стили, Network (запросы, заголовки,
  таймлайн), Sources и точки останова вместо `console.log`, source maps

## Файлы (план)
Инструментальная тема — только demo, без task-файлов и коммитов-упражнений:
- `01_git_github_workflow.demo.md`
- `02_package_managers_vite.demo.md`
- `03_eslint_prettier.demo.md`
- `04_devtools_debugging.demo.md`

> Расширение `.md`, а не `.js`: материал блока — шпаргалки по Git, npm, конфигам и
> DevTools, а не исполняемый код. Это исключение из правила расширений, оно
> зафиксировано в ROADMAP.md → Часть 0 → naming convention.

> Где живёт тулчейн: корневой `package.json` (без `"type": "module"`) держит Prettier,
> ESLint и TypeScript на весь репозиторий, а Vite-проект критерия приёмки лежит в
> `playground/` этой папки со своим `package.json`. Решение и причина — ROADMAP.md →
> Часть 0 → naming convention.

> Тема DevTools добавлена аудитом программы 2026-09-08: отладка была единственным
> ежедневным инструментом продуктового разработчика, которого не было в ROADMAP вообще.
> Осваивается здесь — до первого непонятного бага в React (Блок 1.9).

## Ассессмент
Ассессмента нет — вместо него **критерий приёмки**: в репозитории лежит рабочий проект
Vite + TypeScript + ESLint/Prettier, `npm run dev` и `npm run lint` проходят, а изменения
внесены через отдельную ветку и PR. Настройка окружения проверяется работающим
окружением, а не процентом за вопросы. См. ROADMAP.md → Часть 0 → «Формат
assessment-файлов».

По итогам блока заполняются `STYLE_GUIDE.md` (ESLint/Prettier, naming conventions) и
`TOOLING_GUIDE.md` (точные команды) — сейчас там TODO-заглушки, ссылающиеся на этот блок.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-2-уровень-junior-0--junior-ориентир-57-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
