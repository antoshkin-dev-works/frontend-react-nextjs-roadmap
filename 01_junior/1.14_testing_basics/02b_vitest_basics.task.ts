/*
  Блок 1.14 · Тема 1: дополнительная практика — код под вашими тестами.

  Случаи те же по смыслу, что в demo 01 (корзина, цены, итоги), но
  другие: больше границ и форм поведения. Техники — только из demo 01
  (п. 1–9) и из закрытого 02_vitest_basics.task.test.ts.

  Один баг спрятан здесь: его находит задание 8. Найденный тестом баг
  исправляется в этом файле — после правки тест зелёный.
*/

export type Product = {
  id: number;
  title: string;
  price: number;
};

// Сколько позиций в корзине
export function countItems(items: Product[]): number {
  return items.length;
}

// Пустая ли корзина
export function isCartEmpty(items: Product[]): boolean {
  return items.length === 0;
}

// Итог корзины в рублях
export function total(items: Product[]): number {
  return items.reduce((sum, product) => sum + product.price, 0);
}

// Средняя цена товара. Пустая корзина — ошибка: среднее не определено.
export function averagePrice(items: Product[]): number {
  if (items.length === 0) {
    throw new RangeError('пустая корзина');
  }
  return total(items) / items.length;
}

// Слово после числа: 1 товар, 2 товара, 5 товаров.
// Исключение — 11–14: всегда «товаров» (11 товаров, 12 товаров).
export function positionWord(count: number): string {
  const lastTwo = count % 100;
  const lastDigit = count % 10;

  if (lastTwo >= 11 && lastTwo <= 14) {
    return 'товаров';
  }
  if (lastDigit === 1) {
    return 'товар';
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return 'товара';
  }
  return 'товаров';
}

// Корзина: add кладёт товар, remove убирает по id, clear очищает
export type CartAction =
  | { type: 'add'; product: Product }
  | { type: 'remove'; id: number }
  | { type: 'clear' };

export function cartReducer(state: Product[], action: CartAction): Product[] {
  switch (action.type) {
    case 'add':
      return [...state, action.product];
    case 'remove':
      return state.filter((product) => product.id !== action.id);
    case 'clear':
      return [];
  }
}

// Товары «не дороже maxPrice»: товар ровно за maxPrice входит в выборку
export function filterByMaxPrice(
  items: Product[],
  maxPrice: number,
): Product[] {
  return items.filter((product) => product.price <= maxPrice);
}
