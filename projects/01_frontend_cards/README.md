# Фронтенд-карточки

Учебное приложение для повторения фронтенда по карточкам — Junior-этап
pet-проекта курса (см. `ROADMAP.md` → «Pet-проект: учебное приложение»).
Вырастает из прототипа `01_junior/cards/` (вёрстка и ванильный JS).

## Стек

- React 19 + TypeScript (strict)
- Vite
- ESLint + Prettier

## Запуск

В папке проекта:

```bash
npm ci          # установить зависимости по lock-файлу
npm run dev     # dev-сервер: http://localhost:5173
```

## Проверки

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript (strict)
npm run build      # production-сборка
```

Те же проверки гоняет CI (`.github/workflows/tooling.yml`).

## Структура

```text
01_frontend_cards/
├── index.html          # точка входа Vite
├── src/
│   ├── main.tsx        # монтирование приложения в #root
│   ├── App.tsx         # корневой компонент
│   └── index.css       # базовые стили
├── vite.config.ts
├── tsconfig.json       # код приложения (браузер)
└── tsconfig.node.json  # конфиг Vite (Node)
```
