import type { ReactNode } from 'react';
import './Hero.css';
import { totalCards, decks } from '../../data/decks';
import { formatCards, formatDecks } from '../../utils/formatCards';

function Hero({ children }: { children?: ReactNode }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__wrapper container">
        <h1 className="hero__title" id="hero-title">
          Замыкания, event&nbsp;loop и типы — по карточке за раз
        </h1>

        <div className="hero__body">
          <div className="hero__intro">
            <p className="hero__lead">
              Тренажёр по основам JavaScript, TypeScript и React. Сначала
              отвечаешь сам, потом открываешь разбор с выводом, схемой и
              правилом в одну строку. Что даётся трудно, попадается чаще.
            </p>
            <div className="hero__actions">
              <a className="cta" href="#demo" data-start>
                Начать тренировку
              </a>
              <a className="hero__more" href="#how">
                Как проходит тренировка
              </a>
            </div>
            <p className="hero__resume" id="hero-resume" hidden></p>
            <p className="hero__note">
              <span data-total>
                {formatCards(totalCards)} · {formatDecks(decks.length)}
              </span>
              . Без регистрации, прогресс хранится в браузере.
            </p>
          </div>

          {children}
        </div>
      </div>
    </section>
  );
}

export default Hero;
