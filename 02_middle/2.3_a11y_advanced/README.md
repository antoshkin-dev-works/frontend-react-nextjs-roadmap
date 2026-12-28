# Блок 2.3. Продвинутая доступность (a11y)

**Длительность:** 2 недели

## Темы
- WCAG: уровни соответствия (A/AA/AAA), как проводить аудит (axe DevTools, Lighthouse)
- ARIA-паттерны для сложных виджетов: combobox, табы, аккордеон, custom select
- Focus management в SPA: перевод фокуса при смене роута/открытии модалки, focus trap
- `aria-live` в сложных сценариях: очередь уведомлений, состояние загрузки списков
- Тестирование скринридерами (NVDA/VoiceOver обзорно), автоматизированные a11y-тесты
  в CI (`jest-axe`/`axe-playwright`)

## Файлы (план)
- `01_wcag_audit.demo.md` — шпаргалка: уровни WCAG, axe DevTools, Lighthouse
- `03_aria_widgets.demo.tsx` / `04_aria_widgets.task.tsx`
- `05_focus_management.demo.tsx` / `06_focus_management.task.tsx`
- `07_aria_live.demo.tsx` / `08_aria_live.task.tsx`
- `09_a11y_testing.demo.md` — скринридеры обзорно, axe в CI

> Основы (семантика, `label`, `alt`, порядок заголовков) — уже в Блоке 1.1. Здесь —
> аудит целого приложения и доступность сложных интерактивных компонентов. Модалки
> из Блока 2.2 (порталы) разбираются здесь вместе с focus trap.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_3.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
