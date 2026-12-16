import { useState, useRef, useEffect } from 'react';
import { demoCard } from '../../data/demoCard';
import './DemoCard.css';

function DemoCard() {
  const [stage, setStage] = useState<'question' | 'answer' | 'result'>(
    'question',
  );
  const [grade, setGrade] = useState<'again' | 'know' | null>(null);
  const answerRef = useRef<HTMLElement>(null);
  const resultAgainRef = useRef<HTMLParagraphElement>(null);
  const resultKnowRef = useRef<HTMLParagraphElement>(null);
  const revealRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (stage === 'answer') {
      answerRef.current?.focus({ preventScroll: true });
    } else if (stage === 'result') {
      const target = grade === 'again' ? resultAgainRef : resultKnowRef;
      target.current?.focus({ preventScroll: true });
    } else {
      revealRef.current?.focus({ preventScroll: true });
    }
  }, [stage, grade]);

  return (
    <section
      id="demo"
      className="hero__demo demo"
      aria-labelledby="demo-caption"
    >
      <p className="demo__caption" id="demo-caption">
        Попробуй на настоящей карточке
      </p>
      <div className="demo__stack">
        <article className="demo__card">
          <div className="demo__meta">
            <span className="demo__id">{demoCard.id}</span>
            <span className="demo__tag">{demoCard.tag}</span>
          </div>
          <div className="demo__question markdown">
            <p>
              <strong>Вопрос.</strong> {demoCard.question}
            </p>
            <pre>
              <code>{demoCard.code}</code>
            </pre>
          </div>

          <details
            className="demo__details"
            id="demo-details"
            open={stage !== 'question'}
          >
            <summary
              className="demo__reveal"
              ref={revealRef}
              onClick={(e) => {
                e.preventDefault();
                setStage(stage === 'question' ? 'answer' : 'question');
              }}
            >
              Показать ответ
            </summary>
            <section
              className="demo__answer"
              ref={answerRef}
              id="demo-answer"
              tabIndex={-1}
              aria-labelledby="demo-answer-title"
            >
              <h3 className="demo__answer-title" id="demo-answer-title">
                {demoCard.answerTitle}
              </h3>
              <p className="demo__headline">{demoCard.headline}</p>
              <div className="markdown">
                <p>
                  <strong>Вывод:</strong> <code>{demoCard.output}</code>
                </p>
                <pre>
                  <code>{demoCard.scheme}</code>
                </pre>
                <p>
                  <strong>Суть.</strong> {demoCard.summary}
                </p>
                <p className="demo__remember">
                  <strong>Запомнить:</strong> {demoCard.remember}
                </p>
              </div>
            </section>

            {stage === 'answer' && (
              <div
                className="demo__grade"
                id="demo-grade"
                role="group"
                aria-label="Оценка карточки"
              >
                <button
                  className="demo__button demo__button--again button"
                  type="button"
                  data-grade="again"
                  onClick={() => {
                    setGrade('again');
                    setStage('result');
                  }}
                >
                  <svg
                    className="demo__icon icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  <span className="demo__text">
                    <span className="demo__label">Повторить</span>
                    <span className="demo__note">покажу чаще</span>
                  </span>
                </button>
                <button
                  className="demo__button button"
                  type="button"
                  data-grade="know"
                  onClick={() => {
                    setGrade('know');
                    setStage('result');
                  }}
                >
                  <svg
                    className="demo__icon icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span className="demo__text">
                    <span className="demo__label">Знаю</span>
                    <span className="demo__note">покажу реже</span>
                  </span>
                </button>
              </div>
            )}

            {stage === 'result' && (
              <div className="demo__result" id="demo-result">
                {grade === 'again' && (
                  <p
                    className="demo__result-text"
                    ref={resultAgainRef}
                    data-result="again"
                    tabIndex={-1}
                  >
                    {demoCard.resultAgain}
                  </p>
                )}

                {grade === 'know' && (
                  <p
                    className="demo__result-text"
                    ref={resultKnowRef}
                    data-result="know"
                    tabIndex={-1}
                  >
                    {demoCard.resultKnow}
                  </p>
                )}
                <div className="demo__result-actions">
                  <a className="cta" href="#decks">
                    Открыть колоду про асинхронность
                  </a>
                  <button
                    className="demo__restart button"
                    id="demo-restart"
                    type="button"
                    onClick={() => {
                      setStage('question');
                      setGrade(null);
                    }}
                  >
                    Ещё раз
                  </button>
                </div>
              </div>
            )}
          </details>
        </article>
      </div>
    </section>
  );
}

export default DemoCard;
