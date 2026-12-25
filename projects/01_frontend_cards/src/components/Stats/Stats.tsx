import { decks, totalCards } from '../../data/decks';
import './Stats.css';

const partsCount = '06';
const accountsCount = '00';

function Stats() {
  return (
    <section className="stats" aria-label="Тренажёр в цифрах">
      <ul className="stats__list container">
        <li className="stats__item">
          <span className="stats__value">{totalCards}</span>
          <span className="stats__label">карточек в колодах</span>
        </li>
        <li className="stats__item">
          <span className="stats__value">{decks.length}</span>
          <span className="stats__label">колод по темам</span>
        </li>
        <li className="stats__item">
          <span className="stats__value">{partsCount}</span>
          <span className="stats__label">частей в каждом разборе</span>
        </li>
        <li className="stats__item">
          <span className="stats__value">{accountsCount}</span>
          <span className="stats__label">регистраций и аккаунтов</span>
        </li>
      </ul>
    </section>
  );
}

export default Stats;
