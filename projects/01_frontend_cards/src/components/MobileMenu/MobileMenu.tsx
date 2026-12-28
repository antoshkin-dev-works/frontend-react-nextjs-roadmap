import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import './MobileMenu.css';

const MENU_ITEMS = [
  { id: 'how', num: '01', title: 'Как проходит тренировка' },
  { id: 'card', num: '02', title: 'Из чего состоит разбор' },
  { id: 'decks', num: '03', title: 'Колоды' },
  { id: 'comfort', num: '04', title: 'Клавиатура и телефон' },
  { id: 'faq', num: '05', title: 'FAQ' },
];

function MobileMenu({ onClose }: { onClose: () => void }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // const activeId = 'decks';

  useEffect(() => {
    const sections = MENU_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const previous = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function handleNavigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    onClose();
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView();
      window.history.pushState(null, '', `#${id}`);
    });
  }

  return (
    <div
      className="mobile-menu"
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Меню"
    >
      <div className="mobile-menu__top">
        <a className="mobile-menu__logo" href="#top" onClick={onClose}>
          <span className="mobile-menu__mark" aria-hidden="true" />
          Фронтенд-карточки
        </a>
        <button
          ref={closeRef}
          className="mobile-menu__close"
          type="button"
          aria-label="Закрыть меню"
          onClick={onClose}
        >
          <span className="mobile-menu__close-line" />
          <span className="mobile-menu__close-line" />
        </button>
      </div>

      <div className="mobile-menu__meta">
        <span>Меню · 05 разделов</span>
        <span>V2.0</span>
      </div>

      <nav aria-label="Разделы страницы">
        <ul className="mobile-menu__list">
          {MENU_ITEMS.map((item) => (
            <li
              key={item.id}
              className={
                item.id === activeId
                  ? 'mobile-menu__item mobile-menu__item--active'
                  : 'mobile-menu__item'
              }
            >
              <a
                className="mobile-menu__link"
                href={`#${item.id}`}
                onClick={(event) => handleNavigate(event, item.id)}
              >
                <span className="mobile-menu__num">{item.num}</span>
                <span className="mobile-menu__title">
                  {item.title}
                  {item.id === activeId && (
                    <span className="mobile-menu__here">вы здесь</span>
                  )}
                </span>
                <span className="mobile-menu__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mobile-menu__footer">
        <p className="mobile-menu__meta-row">
          <span>Бесплатно · без регистрации</span>
          <span>11 колод</span>
        </p>
        <a
          className="cta mobile-menu__cta"
          href="#demo"
          onClick={(event) => handleNavigate(event, 'demo')}
        >
          Начать тренировку <span aria-hidden="true">→</span>
        </a>
        <p className="mobile-menu__caption">
          59 карточек · 6 частей в каждом разборе
        </p>
      </div>
    </div>
  );
}

export default MobileMenu;
