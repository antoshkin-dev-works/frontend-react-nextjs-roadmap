import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import MobileMenu from '../MobileMenu/MobileMenu';
import './Header.css';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (wasOpen.current && !menuOpen) {
      buttonRef.current?.focus();
    }

    wasOpen.current = menuOpen;
  }, [menuOpen]);

  return (
    <header className="header" id="top">
      <div className="header__wrapper container">
        <Link className="header__logo" to="/">
          <span className="header__mark" aria-hidden="true" />
          Фронтенд-карточки
        </Link>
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
        <Link className="header__cta" to="/trainer/all">
          Тренажёр <span aria-hidden="true">→</span>
        </Link>

        <button
          ref={buttonRef}
          className="header__burger"
          type="button"
          aria-label="Открыть меню"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
        >
          <span className="header__burger-line"></span>
          <span className="header__burger-line"></span>
        </button>
      </div>
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </header>
  );
}

export default Header;
