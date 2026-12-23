import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { cards as allCards } from '../../../data/cards';
import { decks } from '../../../data/decks';
import type { Weights } from '../../../trainer/types';
import { countKnown, deckCards, isLearned } from '../../../trainer/weights';
import { DoneIcon } from '../icons';
import './TrainerDecks.css';

type TrainerDecksProps = {
  activeDeckId: string;
  onlyAgain: boolean;
  weights: Weights;
};

const ALL_DECKS_ITEM = { id: 'all', name: 'Все колоды' };

function TrainerDecks({ activeDeckId, onlyAgain, weights }: TrainerDecksProps) {
  const listRef = useRef<HTMLUListElement>(null);

  // На телефоне колоды — строка с прокруткой: держим выбранную в поле зрения.
  // Только по горизонтали — scrollIntoView дёрнул бы и всю страницу.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active) return;

    const listRect = list.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    if (itemRect.left < listRect.left || itemRect.right > listRect.right) {
      list.scrollLeft += itemRect.left - listRect.left - 16;
    }
  }, [activeDeckId]);

  const items = [ALL_DECKS_ITEM, ...decks]
    .map((deck) => ({ ...deck, cardsInDeck: deckCards(allCards, deck.id) }))
    .filter((deck) => deck.cardsInDeck.length > 0);

  const filterQuery = onlyAgain ? '?onlyAgain=1' : '';

  return (
    <ul className="trainer-decks__list" ref={listRef}>
      {items.map((deck) => {
        const active = deck.id === activeDeckId;
        const known = countKnown(deck.cardsInDeck, weights);
        const total = deck.cardsInDeck.length;
        const learned = isLearned(deck.cardsInDeck, weights);
        const linkClass = active
          ? 'trainer-decks__link trainer-decks__link--active button'
          : 'trainer-decks__link button';
        const countClass = learned
          ? 'trainer-decks__count trainer-decks__count--done'
          : 'trainer-decks__count';

        return (
          <li className="trainer-decks__item" key={deck.id}>
            <Link
              className={linkClass}
              to={`/trainer/${deck.id}${filterQuery}`}
              aria-current={active ? 'page' : undefined}
            >
              {deck.id !== 'all' && (
                <>
                  <span className="trainer-decks__id">{deck.id}</span>{' '}
                </>
              )}
              <span className="trainer-decks__name">{deck.name}</span>{' '}
              <span className={countClass}>
                <span aria-hidden="true">
                  {known}/{total}
                </span>
                {learned && <DoneIcon className="trainer-decks__done icon" />}
                <span className="visually-hidden">
                  , знаю {known} из {total}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default TrainerDecks;
