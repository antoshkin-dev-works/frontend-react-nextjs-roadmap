# Frontend React/Next.js Roadmap

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Last Commit](https://img.shields.io/github/last-commit/antoshkin-dev-works/frontend-react-nextjs-roadmap)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20Next.js%20%7C%20TypeScript-61DAFB)
![Status](https://img.shields.io/badge/status-active-success)

Пошаговый путь фронтенд-разработчика: от нуля до Senior. Три уровня, 39 блоков,
gate-критерии перехода и единый источник истины для прогресса — вместо
абстрактного списка тем.

> Инструмент выбирается от задачи, а не от моды.

## О проекте

Репозиторий фиксирует структурированный путь развития frontend-разработчика:
от основ HTML5/CSS3 без сборки — до production-приложений на React 19 и
Next.js (App Router) с тестами, CI/CD и архитектурой на масштаб команды.
Каждая тема закреплена практикой (`demo` + `task` файлы), каждый блок
закрывается ассессментом с порогом ≥80%. Полная программа, принципы
обучения и критерии перехода между уровнями — в [ROADMAP.md](ROADMAP.md).

## Прогресс

| Уровень | Блоки | Статус |
|---|---|---|
| 0 → Junior | [`01_junior`](01_junior) (1.1–1.15 + review/) | 🔄 в процессе |
| Junior → Middle | [`02_middle`](02_middle) (2.1–2.17) | ⏳ заблокировано (см. критерии перехода) |
| Middle → Senior | [`03_senior`](03_senior) (3.1–3.11) | ⏳ заблокировано (см. критерии перехода) |

✅ завершено · 🔄 в процессе · ⏳ запланировано/заблокировано

> 🔴 Эта таблица — краткий снимок. Единственный источник истины по статусу —
> чек-боксы в [ROADMAP.md](ROADMAP.md) и дневник сессий в [PROGRESS.md](PROGRESS.md).

## Стек

- **Языки:** HTML5, CSS3, JavaScript, TypeScript (strict mode с первого дня)
- **Библиотеки/фреймворки:** React 19, Next.js (App Router), TanStack Query,
  Zustand / Redux Toolkit, Prisma
- **Стилизация:** нативный CSS3 (Блок 1.2) → CSS Modules в React/Next.js
  (Блок 2.8). Без Tailwind — осознанный выбор, см. [ROADMAP.md](ROADMAP.md)
- **Тестирование:** Vitest/Jest, React Testing Library, Playwright
- **Инструменты и деплой:** Vite, ESLint/Prettier, Git, GitHub Actions,
  Vercel/Docker

## Установка и запуск

```bash
git clone git@github.com:antoshkin-dev-works/frontend-react-nextjs-roadmap.git
cd frontend-react-nextjs-roadmap
```

До Блока 1.7 (Инструменты и Git-workflow) npm-проекта в репозитории ещё нет —
файлы `01_junior/1.1_.../*.demo.html` и `*.task.html` открываются напрямую в
браузере, сборка не нужна. `npm install && npm run dev` станут актуальны
после настройки Vite в Блоке 1.7.

## Структура репозитория

```
frontend-react-nextjs-roadmap/
├── .github/workflows/    — CI (markdown link-check)
├── .claude/skills/       — commit, senior-frontend (менторский скилл)
├── 01_junior/            — блоки 1.1–1.15 + review/ (спейсд-репетишн)
│   └── 1.1_html5_semantics_a11y/
│       ├── 01_semantic_html.demo.html
│       ├── 02_semantic_html.task.html
│       └── ...
├── 02_middle/            — заглушка, разворачивается после перехода с Junior
├── 03_senior/            — заглушка, разворачивается после перехода с Middle
├── practice/             — свободная практика вне блочной структуры (аналог programms/
│                           в python-practice), не участвует в гейтах перехода
├── projects/             — pet-проекты уровней; в отличие от practice/, участвует
│                           в гейтах перехода (чек-боксы — в ROADMAP.md)
├── assessments/          — ASSESSMENT_Block_X_Y.md / REASSESSMENT_Block_X_Y.md
├── CLAUDE.md             — конвенции для AI-ассистента
├── PROGRESS.md           — дневник сессий (источник статуса)
├── SKILLS.md             — матрица компетенций: уровень 0–4 + доказательство
├── STYLE_GUIDE.md        — ESLint/Prettier + TypeScript naming conventions
├── TOOLING_GUIDE.md      — порядок проверки: eslint → prettier → tsc → тесты → dev-сервер
├── ROADMAP.md            — полная программа курса
├── .gitattributes        — LF везде, независимо от ОС контрибьютора
├── LICENSE
└── README.md
```

## Контакты

- GitHub: [antoshkin-dev-works](https://github.com/antoshkin-dev-works)
- Портфолио: [antoshkindev.ru](https://antoshkindev.ru/?lang=ru)

## Лицензия

Проект распространяется под лицензией MIT — см. файл [LICENSE](./LICENSE).
