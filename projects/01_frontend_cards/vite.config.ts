// Vite собирает приложение и запускает dev-сервер; плагин React
// превращает JSX в вызовы функций React. Запуск: npm run dev
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Порт как у блоков курса: занят — Vite остановится с ошибкой,
  // а не уйдёт молча на другой
  server: { port: 5173, strictPort: true },
});
