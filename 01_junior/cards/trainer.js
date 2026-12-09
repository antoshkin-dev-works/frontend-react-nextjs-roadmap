// Тренажёр фронтенд-карточек: читает колоды из md-файлов рядом со страницей
// и показывает карточки с взвешенным повтором. Формат карточки — контракт из
// 01_junior/cards/README.md.

// Колоды = md-файлы, опубликованные рядом со страницей.
// Новая колода — новая строка здесь и файл в публикации.
const DECKS = [
  {
    id: '1.3',
    name: 'Основы JavaScript',
    file: '1.3_javascript_basics.cards.md',
  },
  {
    id: '1.4',
    name: 'Структуры данных и замыкания',
    file: '1.4_js_data_structures_closures.cards.md',
  },
  {
    id: '1.5',
    name: 'Асинхронный JavaScript',
    file: '1.5_async_javascript.cards.md',
  },
  {
    id: '1.6',
    name: 'DOM API и браузер',
    file: '1.6_dom_api_browser.cards.md',
  },
  {
    id: '1.8',
    name: 'Основы TypeScript',
    file: '1.8_typescript_basics.cards.md',
  },
  {
    id: '1.9',
    name: 'Основы React',
    file: '1.9_react_basics.cards.md',
  },
  {
    id: '1.10',
    name: 'React: хуки',
    file: '1.10_react_hooks.cards.md',
  },
  {
    id: '1.12',
    name: 'Работа с REST API',
    file: '1.12_rest_api.cards.md',
  },
  {
    id: '1.13',
    name: 'Роутинг SPA (React Router)',
    file: '1.13_routing.cards.md',
  },
  {
    id: '1.14',
    name: 'Тестирование: основы',
    file: '1.14_testing_basics.cards.md',
  },
  {
    id: '1.15',
    name: 'Веб-безопасность: основы',
    file: '1.15_web_security.cards.md',
  },
];
const STORE_KEY = 'fe-cards:v1';
const MAX_WEIGHT = 8;
const MIN_WEIGHT = 0.25;
const HISTORY_LIMIT = 20;
const RESET_LABEL = 'Сбросить прогресс';

// Статус карточки выводится из веса — отдельного поля в хранилище нет,
// поэтому прогресс не расходится с тем, как часто карточка попадается.
const STATUSES = [
  { id: 'know', label: 'Знаю' },
  { id: 'again', label: 'Повторить' },
  { id: 'neutral', label: 'Без оценки' },
];

// Иконки Lucide (ISC): инлайн-SVG в цвет текста, оформление — в .icon
const icon = (className, paths) =>
  `<svg class="${className} icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  again: icon(
    'controls__icon',
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  ),
  know: icon('controls__icon', '<path d="M20 6 9 17l-5-5"/>'),
  next: icon('controls__icon', '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  done: icon('decks__done', '<path d="M20 6 9 17l-5-5"/>'),
};

// При публикации артефактом обёртку документа добавляет сервис, без lang —
// возвращаем язык, чтобы скринридер читал текст по-русски.
if (!document.documentElement.lang) document.documentElement.lang = 'ru';

// Веса, выбранная колода и фильтр — удобство одного браузера.
// Если хранилище недоступно, тренажёр работает без памяти.
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

// Ссылка с главной открывает колоду: trainer.html#deck-1.8. Хэш, а не
// ?deck=: он доходит до страницы и в артефакте, и на любом хостинге.
const linkedDeck = location.hash.match(/^#deck-(.+)$/)?.[1];

const saved = loadSaved();
const state = {
  cards: [],
  deck: saved.deck || 'all',
  onlyAgain: saved.onlyAgain === true,
  weights: saved.weights || {},
  current: null,
  revealed: false,
  // Колода только что стала выученной — вместо карточки показываем итог
  done: false,
  // Последние оценки, чтобы «Назад» вернул случайно нажатую
  history: [],
};

function persist() {
  try {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({
        weights: state.weights,
        deck: state.deck,
        onlyAgain: state.onlyAgain,
      }),
    );
  } catch {
    // приватное окно или запрет хранилища — работаем без памяти
  }
}

const el = {
  decksList: document.getElementById('decks-list'),
  progress: document.getElementById('progress'),
  progressLegend: document.getElementById('progress-legend'),
  progressBar: document.getElementById('progress-bar'),
  onlyAgain: document.getElementById('only-again'),
  card: document.getElementById('card'),
  controls: document.getElementById('controls'),
  buttons: document.getElementById('controls-buttons'),
  back: document.getElementById('back'),
  reset: document.getElementById('reset'),
};

const escapeHtml = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[c],
  );

// Если библиотека разметки не загрузилась — показываем текст как есть.
const md = (s) =>
  window.marked
    ? window.marked.parse(s)
    : `<pre><code>${escapeHtml(s)}</code></pre>`;
const mdInline = (s) =>
  window.marked ? window.marked.parseInline(s) : escapeHtml(s);

// «## ID · заголовок», строка _тип · тема_, вопрос, затем ответ
// между </summary> и </details>.
function parseDeck(text, deck) {
  return text
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const nl = section.indexOf('\n');
      const [id, ...rest] = section.slice(0, nl).trim().split(' · ');
      const body = section.slice(nl + 1);
      const detailsAt = body.indexOf('<details>');
      const summaryEnd = body.indexOf('</summary>');
      const detailsEnd = body.lastIndexOf('</details>');
      if (detailsAt < 0 || summaryEnd < 0 || detailsEnd < 0) return null;
      let question = body.slice(0, detailsAt).trim();
      let tag = '';
      const tagLine = question.match(/^_(.+?)_\s*\n/);
      if (tagLine) {
        tag = tagLine[1];
        question = question.slice(tagLine[0].length).trim();
      }
      return {
        id: id.trim(),
        title: rest.join(' · '),
        tag,
        question,
        answer: body.slice(summaryEnd + '</summary>'.length, detailsEnd).trim(),
        deck: deck.id,
      };
    })
    .filter(Boolean);
}

const weightOf = (id) => state.weights[id] ?? 1;
const statusOf = (id) => {
  const w = weightOf(id);
  return w < 1 ? 'know' : w > 1 ? 'again' : 'neutral';
};
const deckCards = (deck = state.deck) =>
  state.cards.filter((c) => deck === 'all' || c.deck === deck);
const countKnown = (cards) =>
  cards.filter((c) => statusOf(c.id) === 'know').length;
const isLearned = (cards) =>
  cards.length > 0 && countKnown(cards) === cards.length;
// Откуда тянем карточку: с фильтром — только отмеченные «Повторить»
const pool = () =>
  deckCards().filter((c) => !state.onlyAgain || statusOf(c.id) === 'again');

// Взвешенный случайный выбор: «повторить» поднимает вес, «знаю» — снижает.
function pickNext() {
  const all = pool();
  if (!all.length) return null;
  const candidates =
    all.length > 1 && state.current
      ? all.filter((c) => c.id !== state.current.id)
      : all;
  const total = candidates.reduce((sum, c) => sum + weightOf(c.id), 0);
  let r = Math.random() * total;
  for (const c of candidates) {
    r -= weightOf(c.id);
    if (r <= 0) return c;
  }
  return candidates[candidates.length - 1];
}

// Следующая по списку колода, в которой ещё есть что учить
function nextDeck() {
  const at = DECKS.findIndex((d) => d.id === state.deck);
  if (at < 0) return null;
  return [...DECKS.slice(at + 1), ...DECKS.slice(0, at)].find((d) => {
    const cards = deckCards(d.id);
    return cards.length > 0 && !isLearned(cards);
  });
}

function renderDecks() {
  const items = [{ id: 'all', name: 'Все колоды' }, ...DECKS];
  el.decksList.innerHTML = items
    .map((d) => ({ ...d, cards: deckCards(d.id) }))
    .filter((d) => d.cards.length)
    .map((d) => {
      const active = state.deck === d.id;
      const known = countKnown(d.cards);
      const total = d.cards.length;
      const learned = known === total;
      const modifier = active ? ' decks__button--active' : '';
      const countModifier = learned ? ' decks__count--done' : '';
      const deckId =
        d.id === 'all' ? '' : `<span class="decks__id">${d.id}</span> `;
      return (
        `<li class="decks__item">` +
        `<button class="decks__button${modifier} button" type="button" data-deck="${d.id}" aria-pressed="${active}">` +
        `${deckId}<span class="decks__name">${escapeHtml(d.name)}</span> ` +
        `<span class="decks__count${countModifier}">` +
        `<span aria-hidden="true">${known}/${total}</span>${learned ? ICONS.done : ''}` +
        `<span class="visually-hidden">, знаю ${known} из ${total}</span>` +
        `</span></button></li>`
      );
    })
    .join('');
  scrollToActiveDeck();
}

// На телефоне колоды — строка с прокруткой: держим выбранную в поле зрения.
// Только по горизонтали — scrollIntoView дёрнул бы и всю страницу.
function scrollToActiveDeck() {
  const active = el.decksList.querySelector('[aria-pressed="true"]');
  if (!active) return;
  const list = el.decksList.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  if (item.left < list.left || item.right > list.right) {
    el.decksList.scrollLeft += item.left - list.left - 16;
  }
}

function renderProgress() {
  const cards = deckCards();
  const counts = { know: 0, again: 0, neutral: 0 };
  for (const c of cards) counts[statusOf(c.id)] += 1;
  el.progressLegend.innerHTML = STATUSES.map(
    (s) =>
      `<span class="progress__item progress__item--${s.id}">` +
      `${s.label} <b class="progress__value">${counts[s.id]}</b></span>`,
  ).join('');
  // Текущая карточка обведена; на экране итога текущей нет
  const currentId = state.done ? null : state.current?.id;
  el.progressBar.innerHTML = cards
    .map((c) => {
      const current = c.id === currentId ? ' progress__segment--current' : '';
      return `<span class="progress__segment progress__segment--${statusOf(c.id)}${current}"></span>`;
    })
    .join('');
  el.onlyAgain.checked = state.onlyAgain;
}

const BUTTONS = {
  reveal:
    '<button class="controls__button controls__button--primary button" id="reveal" type="button" aria-keyshortcuts="Space">' +
    '<span class="controls__label">Показать ответ</span>' +
    '<kbd class="controls__key" aria-hidden="true">Пробел</kbd></button>',
  grade:
    '<button class="controls__button controls__button--again button" id="again" type="button" aria-keyshortcuts="1">' +
    `${ICONS.again}<span class="controls__text">` +
    '<span class="controls__label">Повторить</span>' +
    '<span class="controls__note">покажу чаще</span></span>' +
    '<kbd class="controls__key" aria-hidden="true">1</kbd></button>' +
    '<button class="controls__button button" id="know" type="button" aria-keyshortcuts="2">' +
    `${ICONS.know}<span class="controls__text">` +
    '<span class="controls__label">Знаю</span>' +
    '<span class="controls__note">покажу реже</span></span>' +
    '<kbd class="controls__key" aria-hidden="true">2</kbd></button>',
  'show-all':
    '<button class="controls__button controls__button--primary button" id="show-all" type="button">Показать все карточки</button>',
};

function summaryButtons() {
  const next = nextDeck();
  const stay =
    '<button class="controls__button controls__button--stay button" id="stay" type="button">' +
    `${next ? `Остаться в ${state.deck}` : 'Продолжить'}</button>`;
  if (!next) return stay;
  const cards = deckCards(next.id);
  return (
    `<button class="controls__button controls__button--primary controls__button--next button" id="next-deck" type="button" data-deck="${next.id}">` +
    `<span class="controls__text">` +
    `<span class="controls__note">Следующая колода · знаю ${countKnown(cards)} из ${cards.length}</span>` +
    `<span class="controls__label">${next.id} ${escapeHtml(next.name)}</span>` +
    `</span>${ICONS.next}</button>` +
    stay
  );
}

function setButtons(mode) {
  if (mode === 'done') {
    el.buttons.innerHTML = summaryButtons();
  } else {
    el.buttons.innerHTML = BUTTONS[mode] ?? '';
  }
}

function renderBack() {
  el.back.disabled = state.history.length === 0;
}

function renderCard() {
  if (state.done) {
    renderSummary();
    return;
  }
  const c = state.current;
  if (!c) {
    renderEmpty();
    return;
  }
  const w = weightOf(c.id);
  const weight =
    w > 1
      ? '<span class="card__weight card__weight--often">попадается чаще</span>'
      : w < 1
        ? '<span class="card__weight card__weight--rare">попадается реже</span>'
        : '';
  // Заголовок карточки нередко сам подсказывает ответ («reject не
  // останавливает функцию»): до раскрытия прячем, после — первой строкой разбора
  const headline = c.title
    ? `<p class="card__headline">${mdInline(c.title)}</p>`
    : '';
  const answer = state.revealed
    ? `<section class="card__answer" id="card-answer">` +
      `<h3 class="card__answer-title">Ответ</h3>` +
      headline +
      `<div class="card__answer-text markdown">${md(c.answer)}</div>` +
      `</section>`
    : '';
  el.card.innerHTML =
    `<div class="card__meta"><span class="card__id">${escapeHtml(c.id)}</span>` +
    `<span class="card__tag">${escapeHtml(c.tag)}</span>${weight}</div>` +
    `<h2 class="visually-hidden">Карточка ${escapeHtml(c.id)}</h2>` +
    `<div class="card__question markdown">${md(c.question)}</div>` +
    answer;
  setButtons(state.revealed ? 'grade' : 'reveal');
}

function renderEmpty() {
  // С фильтром колода может опустеть — тогда предлагаем снять фильтр
  if (state.onlyAgain && deckCards().length) {
    el.card.innerHTML =
      '<p class="card__notice"><b class="card__notice-title">Повторять нечего.</b> ' +
      'В этой колоде нет карточек с отметкой «Повторить».</p>';
    setButtons('show-all');
    return;
  }
  el.card.innerHTML =
    '<p class="card__notice">В этой колоде пока нет карточек.</p>';
  setButtons('none');
}

function renderSummary() {
  const deck = DECKS.find((d) => d.id === state.deck);
  const total = deckCards().length;
  const deckId = deck ? `<span class="card__id">${deck.id}</span>` : '';
  el.card.innerHTML =
    `<div class="card__meta">${deckId}` +
    `<span class="card__tag">${escapeHtml(deck ? deck.name : 'Все колоды')}</span></div>` +
    `<div class="card__summary"><div class="card__summary-text">` +
    `<h2 class="card__summary-title">${deck ? 'Колода выучена' : 'Все колоды выучены'}</h2>` +
    `<p class="card__summary-note">Все карточки в «Знаю». Они продолжат попадаться, ` +
    `но реже — чтобы не забылись.</p></div>` +
    `<p class="card__score"><span class="card__score-value">${total}/${total}</span> в «Знаю»</p>` +
    `</div>`;
  setButtons('done');
}

function next() {
  state.current = pickNext();
  state.revealed = false;
  renderCard();
  renderProgress();
}

function reveal() {
  if (!state.current || state.revealed) return;
  state.revealed = true;
  renderCard();
  document.getElementById('know')?.focus({ preventScroll: true });
  showAnswer();
}

// Длинный вопрос уводит ответ под панель кнопок — докручиваем к нему.
// Только если ответ правда не виден: на широком экране страница не дёргается.
function showAnswer() {
  const answer = document.getElementById('card-answer');
  if (!answer) return;
  const visibleUntil = el.controls.getBoundingClientRect().top - 48;
  if (answer.getBoundingClientRect().top < visibleUntil) return;
  const smooth = window.matchMedia(
    '(prefers-reduced-motion: no-preference)',
  ).matches;
  answer.scrollIntoView({
    block: 'start',
    behavior: smooth ? 'smooth' : 'auto',
  });
}

function grade(again) {
  if (!state.current || !state.revealed) return;
  const card = state.current;
  const learnedBefore = isLearned(deckCards());
  state.history.push({ card, weight: state.weights[card.id] });
  if (state.history.length > HISTORY_LIMIT) state.history.shift();
  const w = weightOf(card.id);
  state.weights[card.id] = again
    ? Math.min(MAX_WEIGHT, w * 2)
    : Math.max(MIN_WEIGHT, w / 2);
  persist();
  // Итог показываем один раз — в момент, когда колода стала выученной
  state.done = !learnedBefore && isLearned(deckCards());
  renderDecks();
  if (state.done) {
    state.revealed = false;
    renderCard();
    renderProgress();
  } else {
    next();
  }
  renderBack();
  window.scrollTo({ top: 0 });
}

// «Назад» возвращает прошлую карточку с открытым ответом и прежним весом
function undo() {
  const last = state.history.pop();
  if (!last) return;
  if (last.weight === undefined) delete state.weights[last.card.id];
  else state.weights[last.card.id] = last.weight;
  persist();
  state.current = last.card;
  state.revealed = true;
  state.done = false;
  renderDecks();
  renderCard();
  renderProgress();
  renderBack();
  document.getElementById('know')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}

function selectDeck(id) {
  state.deck = id;
  state.current = null;
  state.done = false;
  // Отмена — в пределах колоды: чужая карточка после «Назад» сбивала бы
  state.history = [];
  persist();
  renderDecks();
  renderBack();
  next();
}

function setOnlyAgain(value) {
  state.onlyAgain = value;
  state.current = null;
  state.done = false;
  persist();
  next();
}

function resume() {
  state.done = false;
  next();
}

el.decksList.addEventListener('click', (e) => {
  const button = e.target.closest('[data-deck]');
  if (!button) return;
  selectDeck(button.dataset.deck);
});

el.onlyAgain.addEventListener('change', () => {
  setOnlyAgain(el.onlyAgain.checked);
});

el.buttons.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.id === 'reveal') reveal();
  if (button.id === 'again') grade(true);
  if (button.id === 'know') grade(false);
  if (button.id === 'next-deck') selectDeck(button.dataset.deck);
  if (button.id === 'stay') resume();
  if (button.id === 'show-all') setOnlyAgain(false);
});

el.back.addEventListener('click', undo);

document.addEventListener('keydown', (e) => {
  // Сочетания с модификаторами — браузерные (Ctrl+1 — первая вкладка),
  // а зажатая клавиша не должна оценить подряд несколько карточек
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest('input, textarea')) return;
  const canReveal = state.current && !state.revealed && !state.done;
  if ((e.key === ' ' || e.key === 'Enter') && canReveal) {
    if (e.target.closest('button') && e.target.id !== 'reveal') return;
    e.preventDefault();
    reveal();
  } else if (e.key === '1') {
    grade(true);
  } else if (e.key === '2') {
    grade(false);
  } else if (e.code === 'KeyZ') {
    // code, а не key: на русской раскладке эта клавиша даёт «я»
    undo();
  }
});

// Сброс в два нажатия: confirm() в окне артефакта не работает.
let resetTimer;
el.reset.addEventListener('click', () => {
  if (!el.reset.classList.contains('footer__reset--armed')) {
    el.reset.classList.add('footer__reset--armed');
    el.reset.textContent = 'Нажми ещё раз, чтобы сбросить';
    resetTimer = setTimeout(() => {
      el.reset.classList.remove('footer__reset--armed');
      el.reset.textContent = RESET_LABEL;
    }, 4000);
    return;
  }
  clearTimeout(resetTimer);
  state.weights = {};
  state.history = [];
  state.done = false;
  persist();
  el.reset.classList.remove('footer__reset--armed');
  el.reset.textContent = 'Сброшено';
  renderDecks();
  renderCard();
  renderProgress();
  renderBack();
});

async function start() {
  try {
    const decks = await Promise.all(
      DECKS.map(async (deck) => {
        const res = await fetch(deck.file);
        if (!res.ok) throw new Error(`${deck.file}: ${res.status}`);
        return parseDeck(await res.text(), deck);
      }),
    );
    state.cards = decks.flat();
  } catch {
    el.card.innerHTML =
      '<p class="card__notice"><b class="card__notice-title">Карточки не загрузились.</b> ' +
      'Если страница открыта как файл с диска, браузер не даёт ей читать ' +
      'соседние файлы — открой тренажёр по ссылке из 01_junior/cards/README.md.</p>';
    setButtons('none');
    return;
  }
  if (linkedDeck) state.deck = linkedDeck;
  if (state.deck !== 'all' && !DECKS.some((d) => d.id === state.deck)) {
    state.deck = 'all';
  }
  if (linkedDeck) {
    persist();
    // Хэш больше не нужен: перезагрузка не должна перебивать колоду,
    // выбранную уже в тренажёре
    history.replaceState(null, '', location.pathname + location.search);
  }
  el.progress.hidden = false;
  renderDecks();
  next();
}

start();
