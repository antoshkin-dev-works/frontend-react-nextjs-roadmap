/*
  Вторая половина цикла: orders.js <-> user.js.

  Этот файл выполняется ПЕРВЫМ из двух. Порядок такой: demo импортирует
  user.js -> user.js импортирует orders.js -> orders.js импортирует
  user.js, но тот уже "в процессе", повторно не заходим -> значит первым
  до конца выполняется тело orders.js, и только потом тело user.js.

  Отсюда и вся ловушка: в этот момент тело user.js ЕЩЁ НЕ РАБОТАЛО.
*/

import { describeUser, DEFAULT_ROLE } from './user.js';

export function formatOrder(id) {
  return `Заказ #${id}`;
}

// Функция из user.js уже доступна: объявления функций связываются раньше,
// чем выполняются тела модулей.
console.log('[orders.js] выполняю тело; describeUser("Аня") ->', describeUser('Аня'));

// А const из user.js — ещё нет. Имя импортировано, но значение не
// присвоено: тело user.js до этой секунды не дошло.
try {
  console.log('[orders.js] читаю DEFAULT_ROLE ->', DEFAULT_ROLE);
} catch (err) {
  console.log(
    '[orders.js] DEFAULT_ROLE прочитать НЕ удалось ->',
    `${err.constructor.name}: ${err.message}`,
  );
}
