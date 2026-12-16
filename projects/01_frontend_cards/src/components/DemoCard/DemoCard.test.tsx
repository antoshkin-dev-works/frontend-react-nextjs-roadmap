import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { demoCard } from '../../data/demoCard';
import DemoCard from './DemoCard';

describe('DemoCard component tests', () => {
  it('до клика ответ и кнопки оценки не видны', () => {
    render(<DemoCard />);

    expect(screen.getByText(demoCard.output)).not.toBeVisible();
    expect(screen.queryByRole('button', { name: /повторить/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /знаю/i })).toBeNull();
  });

  it('«Показать ответ» показывает ответ и обе кнопки оценки', async () => {
    const user = userEvent.setup();
    render(<DemoCard />);

    await user.click(screen.getByText('Показать ответ'));
    const answer = screen.getByRole('region', { name: 'Ответ' });
    await waitFor(() => expect(answer).toHaveFocus());

    expect(screen.getByText(demoCard.output)).toBeVisible();
    expect(
      screen.getByRole('button', { name: /повторить/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /знаю/i })).toBeInTheDocument();
  });

  it('клик «Знаю» показывает результат для «знаю» и скрывает кнопки оценки', async () => {
    const user = userEvent.setup();
    render(<DemoCard />);
    await user.click(screen.getByText('Показать ответ'));
    await user.click(screen.getByRole('button', { name: /знаю/i }));

    const result = screen.getByText(demoCard.resultKnow);
    expect(result).toBeVisible();
    expect(screen.queryByText(demoCard.resultAgain)).toBeNull();
    expect(screen.queryByRole('button', { name: /повторить/i })).toBeNull();
    await waitFor(() => expect(result).toHaveFocus());
  });

  it('клик «Повторить» показывает свой результат', async () => {
    const user = userEvent.setup();
    render(<DemoCard />);

    await user.click(screen.getByText('Показать ответ'));
    await user.click(screen.getByRole('button', { name: /повторить/i }));

    const result = screen.getByText(demoCard.resultAgain);
    expect(result).toBeVisible();
    expect(screen.queryByText(demoCard.resultKnow)).toBeNull();
    await waitFor(() => expect(result).toHaveFocus());
  });

  it('«Ещё раз» возвращает исходный вид (ответ снова скрыт, кнопок оценки нет)', async () => {
    const user = userEvent.setup();
    render(<DemoCard />);
    await user.click(screen.getByText('Показать ответ'));
    await user.click(screen.getByRole('button', { name: /повторить/i }));
    await user.click(screen.getByRole('button', { name: 'Ещё раз' }));

    expect(screen.getByText(demoCard.output)).not.toBeVisible();
    expect(screen.queryByRole('button', { name: /повторить/i })).toBeNull();
    expect(screen.queryByText(demoCard.resultAgain)).toBeNull();
    await waitFor(() =>
      expect(screen.getByText('Показать ответ')).toHaveFocus(),
    );
  });
});
