import { decks, totalCards } from '../../data/decks';
import { demoCard } from '../../data/demoCard';
import './DemoCard.css';

// Превью настоящей карточки в герое: статичное, по референсу S02-T10
function DemoCard() {
  return (
    <section
      className="hero__demo demo-card"
      id="demo"
      aria-label="Пример карточки"
    >
      <div className="demo-card__stack">
        <article className="demo-card__card">
          <p className="demo-card__badge">
            <span aria-hidden="true">
              {totalCards} КАРТОЧЕК · {decks.length} КОЛОД
            </span>
          </p>
          <div className="demo-card__body">
            <div className="demo-card__meta">
              <span className="demo-card__id">{demoCard.id}</span>
              <span className="demo-card__tag">{demoCard.tag}</span>
              <span className="demo-card__lang">{demoCard.lang}</span>
            </div>
            <p className="demo-card__question">{demoCard.question}</p>
            <pre className="demo-card__code">
              <code>{demoCard.code}</code>
            </pre>
            <div className="demo-card__answer">
              <span className="demo-card__answer-label">Ответ</span>
              <span
                className="demo-card__chips"
                aria-label={`Ответ: ${demoCard.output}`}
              >
                {demoCard.chips.map((chip) => (
                  <span
                    key={chip.value}
                    className={`demo-card__chip demo-card__chip--${chip.tone}`}
                    aria-hidden="true"
                  >
                    {chip.value}
                  </span>
                ))}
              </span>
              <span className="demo-card__more" aria-hidden="true">
                → разбор внутри
              </span>
            </div>
          </div>
          <p className="demo-card__footer">
            <span className="demo-card__footer-mark" aria-hidden="true" />
            Сначала ответь сам — потом откроется разбор.
          </p>
        </article>
      </div>
    </section>
  );
}

export default DemoCard;
