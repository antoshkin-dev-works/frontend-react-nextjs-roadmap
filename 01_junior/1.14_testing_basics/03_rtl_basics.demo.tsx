/*
  Блок 1.14 · Тема 2: код под тестами — React-компоненты.

  Здесь нет теории: это знакомые по прошлым блокам компоненты, которые
  проверяют тесты из парного 03_rtl_basics.demo.test.tsx. Тесты читаются
  сверху вниз как пункты demo.
*/
import { useState } from 'react';

export type Product = {
  id: number;
  title: string;
  price: number;
};

const toaster: Product = { id: 1, title: 'Тостер', price: 2000 };
const candle: Product = { id: 2, title: 'Свеча', price: 300 };

// Корзина: список товаров, у каждого кнопка «Убрать». Итог вычисляется
// из items, а не хранится (Блок 1.9, карточка 1.9-1)
export function Cart() {
  const [items, setItems] = useState<Product[]>([toaster, candle]);
  const total = items.reduce((sum, product) => sum + product.price, 0);

  return (
    <section>
      <h2>Корзина</h2>
      <p>
        Товаров: {items.length}, итого: {total} ₽
      </p>
      <ul>
        {items.map((product) => (
          <li key={product.id}>
            {product.title}
            <button
              type="button"
              // Доступное имя: текст у всех кнопок одинаковый, а
              // пользователь и скринридер слышат «Убрать Свеча»
              aria-label={`Убрать ${product.title}`}
              onClick={() =>
                setItems(items.filter((item) => item.id !== product.id))
              }
            >
              Убрать
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Количество тостеров и итог: контролируемое поле и вычисленный итог
export function QuantityField() {
  const [count, setCount] = useState(1);

  return (
    <>
      <label>
        Количество
        <input
          type="number"
          value={count}
          onChange={(event) => setCount(Number(event.target.value))}
        />
      </label>
      <p>Итого: {count * toaster.price} ₽</p>
    </>
  );
}
