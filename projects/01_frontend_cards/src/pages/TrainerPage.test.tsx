import { act, fireEvent, render, screen } from '@testing-library/react';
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

// Записать веса до рендера — как будто пользователь уже оценивал карточки
function seedProgress(weights: Record<string, number>) {
  localStorage.setItem(
    PROGRESS_KEY,
    JSON.stringify({ weights, deck: 'all', onlyAgain: false }),
  );
}

function readSaved() {
  return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}') as {
    weights: Record<string, number>;
    deck: string;
    onlyAgain: boolean;
  };
}

// Хуки — на верхнем уровне файла, чтобы действовали и на новые describe.
beforeEach(() => {
  localStorage.clear();
  // Взвешенный выбор без случайности: первая подходящая карточка
  vi.spyOn(Math, 'random').mockReturnValue(0);
  // jsdom не реализует прокрутку окна
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('TrainerPage', () => {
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

// ─── сценарии T07 ──────────────────────────────────────────────────────────

describe('ответ на карточку и оценка', () => {
  it('на /trainer/1.13 видны вопрос и «Ответ скрыт.», разбора и кнопок оценки нет', () => {
    renderAt('/trainer/1.13');

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Карточка 1 из 2/)).toBeInTheDocument();
    expect(screen.getByText('Ответ скрыт.')).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: 'Разбор карточки' }),
    ).toBeNull();
    expect(screen.queryByRole('button', { name: /Повторить/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Знаю/ })).toBeNull();
  });

  it('«Показать ответ» раскрывает разбор с h2, фокусирует «Знаю», статус «Ответ открыт.»', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));

    const answer = screen.getByRole('complementary', {
      name: 'Разбор карточки',
    });
    expect(answer).toBeInTheDocument();
    expect(answer.querySelector('h2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Знаю/ })).toHaveFocus();
    expect(screen.getByRole('button', { name: /Повторить/ })).toBeEnabled();
    expect(screen.getByText('Ответ открыт.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Показать ответ' })).toBeNull();
  });

  it('«Знаю» пишет вес 0.5, показывает 1.13-2 и полосу --know у первой карточки', async () => {
    const user = userEvent.setup();
    const { container } = renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));
    await user.click(screen.getByRole('button', { name: /Знаю/ }));

    expect(readSaved().weights['1.13-1']).toBe(0.5);
    expect(screen.getByText(/Карточка 2 из 2/)).toBeInTheDocument();
    expect(screen.getByText('Ответ скрыт.')).toBeInTheDocument();

    const bars = container.querySelectorAll('.trainer-session__bar');
    expect(bars[0]).toHaveClass('trainer-session__bar--know');
  });

  it('«Повторить» пишет вес 2, полосу --again и переходит к 1.13-2', async () => {
    const user = userEvent.setup();
    const { container } = renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));
    await user.click(screen.getByRole('button', { name: /Повторить/ }));

    expect(readSaved().weights['1.13-1']).toBe(2);
    const bars = container.querySelectorAll('.trainer-session__bar');
    expect(bars[0]).toHaveClass('trainer-session__bar--again');
    expect(screen.getByText(/Карточка 2 из 2/)).toBeInTheDocument();
  });
});

describe('шапка тренажёра', () => {
  it('показывает бейдж 1.13, название колоды, «Карточка 1 из 2» и ссылки на /', () => {
    renderAt('/trainer/1.13');

    expect(screen.getByText('1.13')).toBeInTheDocument();
    expect(screen.getByText('Роутинг SPA (React Router)')).toBeInTheDocument();
    expect(screen.getByText(/Карточка 1 из 2/)).toBeInTheDocument();

    const exitLink = screen.getByRole('link', { name: /Выйти/i });
    expect(exitLink).toHaveAttribute('href', '/');

    const homeLinks = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href') === '/');
    expect(homeLinks.length).toBeGreaterThanOrEqual(2);
  });
});

describe('фильтр onlyAgain', () => {
  it('?onlyAgain=1 без весов > 1 → «Повторять нечего.», «Показать все карточки» снимает фильтр', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13?onlyAgain=1');

    expect(screen.getByText(/Повторять нечего/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Показать все карточки' }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Показать все карточки' }),
    );

    expect(screen.queryByText(/Повторять нечего/)).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('с весами {1.13-1: 2, 1.13-2: 0.5} и ?onlyAgain=1 показана только 1.13-1', () => {
    seedProgress({ '1.13-1': 2, '1.13-2': 0.5 });
    renderAt('/trainer/1.13?onlyAgain=1');

    expect(screen.getByText('1.13-1')).toBeInTheDocument();
    expect(screen.queryByText('1.13-2')).toBeNull();
  });
});

describe('итог колоды', () => {
  it('«Колода выучена», счёт 2/2 и кнопка «Следующая колода» ведёт на 1.14', async () => {
    seedProgress({ '1.13-1': 0.5, '1.13-2': 1 });
    // 0.9 * 1.5 = 1.35 → после 1.13-1 (0.5) остаётся 0.85, после 1.13-2 (1) — -0.15 → берётся 1.13-2
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));
    await user.click(screen.getByRole('button', { name: /Знаю/ }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Колода выучена' }),
    ).toBeInTheDocument();
    expect(screen.getByText('2/2')).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Следующая колода/ });
    await user.click(nextBtn);

    expect(screen.getByText('1.14')).toBeInTheDocument();
  });

  it('«Остаться в 1.13» возвращает к вопросу', async () => {
    seedProgress({ '1.13-1': 0.5, '1.13-2': 1 });
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));
    await user.click(screen.getByRole('button', { name: /Знаю/ }));
    await user.click(screen.getByRole('button', { name: /Остаться/ }));

    expect(
      screen.queryByRole('heading', { name: 'Колода выучена' }),
    ).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});

describe('«Назад»', () => {
  it('после «Знаю» «Назад» возвращает 1.13-1 с открытым ответом и удаляет её вес', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));
    await user.click(screen.getByRole('button', { name: /Знаю/ }));
    expect(readSaved().weights['1.13-1']).toBe(0.5);

    await user.click(screen.getByRole('button', { name: /назад/i }));

    expect(readSaved().weights['1.13-1']).toBeUndefined();
    expect(screen.getByText('Ответ открыт.')).toBeInTheDocument();
    expect(
      screen.getByRole('complementary', { name: 'Разбор карточки' }),
    ).toBeInTheDocument();
  });
});

describe('сброс прогресса', () => {
  it('двойной клик → «Сброшено» и пустые weights', async () => {
    seedProgress({ '1.13-1': 0.5, '1.13-2': 0.5 });
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Сбросить прогресс/ }));
    expect(
      screen.getByRole('button', { name: /Нажми ещё раз/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Нажми ещё раз/i }));
    expect(
      screen.getByRole('button', { name: /Сброшено/ }),
    ).toBeInTheDocument();
    expect(Object.keys(readSaved().weights ?? {})).toHaveLength(0);
  });

  it('«Нажми ещё раз, чтобы сбросить» через 4 секунды возвращается к «Сбросить прогресс»', () => {
    // fake timers + userEvent в этой версии виснут — используем fireEvent + act
    vi.useFakeTimers();
    seedProgress({ '1.13-1': 0.5 });
    renderAt('/trainer/1.13');

    fireEvent.click(screen.getByRole('button', { name: /Сбросить прогресс/ }));
    expect(
      screen.getByRole('button', { name: /Нажми ещё раз/i }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(
      screen.getByRole('button', { name: /Сбросить прогресс/ }),
    ).toBeInTheDocument();
  });
});

describe('клавиатура', () => {
  it('Space раскрывает ответ', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.keyboard(' ');

    expect(
      screen.getByRole('complementary', { name: 'Разбор карточки' }),
    ).toBeInTheDocument();
  });

  it('2 после раскрытия оценивает «Знаю»', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.keyboard(' ');
    await user.keyboard('2');

    expect(readSaved().weights['1.13-1']).toBe(0.5);
  });

  it('1 после раскрытия оценивает «Повторить»', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.keyboard(' ');
    await user.keyboard('1');

    expect(readSaved().weights['1.13-1']).toBe(2);
  });

  it('z после оценки откатывает карточку (Назад)', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.keyboard(' ');
    await user.keyboard('2');
    expect(readSaved().weights['1.13-1']).toBe(0.5);

    await user.keyboard('z');

    expect(readSaved().weights['1.13-1']).toBeUndefined();
    expect(screen.getByText('Ответ открыт.')).toBeInTheDocument();
  });

  it('Ctrl+1 не оценивает', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    await user.keyboard(' ');
    await user.keyboard('{Control>}1{/Control}');

    expect(readSaved().weights['1.13-1']).toBeUndefined();
  });

  it('Space при фокусе на ссылке «Выйти» не раскрывает ответ', async () => {
    const user = userEvent.setup();
    renderAt('/trainer/1.13');

    screen.getByRole('link', { name: /Выйти/i }).focus();
    await user.keyboard(' ');

    expect(screen.getByText(/Карточка 1 из 2/)).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: 'Разбор карточки' }),
    ).toBeNull();
  });
});

describe('сохранение и маршруты', () => {
  it('после оценки unmount + renderAt сохраняет вес и показывает полосу --know', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/trainer/1.13');

    await user.click(screen.getByRole('button', { name: /Показать ответ/i }));
    await user.click(screen.getByRole('button', { name: /Знаю/ }));
    expect(readSaved().weights['1.13-1']).toBe(0.5);

    unmount();
    const { container } = renderAt('/trainer/1.13');

    expect(container.querySelectorAll('.trainer-session__bar')[0]).toHaveClass(
      'trainer-session__bar--know',
    );
  });
});
