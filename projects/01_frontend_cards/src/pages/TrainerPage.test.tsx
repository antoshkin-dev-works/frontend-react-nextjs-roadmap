import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { PROGRESS_KEY } from '../storage/progress';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('TrainerPage', () => {
  beforeEach(() => {
    localStorage.clear();
    // Взвешенный выбор без случайности: первая подходящая карточка
    vi.spyOn(Math, 'random').mockReturnValue(0);
    // jsdom не реализует прокрутку окна
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('показывает вопрос, окно кода и кнопки', () => {
    const { container } = renderAt('/trainer/1.8');

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Карточка 1 из 8/)).toBeInTheDocument();
    expect(container.querySelector('.trainer-code__file')).toHaveTextContent(
      /\.(ts|js)$/,
    );
    expect(
      screen.getByRole('button', { name: 'Показать ответ' }),
    ).toBeEnabled();
    expect(screen.getByRole('button', { name: /назад/i })).toBeDisabled();
  });

  it('раскрывает разбор и переводит фокус на «Знаю»', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.8');

    await user.click(screen.getByRole('button', { name: 'Показать ответ' }));

    expect(
      screen.getByRole('complementary', { name: 'Разбор карточки' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Знаю/ })).toHaveFocus();
    expect(screen.getByRole('button', { name: /Повторить/ })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Показать ответ' })).toBeNull();
  });

  it('оценка сохраняет вес и переключает карточку', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.8');

    await user.click(screen.getByRole('button', { name: 'Показать ответ' }));
    await user.click(screen.getByRole('button', { name: /Знаю/ }));

    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}') as {
      weights: Record<string, number>;
      deck: string;
      onlyAgain: boolean;
    };
    expect(saved.weights['1.8-1']).toBe(0.5);
    expect(saved.deck).toBe('1.8');
    expect(saved.onlyAgain).toBe(false);

    expect(
      screen.queryByRole('complementary', { name: 'Разбор карточки' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Карточка 2 из 8/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /назад/i })).toBeEnabled();
  });

  it('берёт фильтр только «Повторить» из URL и показывает пустое состояние', () => {
    renderAt('/trainer/1.8?onlyAgain=1');

    expect(screen.getByText('Повторять нечего.')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Показать все карточки' }),
    ).toBeInTheDocument();
  });

  it('показывает 404 для неизвестной колоды', () => {
    renderAt('/trainer/9.9');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Страница не найдена' }),
    ).toBeInTheDocument();
  });
});
