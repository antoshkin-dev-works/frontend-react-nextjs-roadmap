/*
  Блок 1.5 · Тема 3: async/await и обработка ошибок

  ГЛАВНАЯ ИДЕЯ: async/await — это синтаксис поверх промисов, а не другой
  механизм. Никакой новой асинхронности он не приносит:
    — async-функция ВСЕГДА возвращает промис;
    — await ставит на паузу тело функции (не поток!) до разрешения промиса;
    — код после await — это, по сути, содержимое .then, только записанное
      линейно.

  Зачем: возвращается обычный поток чтения сверху вниз, работает привычный
  try/catch, легко ставить точки останова в отладчике. Ценой одной новой
  ловушки — случайной последовательности там, где нужна параллельность
  (раздел 4). Это самая частая ошибка производительности на джуниорских
  код-ревью.

  КАК ЗАПУСТИТЬ: node 05_async_await.demo.js
*/

'use strict';

const delay = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

function loadUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id <= 0) reject(new Error('неверный id'));
      else resolve({ id, name: `Пользователь-${id}` });
    }, 30);
  });
}

// ============================================================
// 1. ASYNC-ФУНКЦИЯ ВСЕГДА ВОЗВРАЩАЕТ ПРОМИС
// ============================================================

async function plain() {
  return 42; // не промис — но снаружи придёт Promise<42>
}
console.log('--- 1. Основы ---');
console.log(plain());              // Promise { 42 }
plain().then((v) => console.log('через then:', v));

// throw внутри async — это отклонённый промис, не синхронное исключение
async function boom() {
  throw new Error('внутри async');
}
boom().catch((e) => console.log('throw стал reject:', e.message));

// ============================================================
// 2. AWAIT ВМЕСТО ЦЕПОЧКИ
// ============================================================

async function withThen() {
  return loadUser(1)
    .then((user) => delay(10, `${user.name} обработан`))
    .then((text) => text.toUpperCase());
}

async function withAwait() {
  const user = await loadUser(1);           // пауза до разрешения
  const text = await delay(10, `${user.name} обработан`);
  return text.toUpperCase();                // читается сверху вниз
}

(async () => {
  console.log('\n--- 2. then против await ---');
  console.log(await withThen());
  console.log(await withAwait());
})();

/*
  await работает с любым «thenable», а не только с промисом. Если справа
  обычное значение — оно просто оборачивается, но выполнение всё равно
  уходит в микрозадачу:
    await 42;   ← не бесполезно: это точка выхода в event loop
*/

// ============================================================
// 3. ОБРАБОТКА ОШИБОК
// ============================================================

setTimeout(async () => {
  console.log('\n--- 3. try/catch ---');

  // Здесь try/catch РАБОТАЕТ — в отличие от колбэков (тема 1), потому что
  // await возвращает выполнение в ту же функцию, а не в новый стек.
  try {
    await loadUser(-1);
    console.log('сюда не попадём');
  } catch (err) {
    console.log('поймали:', err.message);
  } finally {
    console.log('finally: как и в промисах');
  }

  // ГРАНИЦЫ try: оборачивать надо только то, что реально может упасть.
  // Гигантский try на всю функцию скрывает, что именно сломалось.
  async function goodBoundaries(id) {
    let user;
    try {
      user = await loadUser(id);
    } catch {
      return { id: 0, name: 'Гость' };   // осмысленный фолбэк
    }
    return { ...user, loadedAt: 'сейчас' }; // это уже не может упасть
  }
  console.log(await goodBoundaries(-1));

  // ЛОВУШКА: забытый await «прячет» ошибку от try/catch — функция вернёт
  // управление раньше, чем промис отклонится.
  try {
    loadUser(-1);            // ← нет await: ошибка улетит мимо catch
  } catch {
    console.log('этого не увидим');
  }
  await delay(50); // ждём, чтобы отказ успел стать unhandled rejection
  console.log('забытый await → ошибка ушла мимо try/catch');
}, 200);

process.on('unhandledRejection', (reason) => {
  console.log('  [демонстрация] необработанный reject:', reason.message);
});

// ============================================================
// 4. ГЛАВНАЯ ЛОВУШКА: ПОСЛЕДОВАТЕЛЬНО ТАМ, ГДЕ НУЖНО ПАРАЛЛЕЛЬНО
// ============================================================

setTimeout(async () => {
  console.log('\n--- 4. Последовательно против параллельно ---');

  // ПЛОХО: три независимых запроса выполняются по очереди — 90 мс
  console.time('последовательно');
  const u1 = await loadUser(1);
  const u2 = await loadUser(2);
  const u3 = await loadUser(3);
  console.timeEnd('последовательно');
  console.log([u1, u2, u3].map((u) => u.id));

  // ХОРОШО: запускаем все три СРАЗУ, ждём вместе — 30 мс
  console.time('параллельно');
  const users = await Promise.all([loadUser(1), loadUser(2), loadUser(3)]);
  console.timeEnd('параллельно');
  console.log(users.map((u) => u.id));

  /*
    ПРАВИЛО: последовательный await оправдан ТОЛЬКО когда следующий запрос
    зависит от результата предыдущего:
        const user = await loadUser(1);
        const posts = await loadPosts(user.id);   ← зависимость, всё верно
    Если зависимости нет — Promise.all.

    Промежуточный вариант — запустить, а ждать позже:
        const pA = loadUser(1);      // старт немедленно
        const pB = loadUser(2);      // старт немедленно
        const a = await pA;          // ждём уже запущенное
        const b = await pB;
  */
}, 400);

// ============================================================
// 5. AWAIT В ЦИКЛАХ
// ============================================================

setTimeout(async () => {
  console.log('\n--- 5. Циклы ---');

  const ids = [1, 2, 3];

  // Последовательно (иногда это именно то, что нужно — например, чтобы не
  // превысить лимит запросов к API):
  console.time('цикл for...of');
  const namesSeq = [];
  for (const id of ids) {
    const user = await loadUser(id);   // ждём каждого
    namesSeq.push(user.name);
  }
  console.timeEnd('цикл for...of');

  // Параллельно: map возвращает массив ПРОМИСОВ, затем один await
  console.time('map + Promise.all');
  const namesPar = await Promise.all(ids.map((id) => loadUser(id)));
  console.timeEnd('map + Promise.all');
  console.log(namesPar.map((u) => u.id));

  /*
    ЛОВУШКА: await внутри forEach НЕ работает — forEach не ждёт колбэк,
    он просто вызовет три async-функции и пойдёт дальше:

      ids.forEach(async (id) => { await loadUser(id); });
      console.log('готово');   ← напечатается ДО загрузки

    Правильно: for...of (последовательно) или map + Promise.all (параллельно).
  */
  const order = [];
  ids.forEach(async (id) => { await loadUser(id); order.push(id); });
  console.log('после forEach порядок:', order); // [] — ничего ещё не готово
}, 700);

// ============================================================
// 6. ПОЛЕЗНЫЕ ПРИЁМЫ
// ============================================================

setTimeout(async () => {
  console.log('\n--- 6. Приёмы ---');

  // 6.1 Ошибка как значение — когда падение одного не должно ронять всё
  const settled = await Promise.allSettled([loadUser(1), loadUser(-1)]);
  console.log(settled.map((r) => r.status));

  // 6.2 Таймаут поверх любого промиса
  const withTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('таймаут')), ms)),
  ]);
  try {
    await withTimeout(delay(200, 'долго'), 40);
  } catch (err) {
    console.log('таймаут сработал:', err.message);
  }

  // 6.3 Отмена запроса через AbortController — то же, что используется с
  // fetch (Блок 1.12) и в cleanup у useEffect (Блок 1.10)
  const controller = new AbortController();
  const cancellable = (signal) => new Promise((resolve, reject) => {
    const id = setTimeout(() => resolve('успел'), 100);
    signal.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new Error('отменено'));
    });
  });
  const task = cancellable(controller.signal);
  controller.abort();
  try {
    await task;
  } catch (err) {
    console.log('отмена:', err.message);
  }

  // 6.4 Top-level await доступен в ES-модулях (.mjs / "type": "module"),
  // но не в CommonJS — поэтому здесь всё завёрнуто в async-функции.
}, 1050);

/*
  МИНИ-ШПАРГАЛКА

  БАЗА:
    async-функция всегда возвращает промис
    throw внутри async === reject
    await ставит на паузу ФУНКЦИЮ, не поток
    await работает с любым thenable

  ОШИБКИ:
    try/catch/finally работает как обычно
    границы try — вокруг того, что реально падает
    забытый await → ошибка минует try/catch (unhandled rejection)

  ПАРАЛЛЕЛЬНОСТЬ:
    последовательный await — только при реальной зависимости
    независимые запросы   — Promise.all
    «запустить сейчас, ждать позже» — сохранить промис в переменную

  ЦИКЛЫ:
    for...of + await        — последовательно (лимиты API, порядок важен)
    map + Promise.all       — параллельно
    forEach + await         — НЕ РАБОТАЕТ, forEach не ждёт

  ПРИЁМЫ:
    Promise.allSettled — падение одного не рушит всё
    Promise.race       — таймауты
    AbortController    — отмена (fetch, cleanup в React)

  ОЖИДАЕМЫЙ ВЫВОД: запусти `node 05_async_await.demo.js`. Главное для
  сверки — раздел 4: «последовательно» ≈90 мс против «параллельно» ≈30 мс
  при одинаковом результате. И раздел 5: после forEach массив пуст.
*/
