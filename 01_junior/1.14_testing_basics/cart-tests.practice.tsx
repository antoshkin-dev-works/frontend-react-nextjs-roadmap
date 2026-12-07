/*
  Блок 1.14 · Ассессмент, Часть 2: код под вашими тестами — корзина и хит.

  Тесты к нему — в парном cart-tests.practice.test.tsx. Этот файл менять
  не нужно: проверяются требования из файла тестов.

  Импорты для тестов: totalPrice, cartReducer, CartPanel, BestSeller,
  toaster.
*/
import { useEffect, useState } from 'react';

export type CartItem = {
  title: string;
  price: number;
};

export const toaster: CartItem = { title: 'Тостер', price: 2000 };

// Итог корзины в рублях
export function totalPrice(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

export type CartState = CartItem[];

export type CartAction =
  { type: 'add'; item: CartItem } | { type: 'remove'; title: string };

// Добавить или убрать товар — как в demo 01, п. 5
export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add':
      return [...state, action.item];
    case 'remove':
      return state.filter((item) => item.title !== action.title);
  }
}

// Экран корзины: счётчик, кнопка добавления, список названий
export function CartPanel() {
  const [items, setItems] = useState<CartItem[]>([toaster]);

  function addKettle() {
    setItems((current) => [...current, { title: 'Чайник', price: 1500 }]);
  }

  return (
    <section>
      <h2>Корзина</h2>
      <p>Товаров: {items.length}</p>
      <button type="button" onClick={addKettle}>
        Добавить чайник
      </button>
      <ul>
        {items.map((item) => (
          <li key={item.title}>{item.title}</li>
        ))}
      </ul>
    </section>
  );
}

type BestSellerState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; title: string };

// Хит недели: загрузка при монтировании — как ProductList в demo 05
export function BestSeller() {
  const [state, setState] = useState<BestSellerState>({ status: 'loading' });

  useEffect(() => {
    async function load() {
      const response = await fetch('/api/best-seller');

      if (!response.ok) {
        setState({ status: 'error' });
        return;
      }

      const data = (await response.json()) as { title: string };
      setState({ status: 'ready', title: data.title });
    }

    load();
  }, []);

  if (state.status === 'loading') {
    return <p>Ищем хит…</p>;
  }

  if (state.status === 'error') {
    return <p>Хит не найден</p>;
  }

  return <p>Хит: {state.title}</p>;
}
