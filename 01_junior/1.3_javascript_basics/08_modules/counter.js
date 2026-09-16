/*
  Файл для ЗАДАНИЙ 5, 6 и 8 из 08_modules.task.js.

  Внутри — состояние (value), которое живёт в модуле. Оно пригодится в
  задании 8: модуль выполняется один раз, поэтому состояние у всех
  импортирующих общее.
*/

let value = 0;

function increment() {
  value += 1;
  return value;
}

function current() {
  return value;
}

// Именованный экспорт — уже готов, трогать не нужно (ЗАДАНИЕ 6).
export const label = 'счётчик заказов';

// YOUR CODE HERE (ЗАДАНИЕ 5: сделать default-экспортом объект с
// increment и current — так, чтобы состояние value осталось приватным)

export default { increment, current };
