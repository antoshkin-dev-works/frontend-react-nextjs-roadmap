export type Deck = {
  id: string;
  name: string;
  topics: string;
  cardCount: number;
};

export const decks: Deck[] = [
  {
    id: '1.3',
    name: 'Основы JavaScript',
    topics: 'Операторы, числа, функции, модули',
    cardCount: 5,
  },
  {
    id: '1.4',
    name: 'Структуры данных и замыкания',
    topics: 'Массивы, объекты, замыкания, this, классы',
    cardCount: 8,
  },
  {
    id: '1.5',
    name: 'Асинхронный JavaScript',
    topics: 'Event loop, промисы, async/await',
    cardCount: 8,
  },
  {
    id: '1.6',
    name: 'DOM API и браузер',
    topics: 'DOM, события, хранилище',
    cardCount: 3,
  },
  {
    id: '1.8',
    name: 'Основы TypeScript',
    topics: 'Типы, функции, generics',
    cardCount: 8,
  },
  {
    id: '1.9',
    name: 'Основы React',
    topics: 'Props, state, key',
    cardCount: 4,
  },
  {
    id: '1.10',
    name: 'React: хуки',
    topics: 'useEffect, useMemo, правила хуков, useReducer',
    cardCount: 4,
  },
  {
    id: '1.12',
    name: 'Работа с REST API',
    topics: 'Коды ответов, идемпотентность',
    cardCount: 5,
  },
  {
    id: '1.13',
    name: 'Роутинг SPA (React Router)',
    topics: 'Параметры пути, состояние фильтра в query',
    cardCount: 2,
  },
  {
    id: '1.14',
    name: 'Тестирование: основы',
    topics: 'Таблица it.each, слабые проверки, it.todo, подменённый fetch',
    cardCount: 8,
  },
  {
    id: '1.15',
    name: 'Веб-безопасность: основы',
    topics:
      'XSS в React, хранение токена, секреты в бандле, ответ по статусу, транзитивные зависимости',
    cardCount: 4,
  },
];

export const totalCards = decks.reduce((sum, deck) => sum + deck.cardCount, 0);

export const allDecks: Deck = {
  id: 'all',
  name: 'Все колоды вперемешку',
  topics: 'Карточки из всех колод в одной тренировке',
  cardCount: 59,
};
