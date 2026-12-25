import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { decks, totalCards } from '../../data/decks';
import { loadProgress } from '../../storage/progress';
import { formatCards, formatDecks } from '../../utils/formatCards';
import './Hero.css';

function Hero({ children }: { children?: ReactNode }) {
  // Кто уже тренировался, тому главная кнопка предлагает продолжить — как
  // showResume в прототипе. Недоступное хранилище loadProgress отдаёт пустотой.
  const [progress] = useState(loadProgress);
  const hasProgress = Object.keys(progress.weights).length > 0;
  const known = Object.values(progress.weights).filter(
    (weight) => weight < 1,
  ).length;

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
              <Link className="cta" to="/trainer/all" data-start>
                {hasProgress ? 'Продолжить тренировку' : 'Начать тренировку'}{' '}
                <span aria-hidden="true">→</span>
              </Link>
              <a className="hero__more" href="#how">
                Как проходит тренировка
              </a>
            </div>
            {known > 0 && (
              <p className="hero__resume" id="hero-resume">
                В «Знаю» уже {formatCards(known)}.
              </p>
            )}
          </div>

          {children}
        </div>
      </div>
    </section>
  );
}

export default Hero;
