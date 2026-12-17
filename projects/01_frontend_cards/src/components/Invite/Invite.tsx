import { decks } from '../../data/decks';
import { formatDecks } from '../../utils/formatCards';
import './Invite.css';

function Invite() {
  return (
    <section className="invite" aria-labelledby="invite-title">
      <div className="invite__wrapper container">
        <div className="invite__content">
          <h2 className="invite__title" id="invite-title">
            Открой первую карточку
          </h2>
          <p className="invite__text">
            {formatDecks(decks.length)} по основам JavaScript, TypeScript и
            React. Без регистрации.
          </p>
        </div>
        <a className="invite__cta cta cta--ink" href="#demo">
          Начать тренировку
        </a>
      </div>
    </section>
  );
}

export default Invite;
