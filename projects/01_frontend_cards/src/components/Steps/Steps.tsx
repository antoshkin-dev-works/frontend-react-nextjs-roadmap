import './Steps.css';

function Steps() {
  return (
    <section className="steps section" id="how" aria-labelledby="how-title">
      <div className="steps__wrapper container">
        <div className="section__head">
          <div className="section__meta">
            <span className="section__index">01</span>
            <span className="section__label">процесс</span>
          </div>
          <div className="section__header">
            <h2 className="section__title" id="how-title">
              Как проходит тренировка
            </h2>
            <p className="section__lead">
              Ответ закрыт, пока не попробуешь сам. Дальше — разбор и честная
              оценка: колода подстраивается под то, что ещё не уложилось.
            </p>
          </div>
        </div>
        <ol className="steps__list">
          <li className="steps__item">
            <div className="steps__top">
              <span className="steps__number" aria-hidden="true">
                01
              </span>
              <span className="steps__note">без подсказок</span>
            </div>
            <h3 className="steps__name">Ответ сам</h3>
            <p className="steps__text">
              Вслух или на бумаге, пока ответ закрыт. Попытка вспомнить
              закрепляет знание лучше, чем перечитывание.
            </p>
          </li>
          <li className="steps__item">
            <div className="steps__top">
              <span className="steps__number" aria-hidden="true">
                02
              </span>
              <span className="steps__note">один пробел</span>
            </div>
            <h3 className="steps__name">Открой разбор</h3>
            <p className="steps__text">
              Сверь свой ответ с выводом, схемой и объяснением. В конце разбора
              — правило, которое стоит запомнить.
            </p>
            <ul className="steps__keys">
              <li className="steps__key">
                <kbd className="key">Пробел</kbd> показать ответ
              </li>
            </ul>
          </li>
          <li className="steps__item">
            <div className="steps__top">
              <span className="steps__number" aria-hidden="true">
                03
              </span>
              <span className="steps__note">честно</span>
            </div>
            <h3 className="steps__name">Оцени себя</h3>
            <p className="steps__text">
              «Повторить» вернёт карточку чаще, «Знаю» отложит её подальше.
              Колода подстраивается под то, что ещё не уложилось.
            </p>
            <ul className="steps__keys">
              <li className="steps__key">
                <kbd className="key">1</kbd> повторить
              </li>
              <li className="steps__key">
                <kbd className="key">2</kbd> знаю
              </li>
            </ul>
          </li>
        </ol>
      </div>
    </section>
  );
}

export default Steps;
