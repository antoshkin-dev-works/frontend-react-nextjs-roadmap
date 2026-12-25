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

  it('призыв показывает число колод из данных и ведёт в тренажёр', () => {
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
    ).toHaveAttribute('href', '/trainer/all');
  });

  it('шапка и подвал ведут в тренажёр, логотип — на главную', () => {
    renderAt('/');

    const header = screen.getByRole('banner');
    expect(
      within(header).getByRole('link', { name: 'Фронтенд-карточки' }),
    ).toHaveAttribute('href', '/');
    expect(
      within(header).getByRole('link', { name: 'Тренажёр' }),
    ).toHaveAttribute('href', '/trainer/all');

    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByRole('link', { name: 'Открыть тренажёр' }),
    ).toHaveAttribute('href', '/trainer/all');
    expect(
      within(footer).getByRole('link', { name: 'Начать тренировку' }),
    ).toHaveAttribute('href', '/trainer/all');
    expect(
      within(footer).getByRole('link', { name: 'Колода 1.5' }),
    ).toHaveAttribute('href', '/trainer/1.5');
    expect(
      within(footer).getByRole('link', { name: 'Все колоды' }),
    ).toHaveAttribute('href', '/trainer/all');
  });

  it('открывает тренажёр на /trainer/all', () => {
    renderAt('/trainer/all');
    expect(
      screen.getByRole('link', { name: 'Фронтенд-карточки' }),
    ).toHaveAttribute('href', '/');
    expect(screen.getByText('Все колоды')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Показать ответ' }),
    ).toBeInTheDocument();
  });

  it('открывает тренажёр колоды на /trainer/:deckId', () => {
    renderAt('/trainer/1.8');
    expect(screen.getByText('Основы TypeScript')).toBeInTheDocument();
    expect(screen.getByText(/Карточка \d+ из 8/)).toBeInTheDocument();
  });

  it('редиректит /trainer на /trainer/all', () => {
    renderAt('/trainer');
    expect(screen.getByText('Все колоды')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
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
