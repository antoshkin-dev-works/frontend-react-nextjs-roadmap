// Vite собирает приложение и запускает dev-сервер; плагин React
// превращает JSX в вызовы функций React. Запуск: npm run dev.
// Vitest берёт настройки тестов отсюда же: npm run test:run
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Порт как у блоков курса: занят — Vite остановится с ошибкой,
  // а не уйдёт молча на другой
  server: { port: 5173, strictPort: true },
  test: {
    // Экранные тесты: DOM в Node подменяет jsdom
    environment: 'jsdom',
    // matchers jest-dom и очистка DOM между тестами
    setupFiles: './src/setupTests.ts',
    // Тест — файл *.test.ts(x) рядом с кодом
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
