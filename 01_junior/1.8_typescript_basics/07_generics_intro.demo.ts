/*
  Блок 1.8 · Тема 4: введение в generics — теория

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/07_generics_intro.demo.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

// ------------------------------------------------------------
// 1. Зачем: any теряет тип, unknown требует проверок, T — сохраняет
// ------------------------------------------------------------
// Проблема: нужна функция «первый элемент массива» для массива чего угодно.
//   (items: any[]): any         — результат any, tsc больше ничего не проверит;
//   (items: unknown[]): unknown — тип есть, но перед каждым использованием
//                                 нужна проверка, что там внутри.
// Решение: параметр типа T — «какой массив дали, такой элемент и вернули».
// T как обычный параметр функции, только для типа: tsc подставляет его
// сам, глядя на аргумент.
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const firstPrice = first([100, 250]); //         T = number → number | undefined
const firstName = first(['Аня', 'Борис']); //    T = string → string | undefined
show('1. first:', [firstPrice, firstName, first([])]); // [100,"Аня",null]
// first([]) → undefined; JSON.stringify внутри массива печатает его как null.

typeChecks(() => {
  // @ts-expect-error — firstName: string | undefined, toFixed у строки нет
  firstName?.toFixed(2);
});
// Запомнить: <T> — «тип узнаем при вызове»; tsc выводит его из аргумента.

// ------------------------------------------------------------
// 2. Правило: generic нужен, когда T связывает минимум ДВА места
// ------------------------------------------------------------
// В first T связывает вход (T[]) и выход (T). Если T встречается один
// раз — он ничего не связывает, и хватит unknown:
//   function log<T>(value: T): void  →  function log(value: unknown): void
function log(value: unknown): void {
  console.log('2. log:', JSON.stringify(value));
}
log({ ok: true }); // {"ok":true}

// Несколько параметров типа — когда связей несколько.
function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}
const entry = pair('Чайник', 1500); // [string, number]
show('2. pair:', entry); // ["Чайник",1500]
// Запомнить: T встречается один раз — generic не нужен, пишите unknown.

// ------------------------------------------------------------
// 3. Generic-типы: тип с «дыркой» под другой тип
// ------------------------------------------------------------
// Вы их уже видели: Array<T> (то же, что T[]) и Promise<T>.
// Проблема: подпись + значение нужна и для чисел, и для строк, и для
// массивов. Заводить LabeledNumber, LabeledString… — копипаста.
// Решение: свой тип с параметром T.
type Labeled<T> = { label: string; value: T };

const price: Labeled<number> = { label: 'Цена', value: 1500 };
const tags: Labeled<string[]> = { label: 'Теги', value: ['новинка'] };
show('3. Labeled:', [price, tags]);
// [{"label":"Цена","value":1500},{"label":"Теги","value":["новинка"]}]

typeChecks(() => {
  // @ts-expect-error — Labeled<number>: value должно быть числом
  const wrong: Labeled<number> = { label: 'Цена', value: '1500' };
  void wrong;
});

// Generic-функция может возвращать generic-тип — T связывает аргумент
// и результат (правило из п. 2).
function labeled<T>(label: string, value: T): Labeled<T> {
  return { label, value };
}
const weight = labeled('Вес', 2.5); // Labeled<number>
show('3. labeled():', weight); // {"label":"Вес","value":2.5}
// Запомнить: type Имя<T> = { … T … } — один тип на все случаи,
// конкретный T подставляется при использовании: Labeled<number>.

// --- 3б. T внутри массива: T[] — «массив из T» ---
// Проблема: нужен тип «список + сколько в нём элементов» для списка
// чего угодно. В Labeled<string[]> массив подставляли снаружи, целиком.
// А здесь массив — всегда, меняется только тип его элементов.
// Решение: написать [] в самом типе, а T оставить под тип элемента.
type Basket<T> = {
  items: T[]; //    T[] — «массив из T»: Basket<string> → items: string[]
  count: number; // от T не зависит — число при любом T
};

// Сравните, где стоит []:
//   Labeled<string[]> → value: string[]   (T = string[] — массив целиком)
//   Basket<string>    → items: string[]   (T = string — [] уже в типе)

// Функция «массив → Basket»: T[] в параметре, Basket<T> в результате.
function toBasket<T>(items: T[]): Basket<T> {
  return { items, count: items.length };
}

// Как tsc находит T: прикладывает аргумент к шаблону T[].
//   аргумент:  string[]
//   шаблон:    T[]
//   [] совпали → остаётся T = string → результат Basket<string>.
// То же было в first из п. 1: там тоже параметр items: T[].
const drinks = toBasket(['чай', 'кофе']); // T = string → Basket<string>
show('3б. toBasket:', drinks); // {"items":["чай","кофе"],"count":2}

// С объектами так же: T = тип одного элемента.
const kitchen = toBasket([{ title: 'Чайник' }]); // T = { title: string }
const kitchenTitles: string[] = kitchen.items.map((item) => item.title);
show('3б. titles:', kitchenTitles); // ["Чайник"]

typeChecks(() => {
  // @ts-expect-error — drinks.items: string[], число туда не положить
  drinks.items.push(1);
});
// Запомнить: передали массив X[] в параметр T[] → T = X (тип элемента).

// ------------------------------------------------------------
// 4. Generic + замыкание: «коробка» с get и set
// ------------------------------------------------------------
// Проблема: нужна коробка с текущим значением — прочитать (get) и
// заменить (set). Для чисел, строк, массивов. С any коробка примет
// что угодно, и tsc не заметит, что в счётчик положили строку.
// Решение: T связывает начальное значение, get и set.
function createStore<T>(initial: T) {
  let value = initial; // замыкание (Блок 1.4): значение живёт между вызовами
  return {
    get: (): T => value,
    set: (next: T): void => {
      value = next;
    },
  };
}

// T виден во всём теле функции — как обычный параметр. Его можно писать
// в любой аннотации внутри: let value: T = initial — то же самое, что
// выше, только тип указан явно. Пригодится, когда из значения тип не
// вывести: const list: T[] = [] (почему [] сам не выводится — п. 5).

const counter = createStore(0); // T = number — tsc вывел из 0
counter.set(5);
show('4. store:', counter.get()); // 5

typeChecks(() => {
  // @ts-expect-error — T = number, строку в счётчик положить нельзя
  counter.set('пять');
});
// Запомнить: T из аргумента «протекает» во все методы результата.
// Так устроен useState в React (Блок 1.9).

// ------------------------------------------------------------
// 5. Явный T: когда tsc не из чего его вывести
// ------------------------------------------------------------
// Проблема: начальное значение — пустой массив. Из [] tsc не поймёт,
// массив ЧЕГО будет, выведет never[] («массив, в котором ничего не
// может быть») — и положить туда строки уже нельзя.
typeChecks(() => {
  const emptyTags = createStore([]); // T = never[]
  // @ts-expect-error — string[] не подходит под never[]
  emptyTags.set(['новинка']);
});

// Решение: указать T самим, в угловых скобках при вызове.
const cartTags = createStore<string[]>([]);
cartTags.set(['новинка', 'скидка']);
show('5. явный T:', cartTags.get()); // ["новинка","скидка"]
// Запомнить: tsc не может вывести T (пустой массив, null) — пишем его
// сами: createStore<string[]>([]). В React так же: useState<string[]>([]).

// ------------------------------------------------------------
// 6. Generics и async: Promise<T>
// ------------------------------------------------------------
// Проблема: async-функция всегда возвращает промис. Написать у неё
// возвращаемый тип string — ошибка, даже если в return строка.
typeChecks(() => {
  // @ts-expect-error — у async-функции результат Promise<...>, не string
  async function wrong(): string {
    return 'Кружка';
  }
  void wrong;
});

// Решение: Promise<то, что в return>. T у промиса — тип значения,
// которое получит await или .then.
const delay = <T>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

async function loadTitle(): Promise<string> {
  const product = await delay(10, { id: 2, title: 'Кружка' }); // product: { id: number; title: string }
  return product.title;
}
loadTitle().then((title) => show('6. Promise<T>:', title)); // "Кружка"

// Колбэк, который возвращает промис: T берётся из того, что он отдаёт.
// Сопоставление как в п. 3б, только шаблон — функция:
//   аргумент:  () => Promise<string>   (loadTitle)
//   шаблон:    () => Promise<T>
//   остальное совпало → T = string → результат Promise<string>.
async function logged<T>(load: () => Promise<T>): Promise<T> {
  const value = await load(); // value: T — то, что отдал промис
  show('6. logged:', 'загружено');
  return value; //               T внутри async → снаружи Promise<T>
}
logged(loadTitle).then((title) => show('6. logged →', title)); // "Кружка"
// Запомнить: async-функция с return значения типа X → Promise<X>;
// колбэк () => Promise<T> — T выводится из того, что отдаёт колбэк.

/*
  Для любопытных (темы Блока 2.1, сейчас не нужны):
  - Ограничения: <T extends { id: number }> — «T любой, но с полем id».
  - keyof и T[K] — тип ключей объекта и тип поля по ключу.
  - Встроенные generic-типы: Record<K, V>, Partial<T>, Pick<T, K> и др.
  - Имена T, K, V — соглашение для коротких generic-функций; в больших
    типах пишут осмысленно: TItem, TKey.
*/
