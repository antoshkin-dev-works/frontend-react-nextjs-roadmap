/*
  Файл для ЗАДАНИЯ 10 из 08_modules.task.js — первая половина цикла.

  session.js импортирует logger.js, а logger.js импортирует обратно
  session.js. Цикл сам по себе страницу не роняет — ломается доступ к
  значению, см. logger.js.
*/

import { logEvent } from './logger.js';

export const SESSION_PREFIX = 'sess';

export function createSessionId(n) {
  return `${SESSION_PREFIX}-${n}`;
}

logEvent('session.js выполнил тело');
