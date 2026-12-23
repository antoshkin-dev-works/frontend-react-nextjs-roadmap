import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__wrapper container">
        <div className="footer__grid">
          <div className="footer__brand-block">
            <a className="footer__brand" href="#top">
              <span className="footer__mark" aria-hidden="true" />
              Фронтенд-карточки
            </a>
            <p className="footer__source">
              Карточки из курса:{' '}
              <code className="footer__path">01_junior/cards</code>. Одна
              карточка — одна задача с разбором.
            </p>
            <p className="footer__note">
              Без регистрации · прогресс в браузере
            </p>
          </div>

          <nav className="footer__nav" aria-label="Разделы страницы">
            <p className="footer__heading">Разделы</p>
            <ul className="footer__list">
              <li>
                <a className="footer__link" href="#how">
                  Как проходит
                </a>
              </li>
              <li>
                <a className="footer__link" href="#card">
                  Разбор
                </a>
              </li>
              <li>
                <a className="footer__link" href="#decks">
                  Колоды
                </a>
              </li>
              <li>
                <a className="footer__link" href="#faq">
                  Вопросы
                </a>
              </li>
            </ul>
          </nav>

          <nav className="footer__nav" aria-label="Тренажёр">
            <p className="footer__heading">Тренажёр</p>
            <ul className="footer__list">
              <li>
                <a className="footer__link" href="#demo">
                  Начать тренировку
                </a>
              </li>
              <li>
                <a className="footer__link" href="#demo">
                  Колода 1.5
                </a>
              </li>
              <li>
                <a className="footer__link" href="#decks">
                  Все колоды
                </a>
              </li>
            </ul>
          </nav>

          <div className="footer__action">
            <a className="footer__open" href="#demo">
              Открыть тренажёр <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 Фронтенд-карточки</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
