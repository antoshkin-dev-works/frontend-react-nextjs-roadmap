import './Header.css';

function Header() {
  return (
    <header className="header" id="top">
      <div className="header__wrapper container">
        <a className="header__logo" href="#top">
          Фронтенд-карточки
        </a>
        <nav className="header__nav" aria-label="Разделы страницы">
          <ul className="header__list">
            <li className="header__item">
              <a className="header__link" href="#how">
                Как проходит
              </a>
            </li>
            <li className="header__item">
              <a className="header__link" href="#card">
                Разбор
              </a>
            </li>
            <li className="header__item">
              <a className="header__link" href="#decks">
                Колоды
              </a>
            </li>
            <li className="header__item">
              <a className="header__link" href="#faq">
                Вопросы
              </a>
            </li>
          </ul>
        </nav>
        <a className="header__cta cta cta--small" href="#demo">
          Тренажёр
        </a>
      </div>
    </header>
  );
}

export default Header;
