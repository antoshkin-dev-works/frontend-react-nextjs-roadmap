import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Header from './Header';

// В jsdom нет IntersectionObserver — MobileMenu создаёт его при монтировании.
// Заглушка запоминает колбэк и наблюдаемые секции: тест сам «сообщает»,
// какая секция попала в экран, и проверяет подсветку пункта.
class ObserverStub {
  static instances: ObserverStub[] = [];
  callback: IntersectionObserverCallback;
  observed: Element[] = [];

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    ObserverStub.instances.push(this);
  }

  observe(element: Element) {
    this.observed.push(element);
  }

  unobserve() {}

  disconnect() {
    this.observed = [];
  }
}

const addedSections: HTMLElement[] = [];

// Секции лендинга живут не в Header — добавляем только те, что нужны тесту
function addSection(id: string): HTMLElement {
  const section = document.createElement('section');
  section.id = id;
  document.body.append(section);
  addedSections.push(section);
  return section;
}

// MobileMenu читает из записи только isIntersecting и target —
// остальные поля IntersectionObserverEntry заполнять не нужно
function entry(target: Element, isIntersecting: boolean) {
  return { isIntersecting, target } as unknown as IntersectionObserverEntry;
}

function renderHeader() {
  return render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  );
}

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Открыть меню' }));
  return screen.getByRole('dialog', { name: 'Меню' });
}

describe('Header: мобильное меню', () => {
  beforeEach(() => {
    ObserverStub.instances = [];
    vi.stubGlobal('IntersectionObserver', ObserverStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    addedSections.splice(0).forEach((section) => section.remove());
    document.body.style.overflow = '';
    window.history.replaceState(null, '', '/');
  });

  it('до клика по бургеру меню нет, кнопка свёрнута', () => {
    renderHeader();

    expect(
      screen.getByRole('button', { name: 'Открыть меню' }),
    ).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: 'Меню' })).toBeNull();
  });

  it('клик по бургеру открывает меню и ставит фокус на крестик', async () => {
    const user = userEvent.setup();
    renderHeader();

    await openMenu(user);

    expect(
      screen.getByRole('button', { name: 'Открыть меню' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Закрыть меню' })).toHaveFocus();
  });

  it('в меню пять ссылок-разделов с якорями секций', async () => {
    const user = userEvent.setup();
    renderHeader();
    const dialog = await openMenu(user);
    const nav = within(dialog).getByRole('navigation', {
      name: 'Разделы страницы',
    });

    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#how',
      '#card',
      '#decks',
      '#comfort',
      '#faq',
    ]);
    expect(
      within(nav).getByRole('link', { name: /Колоды/ }),
    ).toBeInTheDocument();
  });

  it('Escape закрывает меню и возвращает фокус на бургер', async () => {
    const user = userEvent.setup();
    renderHeader();
    await openMenu(user);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog', { name: 'Меню' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Открыть меню' })).toHaveFocus();
  });

  it('крестик закрывает меню', async () => {
    const user = userEvent.setup();
    renderHeader();
    await openMenu(user);

    await user.click(screen.getByRole('button', { name: 'Закрыть меню' }));

    expect(screen.queryByRole('dialog', { name: 'Меню' })).toBeNull();
  });

  it('клик по пункту закрывает меню и прокручивает к секции', async () => {
    const user = userEvent.setup();
    const section = addSection('decks');
    // В jsdom scrollIntoView не реализован — ставим свою функцию на секцию
    section.scrollIntoView = vi.fn();
    renderHeader();
    const dialog = await openMenu(user);
    const nav = within(dialog).getByRole('navigation', {
      name: 'Разделы страницы',
    });

    await user.click(within(nav).getByRole('link', { name: /Колоды/ }));

    expect(screen.queryByRole('dialog', { name: 'Меню' })).toBeNull();
    // Прокрутка идёт в requestAnimationFrame — дожидаемся её
    await waitFor(() => expect(section.scrollIntoView).toHaveBeenCalled());
  });

  it('клик по CTA закрывает меню и прокручивает к демо-карточке', async () => {
    const user = userEvent.setup();
    const demo = addSection('demo');
    demo.scrollIntoView = vi.fn();
    renderHeader();
    const dialog = await openMenu(user);

    await user.click(
      within(dialog).getByRole('link', { name: /Начать тренировку/ }),
    );

    expect(screen.queryByRole('dialog', { name: 'Меню' })).toBeNull();
    await waitFor(() => expect(demo.scrollIntoView).toHaveBeenCalled());
  });

  it('пока меню открыто, прокрутка body заблокирована, после закрытия — возвращена', async () => {
    const user = userEvent.setup();
    renderHeader();
    expect(document.body.style.overflow).toBe('');

    await openMenu(user);
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByRole('button', { name: 'Закрыть меню' }));
    expect(document.body.style.overflow).toBe('');
  });

  it('подсвечивает пункт секции, которая попала в экран', async () => {
    const user = userEvent.setup();
    const decks = addSection('decks');
    const faq = addSection('faq');
    renderHeader();
    const dialog = await openMenu(user);
    const observer = ObserverStub.instances[0];
    expect(observer.observed).toEqual([decks, faq]);
    expect(within(dialog).queryByText('вы здесь')).toBeNull();

    act(() => {
      observer.callback(
        [entry(decks, false), entry(faq, true)],
        observer as unknown as IntersectionObserver,
      );
    });

    const item = within(dialog)
      .getByRole('link', { name: /FAQ/ })
      .closest('li');
    expect(item).toHaveClass('mobile-menu__item--active');
    expect(
      within(item as HTMLElement).getByText('вы здесь'),
    ).toBeInTheDocument();
  });
});
