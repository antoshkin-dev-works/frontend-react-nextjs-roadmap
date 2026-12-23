import type { RefObject } from 'react';
import type { Deck } from '../../../data/decks';
import type { Grade } from '../../../trainer/types';
import { AgainIcon, BackIcon, KnowIcon, NextIcon } from '../icons';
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
  knowButtonRef: RefObject<HTMLButtonElement | null>;
  onReveal: () => void;
  onGrade: (grade: Grade) => void;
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
  knowButtonRef,
  onReveal,
  onGrade,
  onUndo,
  onShowAll,
  onNextDeck,
  onStay,
}: TrainerControlsProps) {
  return (
    <div
      className="trainer-controls"
      id="controls"
      role="group"
      aria-label="Ответ на карточку"
      ref={controlsRef}
    >
      <button
        className="trainer-controls__button trainer-controls__button--back button"
        id="back"
        type="button"
        aria-keyshortcuts="Z"
        disabled={!canUndo}
        onClick={onUndo}
      >
        <BackIcon className="trainer-controls__icon icon" />
        <span className="trainer-controls__label">Назад</span>
        <kbd className="trainer-controls__key" aria-hidden="true">
          Z
        </kbd>
      </button>

      <div className="trainer-controls__buttons">
        {mode === 'reveal' && (
          <button
            className="trainer-controls__button trainer-controls__button--primary button"
            id="reveal"
            type="button"
            aria-keyshortcuts="Space"
            onClick={onReveal}
          >
            <span className="trainer-controls__label">Показать ответ</span>
            <kbd className="trainer-controls__key" aria-hidden="true">
              Пробел
            </kbd>
          </button>
        )}

        {mode === 'grade' && (
          <>
            <button
              className="trainer-controls__button trainer-controls__button--again button"
              id="again"
              type="button"
              aria-keyshortcuts="1"
              onClick={() => onGrade('again')}
            >
              <AgainIcon className="trainer-controls__icon icon" />
              <span className="trainer-controls__text">
                <span className="trainer-controls__label">Повторить</span>
                <span className="trainer-controls__note">покажу чаще</span>
              </span>
              <kbd className="trainer-controls__key" aria-hidden="true">
                1
              </kbd>
            </button>
            <button
              className="trainer-controls__button button"
              id="know"
              type="button"
              aria-keyshortcuts="2"
              ref={knowButtonRef}
              onClick={() => onGrade('know')}
            >
              <KnowIcon className="trainer-controls__icon icon" />
              <span className="trainer-controls__text">
                <span className="trainer-controls__label">Знаю</span>
                <span className="trainer-controls__note">покажу реже</span>
              </span>
              <kbd className="trainer-controls__key" aria-hidden="true">
                2
              </kbd>
            </button>
          </>
        )}

        {mode === 'show-all' && (
          <button
            className="trainer-controls__button trainer-controls__button--primary button"
            id="show-all"
            type="button"
            onClick={onShowAll}
          >
            Показать все карточки
          </button>
        )}

        {mode === 'done' && (
          <>
            {nextDeckInfo && (
              <button
                className="trainer-controls__button trainer-controls__button--primary trainer-controls__button--next button"
                id="next-deck"
                type="button"
                onClick={() => onNextDeck(nextDeckInfo.deck)}
              >
                <span className="trainer-controls__text">
                  <span className="trainer-controls__note">
                    Следующая колода · знаю {nextDeckInfo.known} из{' '}
                    {nextDeckInfo.total}
                  </span>
                  <span className="trainer-controls__label">
                    {nextDeckInfo.deck.id} {nextDeckInfo.deck.name}
                  </span>
                </span>
                <NextIcon className="trainer-controls__icon icon" />
              </button>
            )}
            <button
              className="trainer-controls__button trainer-controls__button--stay button"
              id="stay"
              type="button"
              onClick={onStay}
            >
              {nextDeckInfo ? `Остаться в ${deckId}` : 'Продолжить'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default TrainerControls;
