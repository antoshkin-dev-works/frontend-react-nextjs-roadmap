# Блок 2.13. Производительность

**Длительность:** 2 недели

## Темы
- Core Web Vitals (LCP, CLS, INP) — что мерить и как
- Code-splitting и lazy loading (`next/dynamic`, `React.lazy`); tree shaking и анализ
  бандла — что попало в бандл и почему
- Сеть: HTTP-кэш (`Cache-Control`, `ETag`), CDN, `preload`/`preconnect`
- Изображения: `next/image` поверх `srcset`/`<picture>` из Блока 1.2 — lazy loading,
  art direction, современные форматы (WebP/AVIF) в продакшене
- Шрифты: `next/font`, `font-display`, subsetting, variable fonts
- Виртуализация длинных списков и таблиц (TanStack Virtual) — когда она нужна,
  а когда достаточно пагинации из Блока 2.5
- Профилирование через React Profiler, поиск лишних ре-рендеров

## Файлы (план)
- `01_core_web_vitals.demo.md`
- `03_code_splitting_bundle.demo.md` / `04_code_splitting_bundle.task`
- `05_http_cache_cdn.demo.md`
- `07_images_performance.demo.tsx` / `08_images_performance.task.tsx`
- `09_fonts.demo.md`
- `11_virtualization.demo.tsx` / `12_virtualization.task.tsx`
- `13_react_profiler.demo.tsx` / `14_react_profiler.task.tsx`

> Опирается на Блоки 1.2 (изображения, шрифты), 2.5 (пагинация) и 2.7 (кэш Next.js).
> Точный состав и инструменты замера уточняются при старте.

## Ассессмент
См. `assessments/ASSESSMENT_Block_2_13.md` (создать при прохождении блока), порог ≥80%.

## Статус
Актуальный статус — только в [ROADMAP.md](../../ROADMAP.md#часть-3-уровень-middle-ориентир-810-месяцев) (чек-бокс блока) и [PROGRESS.md](../../PROGRESS.md). Этот файл не дублирует статус.
