import type { Card } from '../../../data/cards/types';
import type { Weights } from '../../../trainer/types';
import { statusOf, weightOf } from '../../../trainer/weights';
import { formatLines, parseQuestion } from '../cardParts';
import { InlineText } from '../InlineText';
import './TrainerQuestion.css';

type TrainerQuestionProps = {
  card: Card;
  cardsInDeck: Card[];
  weights: Weights;
  position: number;
  total: number;
  revealed: boolean;
};

function pad(number: number): string {
  return String(number).padStart(2, '0');
}

function TrainerQuestion({
  card,
  cardsInDeck,
  weights,
  position,
  total,
  revealed,
}: TrainerQuestionProps) {
  const question = parseQuestion(card);
  const lines = question.code ? question.code.code.split('\n') : [];

  return (
    <section className="trainer-question">
      <div className="trainer-session">
        <span className="trainer-session__label">
          Сессия {pad(position)} / {pad(total)}
        </span>
        <div className="trainer-session__bars" aria-hidden="true">
          {cardsInDeck.map((item) => {
            const status = statusOf(weightOf(weights, item.id));
            const current =
              item.id === card.id ? ' trainer-session__bar--current' : '';
            return (
              <span
                key={item.id}
                className={`trainer-session__bar trainer-session__bar--${status}${current}`}
              />
            );
          })}
        </div>
      </div>

      <div className="trainer-question__meta">
        <span className="trainer-question__id">{card.id}</span>
        <span className="trainer-question__tag">{card.tag}</span>
        <span className="trainer-question__hint">
          <span className="trainer-question__mark" aria-hidden="true" />
          Предсказки вывод
        </span>
      </div>

      <h1 className="trainer-question__title">
        <InlineText text={question.text} />
      </h1>

      {question.code && (
        <div className="trainer-code">
          <div className="trainer-code__head">
            <span className="trainer-code__file">{question.fileName}</span>
            <span className="trainer-code__meta">
              {question.langLabel} · {formatLines(question.lineCount)}
            </span>
          </div>
          <div className="trainer-code__body">
            {lines.map((line, index) => (
              <div className="trainer-code__line" key={index}>
                <span className="trainer-code__num" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="trainer-code__text">{line || ' '}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="trainer-question__status">
        <span className="trainer-question__status-mark" aria-hidden="true" />
        {revealed ? (
          <>
            <b>Ответ открыт.</b> Сверь вывод со своим, затем оцени себя.
          </>
        ) : (
          <>
            <b>Ответ скрыт.</b> Сначала ответь сам, потом открой разбор.
          </>
        )}
      </p>
    </section>
  );
}

export default TrainerQuestion;
