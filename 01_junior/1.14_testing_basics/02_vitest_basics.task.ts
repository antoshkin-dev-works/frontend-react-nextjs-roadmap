/*
  Блок 1.14 · Тема 1: задания — код под вашими тестами.

  Два бага спрятаны здесь: их находят тесты заданий 6 и 7. Найденный
  тестом баг исправляется в этом файле — после правки тест зелёный.
  Остальные функции верные: тесты на них просто фиксируют требование.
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
      state.push(action.product);
      return state;
    case 'remove':
      return state.filter((product) => product.id !== action.id);
  }
}

// Итог корзины в рублях
export function total(items: Product[]): number {
  return items.reduce((sum, product) => sum + product.price, 0) / 100;
}
