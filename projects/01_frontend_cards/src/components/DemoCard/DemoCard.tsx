import { demoCard } from '../../data/demoCard';
import './DemoCard.css';

function DemoCard() {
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
              <code>
                console.log('A'); setTimeout(() =&gt; console.log('B'), 0);
                Promise.resolve() .then(() =&gt; console.log('C')) .then(()
                =&gt; console.log('D')); console.log('E');
              </code>
            </pre>
          </div>

          <details className="demo__details" id="demo-details">
            <summary className="demo__reveal">Показать ответ</summary>
            <section
              className="demo__answer"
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
                  <strong>Вывод:</strong> <code>A E C D B</code>
                </p>
                <pre>
                  <code>
                    стек: A → E весь синхронный код микрозадачи: C → D
                    выгребаются ВСЕ, даже добавленные по ходу макрозадачи: B
                    одна, только после микрозадач
                  </code>
                </pre>
                <p>
                  <strong>Суть.</strong> Сначала выполняется весь синхронный
                  код, затем очередь микрозадач до конца:
                  <code>D</code> встаёт в неё, пока выполняется
                  <code>C</code>, и всё равно успевает до таймера. Только потом
                  — одна макрозадача.
                  <code>setTimeout(fn, 0)</code> значит «не раньше, чем всё это
                  закончится», а не «сейчас».
                </p>
                <p className="demo__remember">
                  <strong>Запомнить:</strong> синхронный код → все микрозадачи →
                  одна макрозадача.
                </p>
              </div>
            </section>

            <div
              className="demo__grade"
              id="demo-grade"
              role="group"
              aria-label="Оценка карточки"
              hidden
            >
              <button
                className="demo__button demo__button--again button"
                type="button"
                data-grade="again"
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

            <div className="demo__result" id="demo-result" hidden>
              <p
                className="demo__result-text"
                data-result="again"
                tabIndex={-1}
              >
                После «Повторить» тренажёр будет показывать эту карточку чаще,
                пока она не уложится.
              </p>
              <p className="demo__result-text" data-result="know">
                После «Знаю» карточка будет попадаться реже, но из колоды не
                пропадёт.
              </p>
              <div className="demo__result-actions">
                <a className="cta" href="#decks">
                  Открыть колоду про асинхронность
                </a>
                <button
                  className="demo__restart button"
                  id="demo-restart"
                  type="button"
                >
                  Ещё раз
                </button>
              </div>
            </div>
          </details>
        </article>
      </div>
    </section>
  );
}

export default DemoCard;
