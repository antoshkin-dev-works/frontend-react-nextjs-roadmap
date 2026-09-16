/*
  Файл для ЗАДАНИЯ 10 из 08_modules.task.js — первая половина цикла.

  session.js импортирует logger.js, а logger.js импортирует обратно
  session.js. Цикл сам по себе страницу не роняет — ломается доступ к
  значению, см. logger.js.
*/

import { SESSION_PREFIX } from './session-constants.js';
import { logEvent } from './logger.js';

export { SESSION_PREFIX };

export function createSessionId(n) {
  logEvent(`создаю сессию ${n}`);
  return `${SESSION_PREFIX}-${n}`;
}

logEvent('session.js выполнил тело');
