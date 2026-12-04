/*
  Блок 1.14 · Тема 3: код под тестами — компонент с загрузкой.

  Здесь нет теории: компонент знаком по Блоку 1.12 (запрос в useEffect,
  экраны loading/error). Его проверяют тесты из парного
  05_async_tests.demo.test.tsx.
*/
import { useEffect, useState } from 'react';

export type Product = {
  id: number;
  title: string;
  price: number;
};

// Ответ, который тесты подставляют вместо сервера: в настоящем
// приложении этот массив приходит с /api/products
export const demoProducts: Product[] = [
  { id: 1, title: 'Тостер', price: 2000 },
  { id: 2, title: 'Свеча', price: 300 },
];

// Три экрана загрузки — размеченное объединение из Блока 1.8
type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: Product[] };

// Список товаров с сервера: пока ответа нет — «Загрузка…», ошибка
// сервера — своё сообщение, данные — список
export function ProductList() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    async function load() {
      const response = await fetch('/api/products');

      if (!response.ok) {
        setState({ status: 'error' });
        return;
      }

      const items = (await response.json()) as Product[];
      setState({ status: 'ready', items });
    }

    load();
  }, []);

  if (state.status === 'loading') {
    return <p>Загрузка…</p>;
  }

  if (state.status === 'error') {
    return <p>Не удалось загрузить товары</p>;
  }

  return (
    <ul>
      {state.items.map((product) => (
        <li key={product.id}>{product.title}</li>
      ))}
    </ul>
  );
}
