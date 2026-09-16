/*
  Файл для ЗАДАНИЙ 7–8 из 08_modules.task.js — «бочка» (barrel).

  Сейчас пустой: сам ничего не объявляет и ничего не пере-экспортирует.
  Задача — сделать его единым входом в папку 08_modules/.
*/

// ЗАДАНИЕ 7: Файл 08_modules/index.js — пустая «бочка». Сделайте его
// единым входом в папку: пере-экспортируйте из него
//   — capitalize и slugify из strings.js,
//   — round из numbers.js,
//   — default из counter.js под именем orderCounter.
// Здесь ничего импортировать пока не нужно — только заполнить index.js.
// Готово, когда следующее задание сможет импортировать всё это из
// './08_modules/index.js'.

// YOUR CODE HERE (ЗАДАНИЕ 7)

export { capitalize, slugify } from './strings.js';
export { round } from './numbers.js';
export { default as orderCounter } from './counter.js';
