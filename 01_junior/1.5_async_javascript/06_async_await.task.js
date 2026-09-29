/*
  Блок 1.5 · Тема 3: async/await и обработка ошибок — практика

  Как решать: пишите код на местах // YOUR CODE HERE. В заданиях на
  скорость обязательно замеряйте время через console.time/timeEnd —
  без замера легко «решить» задание, не решив её.

  КАК ЗАПУСТИТЬ: node 06_async_await.task.js
  Не подглядывайте в 05_async_await.demo.js, пока не попробуете сами.
*/

'use strict';

process.on('unhandledRejection', (reason) => {
  console.log('  [не пойман] unhandled rejection:', reason?.message ?? reason);
});

const delay = (ms, value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

function loadUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id <= 0) reject(new Error('неверный id'));
      else resolve({ id, name: `Пользователь-${id}` });
    }, 30);
  });
}

// ============================================================
// ЗАДАНИЕ 1: Предскажите ДО запуска, что напечатает console.log(plain()) —
// число или что-то другое. Потом проверьте.
// ============================================================
async function plain() {
  return 42;
}
console.log('Задание 1:', plain());
/*
  YOUR ANSWER HERE (что печатается и почему):

  Задание 1: Promise { 42 }

  async возвращает промис в любом случае, даже если мы этого явно не делаем как в примере, чтобы вернуть число 42 нужно воспользоваться методом then() у промиса и с помощью него вернуть нудное значение.
  Получается что async оборачивает наше возвращенное значение 42 в промис.
*/

// ============================================================
// ЗАДАНИЕ 2: Перепишите цепочку .then на async/await. Результат должен
// быть тем же: имя пользователя в верхнем регистре.
// ============================================================
function withThen(id) {
  return loadUser(id)
    .then((user) => delay(10, user.name))
    .then((name) => name.toUpperCase());
}
async function withAwait(id) {
  // YOUR CODE HERE
  const user = await loadUser(id);
  const text = await delay(10, user.name);
  return text.toUpperCase();
}
setTimeout(async () => {
  console.log('Задание 2:', await withThen(1), '|', await withAwait(1));
}, 50);

// ============================================================
// ЗАДАНИЕ 3: Обработайте ошибку так, чтобы функция возвращала гостя
// { id: 0, name: 'Гость' } при любом сбое загрузки, и при этом ВСЕГДА
// печаталось 'загрузка завершена' — независимо от исхода.
// ============================================================
async function loadUserSafe(id) {
  // YOUR CODE HERE

  try {
    const user = await loadUser(id);
    return user;
  } catch {
    return { id: 0, name: 'Гость' };
  } finally {
    console.log('загрузка завершена');
  }
}
setTimeout(async () => {
  console.log('Задание 3:', await loadUserSafe(-1), await loadUserSafe(1));
}, 150);

// ============================================================
// ЗАДАНИЕ 4: Найдите ошибку. try/catch стоит на месте, но ошибка всё
// равно улетает мимо него. Объясните причину и почините.
// ============================================================
setTimeout(async () => {
  console.log('Задание 4:');
  try {
    await loadUser(-1); // YOUR CODE HERE
  } catch (err) {
    console.log('  поймали:', err.message);
  }
  await delay(60);
}, 250);
/*
  YOUR ANSWER HERE (почему catch не сработал):

  catch не сработал, потому что в момент вызова loadUser(-1) возвращает
  промис, а не ошибку: синхронно ничего не падает, try завершается, catch
  пропускается. Промис отклоняется позже — через 30 мс колбэк setTimeout
  внутри loadUser вызывает reject, а выполнение к этому моменту уже не
  внутри try, ловить ошибку некому.

  await ставит функцию на паузу внутри try до того, как промис
  разрешится, и если промис отклонён — выбрасывает ошибку в этой же
  строке, как обычный throw, поэтому её ловит catch.
*/

// ============================================================
// ЗАДАНИЕ 5: Код ниже загружает трёх независимых пользователей и тратит
// на это ≈90 мс. Перепишите так, чтобы уложиться в ≈30 мс, не меняя
// loadUser. Замер оставьте — он должен подтвердить результат.
// ============================================================
setTimeout(async () => {
  console.time('Задание 5 (медленно)');
  const a = await loadUser(1);
  const b = await loadUser(2);
  const c = await loadUser(3);
  console.timeEnd('Задание 5 (медленно)');
  console.log(
    'Задание 5:',
    [a, b, c].map((u) => u.id),
  );

  // YOUR CODE HERE — быстрая версия со своим замером
  console.time('быстро');
  const users = await Promise.all([loadUser(1), loadUser(2), loadUser(3)]);
  console.timeEnd('быстро');
  console.log(users.map((u) => u.id));
}, 350);

// ============================================================
// ЗАДАНИЕ 6: А здесь последовательность ОБЯЗАТЕЛЬНА — второй запрос
// зависит от результата первого. Напишите функцию, которая сначала
// грузит пользователя, а потом его посты, и верните строку
// 'Пользователь-1: 2 поста'. Ускорять тут нечего — объясните в
// комментарии, как отличить этот случай от задания 5.
// ============================================================
const loadPosts = (userId) => delay(30, [`пост A${userId}`, `пост B${userId}`]);

async function loadUserWithPosts(id) {
  // YOUR CODE HERE
  const user = await loadUser(id);
  const posts = await loadPosts(user.id);

  return `${user.name}: ${posts.length} поста`;
}
setTimeout(async () => {
  console.log('Задание 6:', await loadUserWithPosts(1));
}, 500);
/*
  YOUR ANSWER HERE (как отличить зависимые запросы от независимых):
  
  Как отличить: если аргумент следующего запроса берётся из результата
  предыдущего — запросы зависимы, нужен последовательный await.
  Если все аргументы известны заранее (как id 1, 2, 3 в задании 5) — они
  независимы, их запускаем вместе через Promise.all.
*/

// ============================================================
// ЗАДАНИЕ 7: Предскажите ДО запуска, что напечатает 'после forEach', и
// почините код так, чтобы порядок в массиве оказался [1, 2, 3] к моменту
// печати. Решите двумя способами: последовательным и параллельным.
// ============================================================
setTimeout(async () => {
  const ids = [1, 2, 3];
  const order = [];
  ids.forEach(async (id) => {
    await loadUser(id);
    order.push(id);
  });
  console.log('Задание 7 (после forEach):', order);

  // YOUR CODE HERE — последовательный вариант
  const seq = [];
  for (const id of ids) {
    await loadUser(id);
    seq.push(id);
  }
  console.log('Задание 7 (последовательно):', seq); // [1, 2, 3]

  // YOUR CODE HERE — параллельный вариант
  const par = await Promise.all(
    ids.map(async (id) => {
      await loadUser(id);
      return id;
    }),
  );
  console.log('Задание 7 (параллельно):', par); // [1, 2, 3]
}, 600);
/*
  YOUR ANSWER HERE (почему forEach не дожидается await):

  напечатается []
  
  Почему forEach не дожидается await:
  forEach вызывает колбэк и игнорирует его возвращаемое значение, а у
  async-колбэка это промис. await работает только внутри колбэка и
  ставит на паузу его, но не внешний код. for...of ждёт, потому что await
  стоит прямо во внешней функции. Promise.all ждёт, потому что map
  собирает промисы в массив, а не выбрасывает их.
*/

// ============================================================
// ЗАДАНИЕ 8: Загрузите четырёх пользователей, один из которых заведомо
// сломан (id = -1). Нужно, чтобы сбой одного НЕ отменял остальных:
// напечатайте имена успешных и количество ошибок.
// ============================================================
setTimeout(async () => {
  const ids = [1, -1, 2, 3];
  // YOUR CODE HERE
  // ожидается что-то вроде: 'Задание 8: успешно 3, ошибок 1'
  const results = await Promise.allSettled(ids.map((id) => loadUser(id)));

  const ok = results
    .filter((r) => r.status === 'fulfilled')
    .map((r) => r.value.name);

  const failed = results.filter((r) => r.status === 'rejected');

  console.log(`Задание 8: успешно ${ok.length}, ошибок ${failed.length}`);
}, 750);

// ============================================================
// ЗАДАНИЕ 9: Напишите fetchWithTimeout(promise, ms) на async/await:
// если промис не успел за ms — выбросить ошибку 'таймаут'.
// Подсказка: сам таймаут проще всего построить на комбинаторе из темы 2.
// ============================================================
async function fetchWithTimeout(promise, ms) {
  // YOUR CODE HERE
  return await Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('таймаут')), ms),
    ),
  ]);
}
setTimeout(async () => {
  try {
    await fetchWithTimeout(delay(200, 'долго'), 40);
    console.log('Задание 9: успели');
  } catch (err) {
    console.log('Задание 9:', err.message); // 'таймаут'
  }
}, 850);

// ============================================================
// ЗАДАНИЕ 10 (сложнее): Напишите retry(fn, attempts, pauseMs) на
// async/await: вызывает fn(), при ошибке ждёт pauseMs и пробует снова,
// но не больше attempts раз. Если все попытки провалились — пробросить
// последнюю ошибку наверх.
// ============================================================
async function retry(fn, attempts, pauseMs) {
  // YOUR CODE HERE
  let lastError;

  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < attempts) await delay(pauseMs);
    }
  }

  throw lastError;
}
setTimeout(async () => {
  let tries = 0;
  const flaky = async () => {
    tries += 1;
    if (tries < 3) throw new Error(`попытка ${tries}`);
    return 'успех';
  };
  console.log('Задание 10:', await retry(flaky, 5, 10), '| попыток:', tries); // успех | 3
}, 950);

// ============================================================
// ЗАДАНИЕ 11 (сложнее): Напишите loadInBatches(ids, batchSize) — грузит
// пользователей ПАЧКАМИ: внутри пачки параллельно, пачки — по очереди.
// Это реальный приём против лимитов API: 100 запросов разом сервер
// отклонит, а по 5 — примет.
// Проверка: 6 id при batchSize 2 → примерно 3 × 30 = 90 мс, а не 30 и не 180.
// ============================================================
async function loadInBatches(ids, batchSize) {
  // YOUR CODE HERE
  const result = [];

  for (let i = 0; i < ids.length; i += batchSize) {
    const batch = ids.slice(i, i + batchSize);
    const users = await Promise.all(batch.map((id) => loadUser(id)));
    result.push(...users);
  }

  return result;
}
setTimeout(async () => {
  console.time('Задание 11');
  const users = await loadInBatches([1, 2, 3, 4, 5, 6], 2);
  console.timeEnd('Задание 11');
  console.log(
    'Задание 11:',
    users?.map?.((u) => u.id),
  );
}, 1050);

// ============================================================
// ЗАДАНИЕ 12 (ревью-вопрос, без кода): Объясните словами (без
// документации), что именно «ставит на паузу» await — и почему при этом
// интерфейс не замирает. Затем сформулируйте правило, по которому вы на
// код-ревью отличаете оправданный последовательный await от случайного,
// который надо заменить на Promise.all.
// Это часть "explain-to-a-friend" теста из Части 1 ROADMAP.md.
// ============================================================
/*
  YOUR ANSWER HERE:
  ...
*/
