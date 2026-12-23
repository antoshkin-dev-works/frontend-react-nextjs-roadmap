import type { RefObject } from 'react';
import type { Card } from '../../../data/cards/types';
import type { Deck } from '../../../data/decks';
import type { Weights } from '../../../trainer/types';
import { weightOf } from '../../../trainer/weights';
import Markdown from '../../Markdown/Markdown';
import './TrainerCard.css';

type TrainerCardProps = {
  card: Card | null;
  revealed: boolean;
  weights: Weights;
  done: boolean;
  deck: Deck | undefined;
  deckTotal: number;
  onlyAgain: boolean;
  answerRef: RefObject<HTMLElement | null>;
};

function TrainerCard({
  card,
  revealed,
  weights,
  done,
  deck,
  deckTotal,
  onlyAgain,
  answerRef,
}: TrainerCardProps) {
  if (done) {
    return (
      <article className="trainer-card" aria-live="polite">
        <div className="trainer-card__meta">
          {deck && <span className="trainer-card__id">{deck.id}</span>}
          <span className="trainer-card__tag">
            {deck ? deck.name : 'Все колоды'}
          </span>
        </div>
        <div className="trainer-card__summary">
          <div className="trainer-card__summary-text">
            <h2 className="trainer-card__summary-title">
              {deck ? 'Колода выучена' : 'Все колоды выучены'}
            </h2>
            <p className="trainer-card__summary-note">
              Все карточки в «Знаю». Они продолжат попадаться, но реже — чтобы
              не забылись.
            </p>
          </div>
          <p className="trainer-card__score">
            <span className="trainer-card__score-value">
              {deckTotal}/{deckTotal}
            </span>{' '}
            в «Знаю»
          </p>
        </div>
      </article>
    );
  }

  if (!card) {
    // С фильтром колода может опустеть — тогда предлагаем снять фильтр
    return (
      <article className="trainer-card" aria-live="polite">
        {onlyAgain && deckTotal > 0 ? (
          <p className="trainer-card__notice">
            <b className="trainer-card__notice-title">Повторять нечего.</b> В
            этой колоде нет карточек с отметкой «Повторить».
          </p>
        ) : (
          <p className="trainer-card__notice">
            В этой колоде пока нет карточек.
          </p>
        )}
      </article>
    );
  }

  const weight = weightOf(weights, card.id);
  const weightLabel =
    weight > 1 ? (
      <span className="trainer-card__weight trainer-card__weight--often">
        попадается чаще
      </span>
    ) : weight < 1 ? (
      <span className="trainer-card__weight trainer-card__weight--rare">
        попадается реже
      </span>
    ) : null;

  return (
    <article className="trainer-card" aria-live="polite">
      <div className="trainer-card__meta">
        <span className="trainer-card__id">{card.id}</span>
        <span className="trainer-card__tag">{card.tag}</span>
        {weightLabel}
      </div>
      <h2 className="visually-hidden">Карточка {card.id}</h2>
      <Markdown className="trainer-card__question">{card.question}</Markdown>
      {revealed && (
        <section
          className="trainer-card__answer"
          id="card-answer"
          ref={answerRef}
        >
          <h3 className="trainer-card__answer-title">Ответ</h3>
          {/* Заголовок карточки нередко сам подсказывает ответ: до раскрытия
              прячем, после — первой строкой разбора */}
          {card.title && (
            <p className="trainer-card__headline">
              <Markdown inline>{card.title}</Markdown>
            </p>
          )}
          <Markdown className="trainer-card__answer-text">
            {card.answer}
          </Markdown>
        </section>
      )}
    </article>
  );
}

export default TrainerCard;
