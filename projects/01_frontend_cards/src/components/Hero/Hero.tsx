import type { ReactNode } from 'react';
import { decks, totalCards } from '../../data/decks';
import { formatCards, formatDecks } from '../../utils/formatCards';
import './Hero.css';

function Hero({ children }: { children?: ReactNode }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__wrapper container">
        <div className="hero__inner">
          <div className="hero__intro">
            <p className="hero__kicker">
              <span className="hero__kicker-mark" aria-hidden="true" />
              Тренажёр по фронтенд · {formatCards(totalCards)} ·{' '}
              {formatDecks(decks.length)}
            </p>
            <h1 className="hero__title" id="hero-title">
              Замыкания, event&nbsp;loop и типы — по карточке за раз
            </h1>
            <p className="hero__lead">
              Сначала отвечаешь сам, потом открываешь разбор: вывод, схема, суть
              и правило в одну строку. Что даётся трудно — попадается чаще.
            </p>
            <div className="hero__actions">
              <a className="cta" href="#demo" data-start>
                Начать тренировку <span aria-hidden="true">→</span>
              </a>
              <a className="hero__more" href="#how">
                Как проходит тренировка
              </a>
            </div>
            <p className="hero__resume" id="hero-resume" hidden></p>
          </div>

          {children}
        </div>
      </div>
    </section>
  );
}

export default Hero;
