import type { RefObject } from 'react';
import type { Deck } from '../../../data/decks';
import './TrainerControls.css';

export type ControlsMode = 'reveal' | 'grade' | 'done' | 'show-all' | 'none';

type NextDeckInfo = {
  deck: Deck;
  known: number;
  total: number;
};

type TrainerControlsProps = {
  mode: ControlsMode;
  canUndo: boolean;
  deckId: string;
  nextDeckInfo: NextDeckInfo | null;
  controlsRef: RefObject<HTMLDivElement | null>;
  onReveal: () => void;
  onUndo: () => void;
  onShowAll: () => void;
  onNextDeck: (deck: Deck) => void;
  onStay: () => void;
};

function TrainerControls({
  mode,
  canUndo,
  deckId,
  nextDeckInfo,
  controlsRef,
  onReveal,
  onUndo,
  onShowAll,
  onNextDeck,
  onStay,
}: TrainerControlsProps) {
  return (
    <div className="trainer-controls" ref={controlsRef}>
      {mode === 'reveal' && (
        <button
          className="trainer-controls__primary button"
          id="reveal"
          type="button"
          aria-keyshortcuts="Space"
          onClick={onReveal}
        >
          Показать ответ
        </button>
      )}

      {mode === 'show-all' && (
        <button
          className="trainer-controls__primary button"
          id="show-all"
          type="button"
          onClick={onShowAll}
        >
          Показать все карточки
        </button>
      )}

      {mode === 'done' && (
        <div className="trainer-controls__done">
          {nextDeckInfo && (
            <button
              className="trainer-controls__primary trainer-controls__next button"
              id="next-deck"
              type="button"
              onClick={() => onNextDeck(nextDeckInfo.deck)}
            >
              <span className="trainer-controls__next-note">
                Следующая колода · знаю {nextDeckInfo.known} из{' '}
                {nextDeckInfo.total}
              </span>
              <span className="trainer-controls__next-label">
                {nextDeckInfo.deck.id} {nextDeckInfo.deck.name}
              </span>
            </button>
          )}
          <button
            className="trainer-controls__secondary button"
            id="stay"
            type="button"
            onClick={onStay}
          >
            {nextDeckInfo ? `Остаться в ${deckId}` : 'Продолжить'}
          </button>
        </div>
      )}

      <div className="trainer-hints">
        <span className="trainer-hint">
          <kbd className="trainer-hint__key">Пробел</kbd>показать ответ
        </span>
        <span className="trainer-hint">
          <kbd className="trainer-hint__key">1</kbd>повторить
        </span>
        <span className="trainer-hint">
          <kbd className="trainer-hint__key">2</kbd>знаю
        </span>
        <button
          className="trainer-hint trainer-hint--btn button"
          id="back"
          type="button"
          aria-keyshortcuts="Z"
          disabled={!canUndo}
          onClick={onUndo}
        >
          <kbd className="trainer-hint__key">Z</kbd>назад
        </button>
      </div>
    </div>
  );
}

export default TrainerControls;
