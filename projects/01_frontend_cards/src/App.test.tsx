import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('рендерит лендинг с главным заголовком', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Замыкания, event/,
      }),
    ).toBeInTheDocument();
  });

  it('все якорные ссылки ведут на существующие id', () => {
    const { container } = render(<App />);
    const links = [...container.querySelectorAll('a[href^="#"]')];
    expect(links.length).toBeGreaterThan(0);

    const missing = links
      .map((link) => link.getAttribute('href')?.slice(1) ?? '')
      .filter((id) => !container.querySelector(`#${id}`));

    expect(missing).toEqual([]);
  });

  it('призыв показывает число колод из данных и ведёт на #demo', () => {
    render(<App />);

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
});
