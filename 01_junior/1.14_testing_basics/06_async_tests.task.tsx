/*
  Блок 1.14 · Тема 3: код под вашими тестами — компоненты с загрузкой.

  Два экрана, знакомые по Блоку 1.12: список с сервера и цена доставки
  по кнопке. Тесты к ним пишете вы — в парном
  06_async_tests.task.test.tsx. Техники — только из demo 03 (п. 1–4) и
  demo 05 (п. 1–4); пункт указан у каждого задания.
*/
import { useEffect, useState } from 'react';

export type CatalogProduct = {
  id: number;
  title: string;
  price: number;
};

// Ответ, который тесты подставляют вместо сервера
export const catalog: CatalogProduct[] = [
  { id: 1, title: 'Тостер', price: 2000 },
  { id: 2, title: 'Чайник', price: 1500 },
  { id: 3, title: 'Плед', price: 1200 },
];

type CatalogState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: CatalogProduct[] };

// Каталог с сервера: пока ответа нет — «Загрузка каталога…», ошибка
// сервера — своё сообщение, данные — список названий
export function CatalogList() {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });

  useEffect(() => {
    async function load() {
      const response = await fetch('/api/catalog');

      if (!response.ok) {
        setState({ status: 'error' });
        return;
      }

      const items = (await response.json()) as CatalogProduct[];
      setState({ status: 'ready', items });
    }

    load();
  }, []);

  if (state.status === 'loading') {
    return <p>Загрузка каталога…</p>;
  }

  if (state.status === 'error') {
    return <p>Каталог не загрузился</p>;
  }

  return (
    <ul>
      {state.items.map((product) => (
        <li key={product.id}>{product.title}</li>
      ))}
    </ul>
  );
}

type QuoteState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; price: number };

// Стоимость доставки: запрос уходит по кнопке, не при монтировании.
// Пока считаем — «Считаем…», ошибка — своё сообщение, данные — цена
export function DeliveryQuote() {
  const [state, setState] = useState<QuoteState>({ status: 'idle' });

  async function calculate() {
    setState({ status: 'loading' });
    const response = await fetch('/api/delivery');

    if (!response.ok) {
      setState({ status: 'error' });
      return;
    }

    const data = (await response.json()) as { price: number };
    setState({ status: 'ready', price: data.price });
  }

  return (
    <section>
      <button type="button" onClick={calculate}>
        Рассчитать доставку
      </button>
      {state.status === 'loading' && <p>Считаем…</p>}
      {state.status === 'error' && <p>Доставка недоступна</p>}
      {state.status === 'ready' && <p>Доставка: {state.price} ₽</p>}
    </section>
  );
}
