import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { allDecks, decks } from '../../data/decks';
import { formatCards } from '../../utils/formatCards';
import Decks from './Decks';

function itemOf(id: string): HTMLElement {
  const item = screen.getByText(id).closest('li');
  if (!item) throw new Error(`Пункт ${id} не найден`);
  return item;
}

describe('Decks', () => {
  it('рендерит 12 пунктов списка (11 колод + «Все колоды»)', () => {
    render(<Decks />);

    expect(screen.getAllByRole('listitem')).toHaveLength(12);
  });

  it('содержит ожидаемые названия колод', () => {
    render(<Decks />);

    expect(screen.getByText('Основы JavaScript')).toBeInTheDocument();
    expect(screen.getByText('React: хуки')).toBeInTheDocument();
    expect(screen.getByText('Все колоды вперемешку')).toBeInTheDocument();
  });

  it('показывает количество карточек через formatCards для 1.3, 1.4 и «все»', () => {
    render(<Decks />);

    const deck13 = decks.find((d) => d.id === '1.3');
    const deck14 = decks.find((d) => d.id === '1.4');
    if (!deck13 || !deck14) throw new Error('Нет колод 1.3 или 1.4');

    expect(
      within(itemOf('1.3')).getByText(formatCards(deck13.cardCount)),
    ).toHaveTextContent('5 карточек');
    expect(
      within(itemOf('1.4')).getByText(formatCards(deck14.cardCount)),
    ).toHaveTextContent('8 карточек');

    const allItem = screen
      .getByText('Все колоды вперемешку')
      .closest('li') as HTMLElement;
    expect(
      within(allItem).getByText(formatCards(allDecks.cardCount)),
    ).toHaveTextContent('59 карточек');
  });

  it('помечает пункт «все» бейджем decks__id--all', () => {
    render(<Decks />);

    const allItem = screen
      .getByText('Все колоды вперемешку')
      .closest('li') as HTMLElement;
    const badge = within(allItem).getByText('все');
    expect(badge).toHaveClass('decks__id', 'decks__id--all');
  });

  it('не содержит ссылок на trainer.html', () => {
    const { container } = render(<Decks />);

    expect(container.querySelectorAll('a[href*="trainer"]')).toHaveLength(0);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});
