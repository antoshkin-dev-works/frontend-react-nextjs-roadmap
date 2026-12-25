import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { PROGRESS_KEY } from '../../storage/progress';
import Hero from './Hero';

function renderHero() {
  return render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );
}

function seedProgress(weights: Record<string, number>) {
  localStorage.setItem(
    PROGRESS_KEY,
    JSON.stringify({ weights, deck: 'all', onlyAgain: false }),
  );
}

describe('Hero', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('без прогресса: «Начать тренировку» ведёт в /trainer/all, подсказки нет', () => {
    renderHero();

    expect(
      screen.getByRole('link', { name: 'Начать тренировку' }),
    ).toHaveAttribute('href', '/trainer/all');
    expect(screen.queryByText(/В «Знаю» уже/)).toBeNull();
  });

  it('с весами: «Продолжить тренировку» и счётчик карточек в «Знаю»', () => {
    seedProgress({ '1.13-1': 0.5, '1.13-2': 0.5, '1.8-1': 2, '1.8-2': 1 });
    renderHero();

    expect(
      screen.getByRole('link', { name: 'Продолжить тренировку' }),
    ).toHaveAttribute('href', '/trainer/all');
    expect(screen.getByText('В «Знаю» уже 2 карточки.')).toBeInTheDocument();
  });

  it('если в «Знаю» пусто — кнопка «Продолжить», но подсказки нет', () => {
    seedProgress({ '1.8-1': 2 });
    renderHero();

    expect(
      screen.getByRole('link', { name: 'Продолжить тренировку' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/В «Знаю» уже/)).toBeNull();
  });

  it('битое хранилище — как без прогресса', () => {
    localStorage.setItem(PROGRESS_KEY, '{broken');
    renderHero();

    expect(
      screen.getByRole('link', { name: 'Начать тренировку' }),
    ).toHaveAttribute('href', '/trainer/all');
    expect(screen.queryByText(/В «Знаю» уже/)).toBeNull();
  });
});
