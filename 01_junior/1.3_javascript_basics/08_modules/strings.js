/*
  Файл для ЗАДАНИЙ 1–2 из 08_modules.task.js.

  Функции уже написаны и работают. Не хватает ровно одного: они никак не
  помечены как публичные, поэтому снаружи их не видно.
*/

export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function truncate(text, max) {
  return text.length <= max ? text : `${text.slice(0, max)}…`;
}

function slugify(text) {
  return text.toLowerCase().split(' ').join('-');
}

// Тёзка функции format из numbers.js — специально. Пригодится в ЗАДАНИИ 3.
function format(text) {
  return text.trim().split(/\s+/).join(' ');
}

// YOUR CODE HERE (ЗАДАНИЕ 2: экспорт списком — slugify и format)
export { slugify, format };
