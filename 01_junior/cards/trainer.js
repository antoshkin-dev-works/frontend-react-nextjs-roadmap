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
];
const STORE_KEY = 'fe-cards:v1';
const MAX_WEIGHT = 8;
const MIN_WEIGHT = 0.25;
const RESET_LABEL = 'Сбросить, что знаю и что повторить';

// При публикации артефактом обёртку документа добавляет сервис, без lang —
// возвращаем язык, чтобы скринридер читал текст по-русски.
if (!document.documentElement.lang) document.documentElement.lang = 'ru';

// Веса и выбранная колода — удобство одного браузера.
// Если хранилище недоступно, тренажёр работает без памяти.
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

const saved = loadSaved();
const state = {
  cards: [],
  deck: saved.deck || 'all',
  weights: saved.weights || {},
  current: null,
  revealed: false,
  session: { know: 0, again: 0 },
};

function persist() {
  try {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ weights: state.weights, deck: state.deck }),
    );
  } catch {
    // приватное окно или запрет хранилища — работаем без памяти
  }
}

const el = {
  decksList: document.getElementById('decks-list'),
  decksStats: document.getElementById('decks-stats'),
  card: document.getElementById('card'),
  buttons: document.getElementById('controls-buttons'),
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
const pool = () =>
  state.cards.filter((c) => state.deck === 'all' || c.deck === state.deck);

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

function renderDecks() {
  const counts = { all: state.cards.length };
  for (const c of state.cards) counts[c.deck] = (counts[c.deck] || 0) + 1;
  const items = [{ id: 'all', name: 'Все колоды' }, ...DECKS];
  el.decksList.innerHTML = items
    .filter((d) => counts[d.id])
    .map((d) => {
      const active = state.deck === d.id;
      const modifier = active ? ' decks__button--active' : '';
      const deckId =
        d.id === 'all' ? '' : `<span class="decks__id">${d.id}</span> `;
      return (
        `<li class="decks__item">` +
        `<button class="decks__button${modifier} button" type="button" data-deck="${d.id}" aria-pressed="${active}">` +
        `${deckId}<span class="decks__name">${escapeHtml(d.name)}</span> ` +
        `<span class="decks__count">${counts[d.id]}<span class="visually-hidden"> карточек</span></span>` +
        `</button></li>`
      );
    })
    .join('');
}

function renderStats() {
  const { know, again } = state.session;
  el.decksStats.textContent =
    know + again === 0
      ? `В колоде ${pool().length} карточек.`
      : `В колоде ${pool().length} · за сегодня: знаю ${know}, повторить ${again}.`;
}

function setButtons(mode) {
  if (mode === 'reveal') {
    el.buttons.innerHTML =
      '<button class="controls__button controls__button--reveal button" id="reveal" type="button">Показать ответ</button>';
  } else if (mode === 'grade') {
    el.buttons.innerHTML =
      '<button class="controls__button controls__button--again button" id="again" type="button">Повторить</button>' +
      '<button class="controls__button controls__button--know button" id="know" type="button">Знаю</button>';
  } else {
    el.buttons.innerHTML = '';
  }
}

function renderCard() {
  const c = state.current;
  if (!c) {
    el.card.innerHTML =
      '<p class="card__notice">В этой колоде пока нет карточек.</p>';
    setButtons('none');
    return;
  }
  const w = weightOf(c.id);
  const weight =
    w > 1
      ? '<span class="card__weight card__weight--often">попадается чаще</span>'
      : w < 1
        ? '<span class="card__weight card__weight--rare">попадается реже</span>'
        : '';
  const answer = state.revealed
    ? `<section class="card__answer">` +
      `<h3 class="card__answer-title">Ответ</h3>` +
      `<div class="card__answer-text markdown">${md(c.answer)}</div>` +
      `</section>`
    : '';
  el.card.innerHTML =
    `<div class="card__meta"><span class="card__id">${escapeHtml(c.id)}</span>` +
    `<span class="card__tag">${escapeHtml(c.tag)}</span>${weight}</div>` +
    `<h2 class="card__title">${mdInline(c.title)}</h2>` +
    `<div class="card__question markdown">${md(c.question)}</div>` +
    answer;
  setButtons(state.revealed ? 'grade' : 'reveal');
}

function next() {
  state.current = pickNext();
  state.revealed = false;
  renderCard();
  renderStats();
}

function reveal() {
  if (!state.current || state.revealed) return;
  state.revealed = true;
  renderCard();
  document.getElementById('know')?.focus({ preventScroll: true });
}

function grade(again) {
  if (!state.current || !state.revealed) return;
  const id = state.current.id;
  const w = weightOf(id);
  state.weights[id] = again
    ? Math.min(MAX_WEIGHT, w * 2)
    : Math.max(MIN_WEIGHT, w / 2);
  state.session[again ? 'again' : 'know'] += 1;
  persist();
  next();
  window.scrollTo({ top: 0 });
}

el.decksList.addEventListener('click', (e) => {
  const button = e.target.closest('[data-deck]');
  if (!button) return;
  state.deck = button.dataset.deck;
  state.current = null;
  persist();
  renderDecks();
  next();
});

el.buttons.addEventListener('click', (e) => {
  const id = e.target.closest('button')?.id;
  if (id === 'reveal') reveal();
  if (id === 'again') grade(true);
  if (id === 'know') grade(false);
});

document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea')) return;
  if ((e.key === ' ' || e.key === 'Enter') && !state.revealed) {
    if (e.target.closest('button') && e.target.id !== 'reveal') return;
    e.preventDefault();
    reveal();
  } else if (e.key === '1') {
    grade(true);
  } else if (e.key === '2') {
    grade(false);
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
  state.session = { know: 0, again: 0 };
  persist();
  el.reset.classList.remove('footer__reset--armed');
  el.reset.textContent = 'Сброшено';
  renderCard();
  renderStats();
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
  if (state.deck !== 'all' && !DECKS.some((d) => d.id === state.deck)) {
    state.deck = 'all';
  }
  renderDecks();
  next();
}

start();
