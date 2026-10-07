// Главная тренажёра: оживляет демо-карточку, сверяет числа карточек с
// md-колодами и предлагает продолжить тем, кто уже тренировался.
// Без скрипта страница целая: ответ открывается через <details>, а числа
// взяты из разметки.

// При публикации артефактом обёртку документа добавляет сервис, без lang —
// возвращаем язык, чтобы скринридер читал текст по-русски.
if (!document.documentElement.lang) document.documentElement.lang = 'ru';

// Тот же ключ, что в trainer.js: главная и тренажёр делят одно хранилище
const STORE_KEY = 'fe-cards:v1';

const CARD_FORMS = {
  one: 'карточка',
  few: 'карточки',
  many: 'карточек',
  other: 'карточки',
};
const pluralRules = new Intl.PluralRules('ru');
const formatCards = (n) => `${n} ${CARD_FORMS[pluralRules.select(n)]}`;

const el = {
  demoDetails: document.getElementById('demo-details'),
  demoAnswer: document.getElementById('demo-answer'),
  demoGrade: document.getElementById('demo-grade'),
  demoResult: document.getElementById('demo-result'),
  demoRestart: document.getElementById('demo-restart'),
  resume: document.getElementById('hero-resume'),
};

// Демо повторяет шаги тренажёра: ответ → оценка → что будет с карточкой.
// Фокус переводим на новый текст, чтобы скринридер его прочёл.
el.demoDetails.addEventListener('toggle', () => {
  if (!el.demoDetails.open) return;
  el.demoGrade.hidden = false;
  el.demoAnswer.focus({ preventScroll: true });
});

el.demoGrade.addEventListener('click', (e) => {
  const button = e.target.closest('[data-grade]');
  if (!button) return;
  const grade = button.dataset.grade;
  for (const text of el.demoResult.querySelectorAll('[data-result]')) {
    text.hidden = text.dataset.result !== grade;
  }
  el.demoGrade.hidden = true;
  el.demoResult.hidden = false;
  el.demoResult
    .querySelector(`[data-result="${grade}"]`)
    .focus({ preventScroll: true });
});

el.demoRestart.addEventListener('click', () => {
  el.demoResult.hidden = true;
  el.demoGrade.hidden = true;
  el.demoDetails.open = false;
  el.demoDetails.querySelector('summary').focus();
});

// Кто уже тренировался, тому главная кнопка предлагает продолжить.
// Хранилище недоступно (приватное окно) — страница остаётся как есть.
function showResume() {
  let weights;
  try {
    weights = JSON.parse(localStorage.getItem(STORE_KEY))?.weights;
  } catch {
    return;
  }
  if (!weights || !Object.keys(weights).length) return;
  for (const link of document.querySelectorAll('[data-start]')) {
    link.textContent = 'Продолжить тренировку';
  }
  const known = Object.values(weights).filter((w) => w < 1).length;
  if (!known) return;
  el.resume.textContent = `В «Знаю» уже ${formatCards(known)}.`;
  el.resume.hidden = false;
}

// Число карточек — по заголовкам «## » в md-колодах, как их делит
// trainer.js. Файлов нет (страница открыта с диска) — остаются числа из
// разметки.
async function syncCounts() {
  const decks = [...document.querySelectorAll('[data-deck-file]')];
  let counts;
  try {
    counts = await Promise.all(
      decks.map(async (deck) => {
        const res = await fetch(deck.dataset.deckFile);
        if (!res.ok) throw new Error(`${deck.dataset.deckFile}: ${res.status}`);
        return (await res.text()).match(/^## /gm)?.length ?? 0;
      }),
    );
  } catch {
    return;
  }
  decks.forEach((deck, i) => {
    deck.querySelector('[data-count]').textContent = formatCards(counts[i]);
  });
  const total = counts.reduce((sum, n) => sum + n, 0);
  for (const node of document.querySelectorAll('[data-total]')) {
    node.textContent = formatCards(total);
  }
}

showResume();
syncCounts();
