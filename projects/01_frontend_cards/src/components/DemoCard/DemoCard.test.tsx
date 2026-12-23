import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { demoCard } from '../../data/demoCard';
import DemoCard from './DemoCard';

describe('DemoCard component tests', () => {
  it('показывает превью карточки: ID, тег, язык, вопрос и код', () => {
    const { container } = render(<DemoCard />);

    expect(screen.getByText(demoCard.id)).toBeInTheDocument();
    expect(screen.getByText(demoCard.question)).toBeInTheDocument();
    expect(screen.getByText(demoCard.lang)).toBeInTheDocument();
    expect(container.querySelector('pre code')?.textContent).toBe(
      demoCard.code,
    );
    expect(screen.getByText(/59 КАРТОЧЕК · 11 КОЛОД/)).toBeInTheDocument();
  });

  it('показывает строку ответа с чипами', () => {
    render(<DemoCard />);

    const chips = screen.getByLabelText(`Ответ: ${demoCard.output}`);
    expect(chips).toHaveClass('demo-card__chips');
    expect(
      [...chips.querySelectorAll('.demo-card__chip')].map(
        (chip) => chip.textContent,
      ),
    ).toEqual(['A', 'E', 'C', 'D', 'B']);
  });

  it('подсказка о порядке ответа и разбора на месте', () => {
    render(<DemoCard />);

    expect(
      screen.getByText('Сначала ответь сам — потом откроется разбор.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
