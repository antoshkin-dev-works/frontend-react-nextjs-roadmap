// Vite собирает и показывает файлы блока в браузере; плагин React
// превращает JSX в вызовы функций React. Запуск: npm run dev
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { sessionApi, startShopServer } from './api-server.ts';

// Учебный API (api-server.ts) запускается вместе со страницей:
// сервер магазина на порту 5174 и /api на самом сервере Vite
function shopApi(): Plugin {
  return {
    name: 'shop-api',
    configureServer(server) {
      const shop = startShopServer();
      // closeAllConnections — и открытые соединения браузера тоже: иначе
      // после перезапуска запросы ещё шли бы на старый сервер
      server.httpServer?.on('close', () => {
        shop.closeAllConnections();
        shop.close();
      });
      server.middlewares.use('/api', sessionApi);
    },
  };
}

export default defineConfig({
  plugins: [react(), shopApi()],
  // Страница — строго на 5173: сервер магазина разрешает чтение только
  // этому origin. Порт занят — Vite остановится с ошибкой, а не уйдёт
  // молча на другой порт, где все примеры CORS сломаются
  server: { port: 5173, strictPort: true },
});
