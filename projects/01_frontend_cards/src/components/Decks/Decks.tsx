import { Link } from 'react-router';
import { allDecks, decks } from '../../data/decks';
import { formatCards } from '../../utils/formatCards';
import './Decks.css';

const splitAt = 6;
const leftDecks = decks.slice(0, splitAt);
const rightDecks = decks.slice(splitAt);

function DeckItem({ deck }: { deck: (typeof decks)[number] }) {
  return (
    <li className="decks__item">
      <Link className="decks__link" to={`/trainer/${deck.id}`}>
        <div className="decks__head">
          <span className="decks__id">{deck.id}</span>
          <h3 className="decks__name">{deck.name}</h3>
          <span className="decks__count">{formatCards(deck.cardCount)}</span>
        </div>
        <p className="decks__topics">{deck.topics}</p>
      </Link>
    </li>
  );
}

function Decks() {
  return (
    <section className="decks section" id="decks" aria-labelledby="decks-title">
      <div className="decks__wrapper container">
        <div className="section__head">
          <div className="section__meta">
            <span className="section__index">03</span>
            <span className="section__label">колоды</span>
          </div>
          <div className="section__header">
            <h2 className="section__title" id="decks-title">
              Одиннадцать колод — от основ до React
            </h2>
            <p className="section__lead">
              Начни с любой темы или смешай все 59 карточек. Прогресс хранится в
              браузере.
            </p>
          </div>
        </div>

        {/* Новая колода — пункт здесь и строка в DECKS в trainer.js */}
        <div className="decks__columns">
          <ul className="decks__list">
            {leftDecks.map((deck) => (
              <DeckItem deck={deck} key={deck.id} />
            ))}
          </ul>
          <div className="decks__side">
            <ul className="decks__list">
              {rightDecks.map((deck) => (
                <DeckItem deck={deck} key={deck.id} />
              ))}
            </ul>
            <ul className="decks__list decks__list--all">
              <li>
                <Link className="decks__link decks__all" to="/trainer/all">
                  <span className="decks__id decks__id--all">все</span>
                  <div className="decks__all-text">
                    <h3 className="decks__name">{allDecks.name}</h3>
                    <p className="decks__topics decks__topics--all">
                      {allDecks.topics}
                    </p>
                  </div>
                  <span className="decks__count decks__count--all">
                    {formatCards(allDecks.cardCount)}
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Decks;
