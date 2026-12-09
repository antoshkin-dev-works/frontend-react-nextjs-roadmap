// Vite собирает и показывает файлы блока в браузере; плагин React
// превращает JSX в вызовы функций React. Запуск: npm run dev
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Страница — строго на 5173, как в остальных блоках: порт занят —
  // Vite остановится с ошибкой, а не уйдёт молча на другой
  server: { port: 5173, strictPort: true },
});
