/*
  Блок 1.14 · Тема 2: код под вашими тестами — React-компоненты.

  Компоненты знакомые по прошлым блокам (каталог, количество, список), но
  в новых формах. Тесты к ним пишете вы — в парном
  04_rtl_basics.task.test.tsx. Техники — только из demo 03 (п. 1–4).
*/
import { useState } from 'react';

export type Product = {
  id: number;
  title: string;
  price: number;
};

const toaster: Product = { id: 1, title: 'Тостер', price: 2000 };
const candle: Product = { id: 2, title: 'Свеча', price: 300 };
const blanket: Product = { id: 3, title: 'Плед', price: 1200 };

const catalog: Product[] = [toaster, candle, blanket];

// Каталог с поиском по названию: контролируемое поле, кнопка сброса,
// число найденных товаров и сам список
export function SearchPanel() {
  const [query, setQuery] = useState('');
  const found = catalog.filter((product) =>
    product.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section>
      <h2>Каталог</h2>
      <label>
        Поиск товара
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <button type="button" onClick={() => setQuery('')}>
        Сбросить
      </button>
      <p>Найдено: {found.length}</p>
      <ul>
        {found.map((product) => (
          <li key={product.id}>{product.title}</li>
        ))}
      </ul>
    </section>
  );
}

// Переключатель «В избранное» ↔ «В избранном»: одна кнопка, текст
// зависит от state
export function WishButton() {
  const [wished, setWished] = useState(false);

  return (
    <button type="button" onClick={() => setWished(!wished)}>
      {wished ? 'В избранном' : 'В избранное'}
    </button>
  );
}

// Количество тостеров и итог: контролируемое числовое поле и
// вычисленный итог (Блок 1.9, карточка 1.9-1)
export function QuantityField() {
  const [count, setCount] = useState(1);

  return (
    <section>
      <h2>Тостеры</h2>
      <label>
        Количество
        <input
          type="number"
          value={count}
          onChange={(event) => setCount(Number(event.target.value))}
        />
      </label>
      <p>
        Тостеров: {count}, итого: {count * toaster.price} ₽
      </p>
    </section>
  );
}

// Список покупок: у каждой строки кнопка «Убрать»; видимый текст у
// кнопок одинаковый, различает их доступное имя (aria-label)
export function ShoppingList() {
  const [items, setItems] = useState<Product[]>([toaster, candle]);

  return (
    <section>
      <h2>Список покупок</h2>
      <p>Осталось: {items.length}</p>
      <ul>
        {items.map((product) => (
          <li key={product.id}>
            {product.title}
            <button
              type="button"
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
