import type { Card } from '../../../data/cards/types';
import type { Status, Weights } from '../../../trainer/types';
import { statusOf, weightOf } from '../../../trainer/weights';
import './TrainerProgress.css';

type TrainerProgressProps = {
  cards: Card[];
  weights: Weights;
  currentId: string | null;
  onlyAgain: boolean;
  onToggleOnlyAgain: (checked: boolean) => void;
};

const STATUSES: { id: Status; label: string }[] = [
  { id: 'know', label: 'Знаю' },
  { id: 'again', label: 'Повторить' },
  { id: 'neutral', label: 'Без оценки' },
];

function TrainerProgress({
  cards,
  weights,
  currentId,
  onlyAgain,
  onToggleOnlyAgain,
}: TrainerProgressProps) {
  const counts: Record<Status, number> = { know: 0, again: 0, neutral: 0 };
  for (const card of cards) {
    counts[statusOf(weightOf(weights, card.id))] += 1;
  }

  return (
    <div className="trainer-progress">
      <div className="trainer-progress__head">
        <p className="trainer-progress__legend" aria-live="polite">
          {STATUSES.map((status) => (
            <span
              key={status.id}
              className={`trainer-progress__item trainer-progress__item--${status.id}`}
            >
              {status.label}{' '}
              <b className="trainer-progress__value">{counts[status.id]}</b>
            </span>
          ))}
        </p>
        <label className="trainer-progress__filter">
          <input
            className="trainer-progress__checkbox"
            id="only-again"
            type="checkbox"
            checked={onlyAgain}
            onChange={(event) => onToggleOnlyAgain(event.target.checked)}
          />
          Только «Повторить»
        </label>
      </div>
      <div className="trainer-progress__bar" aria-hidden="true">
        {cards.map((card) => {
          const status = statusOf(weightOf(weights, card.id));
          const current =
            card.id === currentId ? ' trainer-progress__segment--current' : '';
          return (
            <span
              key={card.id}
              className={`trainer-progress__segment trainer-progress__segment--${status}${current}`}
            />
          );
        })}
      </div>
    </div>
  );
}

export default TrainerProgress;
