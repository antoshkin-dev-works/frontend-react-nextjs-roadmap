/*
  Файл для ЗАДАНИЙ 7–8 из 08_modules.task.js — «бочка» (barrel).

  Сейчас пустой: сам ничего не объявляет и ничего не пере-экспортирует.
  Задача — сделать его единым входом в папку 08_modules/.
*/

// YOUR CODE HERE (ЗАДАНИЕ 7)

export { capitalize, slugify } from './strings.js';
export { round } from './numbers.js';
export { default as orderCounter } from './counter.js';
