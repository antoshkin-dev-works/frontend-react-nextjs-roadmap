import { Link } from 'react-router';
import { decks, totalCards } from '../../data/decks';
import { formatDecks } from '../../utils/formatCards';
import './Invite.css';

function Invite() {
  return (
    <section className="invite" aria-labelledby="invite-title">
      <div className="invite__wrapper container">
        <div className="invite__content">
          <p className="invite__kicker">Тренажёр · {totalCards} карточек</p>
          <h2 className="invite__title" id="invite-title">
            Открой первую карточку
          </h2>
          <p className="invite__text">
            {formatDecks(decks.length)} по основам JavaScript, TypeScript и
            React. Без регистрации.
          </p>
        </div>
        <div className="invite__side">
          <Link className="invite__cta cta" to="/trainer/all">
            Начать тренировку <span aria-hidden="true">→</span>
          </Link>
          <p className="invite__caption">
            1.5 · Асинхронный JavaScript — первая колода
          </p>
        </div>
      </div>
    </section>
  );
}

export default Invite;
