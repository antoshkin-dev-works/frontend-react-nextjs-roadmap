import './Comfort.css';

const keys = [
  {
    key: 'Пробел',
    title: 'Показать ответ',
    note: 'Разбор открывается после твоей попытки',
  },
  {
    key: '1',
    title: 'Повторить',
    note: 'Карточка вернётся скорее',
  },
  {
    key: '2',
    title: 'Знаю',
    note: 'Карточка отложится подальше',
  },
  {
    key: 'Z',
    title: 'Назад к прошлой карточке',
    note: 'Работает и на русской раскладке',
  },
];

function Comfort() {
  return (
    <section
      className="comfort section"
      id="comfort"
      aria-labelledby="comfort-title"
    >
      <div className="comfort__wrapper container">
        <div className="section__head">
          <div className="section__meta">
            <span className="section__index">04</span>
            <span className="section__label">интерфейс</span>
          </div>
          <div className="section__header">
            <h2 className="section__title" id="comfort-title">
              Удобно с клавиатуры и с телефона
            </h2>
            <p className="section__lead">
              Одна карточка — один экран. Ответ, разбор и оценка без лишних
              движений.
            </p>
          </div>
        </div>

        <div className="comfort__layout">
          <div className="comfort__content">
            <dl className="comfort__keys">
              {keys.map((item) => (
                <div className="comfort__row" key={item.key}>
                  <dt className="comfort__term">
                    <kbd className="key">{item.key}</kbd>
                  </dt>
                  <dd className="comfort__action">
                    <span className="comfort__action-title">{item.title}</span>
                    <span className="comfort__action-note">{item.note}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <ul className="comfort__features">
              <li className="comfort__feature">
                <strong className="comfort__feature-lead">
                  Прогресс по колоде
                </strong>{' '}
                — полоска из сегментов: знаешь, повторить или ещё без оценки.
              </li>
              <li className="comfort__feature">
                <strong className="comfort__feature-lead">Телефон.</strong>{' '}
                Кнопки оценки внизу экрана, под большим пальцем. Колоды
                листаются одной строкой.
              </li>
              <li className="comfort__feature">
                <strong className="comfort__feature-lead">Тёмная тема</strong>{' '}
                включается вместе с системной.
              </li>
              <li className="comfort__feature">
                <strong className="comfort__feature-lead">Без лигатур:</strong>{' '}
                ⇒ и ≤ остаются теми символами, которые ты набираешь.
              </li>
            </ul>
          </div>

          <div className="comfort__phone" aria-hidden="true">
            <div className="phone">
              <div className="phone__notch" />
              <div className="phone__screen">
                <div className="phone__top">
                  <span>1.5 · ASYNC</span>
                  <span>1 / 8</span>
                </div>
                <div className="phone__bars">
                  <span className="phone__bar phone__bar--on" />
                  <span className="phone__bar" />
                  <span className="phone__bar" />
                  <span className="phone__bar" />
                  <span className="phone__bar" />
                  <span className="phone__bar" />
                  <span className="phone__bar" />
                  <span className="phone__bar" />
                </div>
                <p className="phone__question">
                  В каком порядке выведутся буквы?
                </p>
                <pre className="phone__code">{`console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve()
  .then(() => console.log('C'))
  .then(() => console.log('D'));
console.log('E');`}</pre>
                <div className="phone__chips">
                  <span className="phone__chip phone__chip--ink">A</span>
                  <span className="phone__chip phone__chip--ink">E</span>
                  <span className="phone__chip">C</span>
                  <span className="phone__chip">D</span>
                  <span className="phone__chip phone__chip--accent">B</span>
                </div>
                <p className="phone__rule">
                  Синхронный код → все микрозадачи → одна макрозадача.
                </p>
                <div className="phone__buttons">
                  <span className="phone__button">Повторить</span>
                  <span className="phone__button phone__button--ink">Знаю</span>
                </div>
                <p className="phone__hint">ПРОБЕЛ · 1 · 2 · Z</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Comfort;
