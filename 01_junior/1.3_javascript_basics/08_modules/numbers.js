/*
  Файл для ЗАДАНИЙ 3–4 из 08_modules.task.js. Здесь всё уже экспортировано —
  работа будет на стороне импорта.

  Обрати внимание: функция format есть и здесь, и в strings.js. Два
  одноимённых импорта в одном файле «как есть» не уживутся — это и есть
  повод для задания 3.
*/

export function format(value) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function round(value, digits = 0) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function percent(part, total) {
  return round((part / total) * 100, 1);
}
