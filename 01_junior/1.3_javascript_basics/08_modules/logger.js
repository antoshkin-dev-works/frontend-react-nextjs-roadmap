/*
  Файл для ЗАДАНИЯ 10 из 08_modules.task.js — вторая половина цикла.

  Этот файл выполняется ПЕРВЫМ из двух (см. раздел 6 в
  07_modules.demo.js, если забыл, почему именно так).

  Ошибка ниже поймана в try/catch специально: иначе страница падала бы
  целиком и остальные задания не запустились бы. Твоя цель — не убрать
  try/catch, а сделать так, чтобы catch перестал срабатывать.
*/

import { SESSION_PREFIX } from './session-constants.js';

export function logEvent(message) {
  console.log('[logger.js]', message);
}

try {
  console.log('[logger.js] префикс сессии:', SESSION_PREFIX);
} catch (err) {
  console.log(
    '[logger.js] СЛОМАНО ->',
    `${err.constructor.name}: ${err.message}`,
  );
}
