/*
  Блок 1.14 · Тема 2: задания — ваши тесты на компоненты

  Как решать: под каждым заданием стоит it.todo('…') — требование в
  названии. Замените it.todo на it с телом: render → действие → expect.
  Пустой it без expect ничего не проверяет — такой шаг не решён.
  После каждого задания: npm test -- --run. Бэклог видно по числу todo в
  отчёте: был todo — стал пройденный тест.

  Техники здесь только из demo 03 (пункты указаны у заданий). Компоненты
  под тестами — в 04_rtl_basics.task.tsx. Тест проверяет то, что видит
  пользователь: текст, роли и подписи. State компонента тест не читает.

  any не использовать. Проверка — npm run typecheck и npm run lint.

  Счёт: шаг решён, когда тест написан по требованию, проходит и проверяет
  одно требование. Каждый шаг — отдельный коммит.
*/
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  QuantityField,
  SearchPanel,
  ShoppingList,
  WishButton,
} from './04_rtl_basics.task';

describe('SearchPanel', () => {
  // ЗАДАНИЕ 1 (demo 03, п. 1): после рендера на экране заголовок
  // «Каталог» — найдите его по роли heading.
  it('заголовок «Каталог» на экране', () => {
    render(<SearchPanel />);

    expect(
      screen.getByRole('heading', { name: 'Каталог' }),
    ).toBeInTheDocument();
  });

  // ЗАДАНИЕ 2 (demo 03, п. 3): в пустое поле «Поиск товара» введите
  // «све» — на экране «Найдено: 1».
  it('поиск «све» — найдено 1', async () => {
    const user = userEvent.setup();
    render(<SearchPanel />);
    const input = screen.getByRole('textbox', { name: 'Поиск товара' });

    await user.clear(input);
    await user.type(input, 'све');

    expect(screen.getByText('Найдено: 1')).toBeInTheDocument();
  });

  // ЗАДАНИЕ 3 (demo 03, п. 3): введите в поле «чайник» — на экране
  // «Найдено: 0».
  it('поиск «чайник» — найдено 0', async () => {
    const user = userEvent.setup();
    render(<SearchPanel />);
    const input = screen.getByRole('textbox', { name: 'Поиск товара' });

    await user.type(input, 'чайник');

    expect(screen.getByText('Найдено: 0')).toBeInTheDocument();
  });

  // ЗАДАНИЕ 4 (сложнее; demo 03, п. 3, потом п. 2): введите «све»,
  // затем нажмите «Сбросить» — на экране снова «Найдено: 3». Два
  // действия подряд: каждое — await.
  it('сброс после поиска — найдено 3', async () => {
    const user = userEvent.setup();
    render(<SearchPanel />);
    const input = screen.getByRole('textbox', { name: 'Поиск товара' });
    const button = screen.getByRole('button', { name: 'Сбросить' });

    await user.type(input, 'све');
    await user.click(button);

    expect(screen.getByText('Найдено: 3')).toBeInTheDocument();
  });
});

describe('WishButton', () => {
  // ЗАДАНИЕ 5 (demo 03, п. 2): клик по кнопке «В избранное» — на экране
  // кнопка с именем «В избранном».
  it('клик «В избранное» — кнопка «В избранном»', async () => {
    const user = userEvent.setup();
    render(<WishButton />);
    const favoriteBtn = screen.getByRole('button', { name: 'В избранное' });

    await user.click(favoriteBtn);

    expect(
      screen.getByRole('button', { name: 'В избранном' }),
    ).toBeInTheDocument();
  });
});

describe('QuantityField', () => {
  // ЗАДАНИЕ 6 (demo 03, п. 3): очистите поле «Количество» и напечатайте
  // «3» — на экране «Тостеров: 3, итого: 6000 ₽».
  it('количество 3 — итого 6000 ₽', async () => {
    const user = userEvent.setup();
    render(<QuantityField />);
    const input = screen.getByRole('spinbutton', { name: 'Количество' });

    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByText('Тостеров: 3, итого: 6000 ₽')).toBeInTheDocument();
  });
});

describe('ShoppingList', () => {
  // ЗАДАНИЕ 7 (demo 03, п. 2): клик «Убрать Свеча» — на экране
  // «Осталось: 1».
  it('удаление свечи — осталось 1', async () => {
    const user = userEvent.setup();
    render(<ShoppingList />);

    await user.click(screen.getByRole('button', { name: 'Убрать Свеча' }));

    expect(screen.getByText('Осталось: 1')).toBeInTheDocument();
  });

  // ЗАДАНИЕ 8 (demo 03, п. 4): после клика «Убрать Свеча» на экране нет
  // текста «Свеча» — проверка отсутствия, а не обязательного элемента.
  it('после удаления свечи её нет на экране', async () => {
    const user = userEvent.setup();
    render(<ShoppingList />);

    await user.click(screen.getByRole('button', { name: 'Убрать Свеча' }));

    expect(screen.queryByText('Свеча')).toBeNull();
  });
});

/*
  ЗАДАНИЕ 9 (ревью-вопрос, без кода; demo 03, п. 4): в тесте проверяют,
  что кнопки «Оформить» на экране нет:

    expect(screen.getByRole('button', { name: 'Оформить' })).toBeNull();

  Почему эта проверка не работает и что в ней поменять? 1–2 фразы.
*/
/*
  Ответ:

  getByRole не возвращает null, а бросает исключение, если элемент не найден, — поэтому тест падает на самом вызове, не дойдя до toBeNull(). Нужно заменить на queryByRole (expect(screen.queryByRole('button', { name: 'Оформить' })).toBeNull()) либо оставить getByRole и проверять expect(...).not.toBeInTheDocument(), но тогда для отсутствия элемента правильнее всё равно queryByRole.
*/
