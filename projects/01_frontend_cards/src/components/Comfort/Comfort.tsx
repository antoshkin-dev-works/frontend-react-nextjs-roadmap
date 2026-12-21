import './Comfort.css';

function Comfort() {
  return (
    <section
      className="comfort section"
      id="comfort"
      aria-labelledby="comfort-title"
    >
      <div className="comfort__wrapper container">
        <div className="section__header">
          <h2 className="section__title" id="comfort-title">
            Удобно с клавиатуры и с телефона
          </h2>
        </div>
        <div className="comfort__grid">
          <div className="comfort__column">
            <dl className="comfort__keys">
              <dt className="comfort__term">
                <kbd className="key key--large">Пробел</kbd>
              </dt>
              <dd className="comfort__action">показать ответ</dd>
              <dt className="comfort__term">
                <kbd className="key key--large">1</kbd>
              </dt>
              <dd className="comfort__action">повторить</dd>
              <dt className="comfort__term">
                <kbd className="key key--large">2</kbd>
              </dt>
              <dd className="comfort__action">знаю</dd>
              <dt className="comfort__term">
                <kbd className="key key--large">Z</kbd>
              </dt>
              <dd className="comfort__action">назад к прошлой карточке</dd>
            </dl>
            <p className="comfort__hint">Z работает и на русской раскладке.</p>
          </div>
          <ul className="comfort__list">
            <li className="comfort__item">
              На телефоне кнопки внизу экрана, под большим пальцем. Колоды
              листаются одной строкой.
            </li>
            <li className="comfort__item">
              Полоска прогресса показывает каждую карточку колоды: знаешь,
              повторить или ещё без оценки.
            </li>
            <li className="comfort__item">
              Тёмная тема включается вместе с системной.
            </li>
            <li className="comfort__item">
              В коде нет лигатур: <code className="comfort__code">=&gt;</code> и{' '}
              <code className="comfort__code">&lt;=</code> остаются теми
              символами, которые ты набираешь.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Comfort;
