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
        {/* <!-- Новая колода — пункт здесь и строка в DECKS в trainer.js --> */}
        <ul className="decks__list">
          <li
            className="decks__item"
            data-deck-file="1.3_javascript_basics.cards.md"
          >
            <a className="decks__link" href="#decks">
              <span className="decks__id">1.3</span>
              <span className="decks__name">Основы JavaScript</span>
              <span className="decks__topics">
                Операторы, числа, функции, модули
              </span>
              <span className="decks__count" data-count>
                5 карточек
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.4_js_data_structures_closures.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.4">
              <span className="decks__id">1.4</span>
              <span className="decks__name">Структуры данных и замыкания</span>
              <span className="decks__topics">
                Массивы, объекты, замыкания, this, классы
              </span>
              <span className="decks__count" data-count>
                8 карточек
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.5_async_javascript.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.5">
              <span className="decks__id">1.5</span>
              <span className="decks__name">Асинхронный JavaScript</span>
              <span className="decks__topics">
                Event loop, промисы, async/await
              </span>
              <span className="decks__count" data-count>
                8 карточек
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.6_dom_api_browser.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.6">
              <span className="decks__id">1.6</span>
              <span className="decks__name">DOM API и браузер</span>
              <span className="decks__topics">DOM, события, хранилище</span>
              <span className="decks__count" data-count>
                3 карточки
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.8_typescript_basics.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.8">
              <span className="decks__id">1.8</span>
              <span className="decks__name">Основы TypeScript</span>
              <span className="decks__topics">Типы, функции, generics</span>
              <span className="decks__count" data-count>
                8 карточек
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.9_react_basics.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.9">
              <span className="decks__id">1.9</span>
              <span className="decks__name">Основы React</span>
              <span className="decks__topics">Props, state, key</span>
              <span className="decks__count" data-count>
                4 карточки
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.10_react_hooks.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.10">
              <span className="decks__id">1.10</span>
              <span className="decks__name">React: хуки</span>
              <span className="decks__topics">
                useEffect, useMemo, правила хуков, useReducer
              </span>
              <span className="decks__count" data-count>
                4 карточки
              </span>
            </a>
          </li>
          <li className="decks__item" data-deck-file="1.12_rest_api.cards.md">
            <a className="decks__link" href="trainer.html#deck-1.12">
              <span className="decks__id">1.12</span>
              <span className="decks__name">Работа с REST API</span>
              <span className="decks__topics">
                Коды ответов, идемпотентность
              </span>
              <span className="decks__count" data-count>
                5 карточек
              </span>
            </a>
          </li>
          <li className="decks__item" data-deck-file="1.13_routing.cards.md">
            <a className="decks__link" href="trainer.html#deck-1.13">
              <span className="decks__id">1.13</span>
              <span className="decks__name">Роутинг SPA (React Router)</span>
              <span className="decks__topics">
                Параметры пути, состояние фильтра в query
              </span>
              <span className="decks__count" data-count>
                2 карточки
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.14_testing_basics.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.14">
              <span className="decks__id">1.14</span>
              <span className="decks__name">Тестирование: основы</span>
              <span className="decks__topics">
                Таблица it.each, слабые проверки, it.todo, подменённый fetch
              </span>
              <span className="decks__count" data-count>
                8 карточек
              </span>
            </a>
          </li>
          <li
            className="decks__item"
            data-deck-file="1.15_web_security.cards.md"
          >
            <a className="decks__link" href="trainer.html#deck-1.15">
              <span className="decks__id">1.15</span>
              <span className="decks__name">Веб-безопасность: основы</span>
              <span className="decks__topics">
                XSS в React, хранение токена, секреты в бандле, ответ по
                статусу, транзитивные зависимости
              </span>
              <span className="decks__count" data-count>
                4 карточки
              </span>
            </a>
          </li>
          <li className="decks__item">
            <a className="decks__link" href="trainer.html#deck-all">
              <span className="decks__id decks__id--all">все</span>
              <span className="decks__name">Все колоды вперемешку</span>
              <span className="decks__topics">
                Карточки из всех колод в одной тренировке
              </span>
              <span className="decks__count" data-total>
                59 карточек
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default Decks;
