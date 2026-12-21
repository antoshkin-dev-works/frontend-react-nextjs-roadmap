import { decks, allDecks } from '../../data/decks';
import { formatCards } from '../../utils/formatCards';
import './Decks.css';

function Decks() {
  return (
    <section className="decks section" id="decks" aria-labelledby="decks-title">
      <div className="decks__wrapper container">
        <div className="section__header">
          <h2 className="section__title" id="decks-title">
            Колоды
          </h2>
          <p className="section__lead">
            От основ JavaScript до React. Начни с любой колоды или смешай все.
          </p>
        </div>
        {/* Новая колода — пункт здесь и строка в DECKS в trainer.js */}
        <ul className="decks__list">
          {decks.map((deck) => (
            <li className="decks__item" key={deck.id}>
              <div className="decks__link">
                <span className="decks__id">{deck.id}</span>
                <span className="decks__name">{deck.name}</span>
                <span className="decks__topics">{deck.topics}</span>
                <span className="decks__count">
                  {formatCards(deck.cardCount)}
                </span>
              </div>
            </li>
          ))}

          <li className="decks__item">
            <div className="decks__link">
              <span className="decks__id decks__id--all">все</span>
              <span className="decks__name">{allDecks.name}</span>
              <span className="decks__topics">{allDecks.topics}</span>
              <span className="decks__count">
                {formatCards(allDecks.cardCount)}
              </span>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default Decks;
