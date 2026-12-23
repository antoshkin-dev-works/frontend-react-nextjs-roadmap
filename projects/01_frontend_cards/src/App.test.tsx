import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

function renderAt(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('рендерит лендинг с главным заголовком', () => {
    renderAt('/');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Замыкания, event/,
      }),
    ).toBeInTheDocument();
  });

  it('все якорные ссылки ведут на существующие id', () => {
    const { container } = renderAt('/');
    const links = [...container.querySelectorAll('a[href^="#"]')];
    expect(links.length).toBeGreaterThan(0);

    const missing = links
      .map((link) => link.getAttribute('href')?.slice(1) ?? '')
      .filter((id) => !container.querySelector(`#${id}`));

    expect(missing).toEqual([]);
  });

  it('призыв показывает число колод из данных и ведёт на #demo', () => {
    renderAt('/');

    const invite = screen.getByRole('region', {
      name: 'Открой первую карточку',
    });
    expect(
      within(invite).getByText(
        '11 колод по основам JavaScript, TypeScript и React. Без регистрации.',
      ),
    ).toBeInTheDocument();
    expect(
      within(invite).getByRole('link', { name: 'Начать тренировку' }),
    ).toHaveAttribute('href', '#demo');
  });

  it('открывает тренажёр на /trainer/all', () => {
    renderAt('/trainer/all');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Фронтенд-карточки' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Ответ на карточку' }),
    ).toBeInTheDocument();
  });

  it('открывает тренажёр колоды на /trainer/:deckId', () => {
    renderAt('/trainer/1.8');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Фронтенд-карточки' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^1\.8 / })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('редиректит /trainer на /trainer/all', () => {
    renderAt('/trainer');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Фронтенд-карточки' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Все колоды / })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('показывает 404 со ссылкой на главную для неизвестного пути', () => {
    renderAt('/nope');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Страница не найдена' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'На главную' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});
