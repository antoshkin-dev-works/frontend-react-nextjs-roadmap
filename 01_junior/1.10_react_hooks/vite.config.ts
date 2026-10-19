// Vite собирает и показывает файлы блока в браузере; плагин React
// превращает JSX в вызовы функций React. Запуск: npm run dev
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
