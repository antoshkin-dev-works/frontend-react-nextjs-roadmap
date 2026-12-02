// Vitest берёт настройки тестов отсюда: тесты — часть Vite-проекта блока.
// Запуск: npm test (следит за файлами) / npm test -- --run (один прогон).
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Экранные тесты: DOM в Node подменяет jsdom
    environment: 'jsdom',
    // matchers jest-dom и очистка DOM между тестами
    setupFiles: './setup-tests.ts',
    // Тест — файл *.test.ts(x) рядом с материалом блока
    include: ['*.test.ts', '*.test.tsx'],
  },
});
