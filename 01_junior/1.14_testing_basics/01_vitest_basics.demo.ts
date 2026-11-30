/*
  Блок 1.14 · Тема 1: код под тестами — чистые функции и reducer.

  Здесь нет теории: это знакомый по прошлым блокам код, который проверяют
  тесты из парного 01_vitest_basics.demo.test.ts. Тесты читаются сверху
  вниз как пункты demo.
*/

export type Product = {
  id: number;
  title: string;
  price: number;
};

// Скидка в процентах: 2000 ₽ со скидкой 10% → 1800
export function applyDiscount(price: number, percent: number): number {
  if (percent < 0 || percent > 100) {
    throw new RangeError('скидка — от 0 до 100%');
  }
  return price - (price * percent) / 100;
}

// Корзина: add кладёт товар, remove убирает по id
export type CartAction =
  { type: 'add'; product: Product } | { type: 'remove'; id: number };

export function cartReducer(state: Product[], action: CartAction): Product[] {
  switch (action.type) {
    case 'add':
      return [...state, action.product];
    case 'remove':
      return state.filter((product) => product.id !== action.id);
  }
}

// Итог вычисляется из items, а не хранится (Блок 1.9, карточка 1.9-1)
export function total(items: Product[]): number {
  return items.reduce((sum, product) => sum + product.price, 0);
}
