/*
  Блок 1.4 · Тема 4: this, классы и прототипы

  ГЛАВНАЯ ИДЕЯ: в JS нет «классов» в смысле Java. Есть объекты, у каждого
  есть скрытая ссылка на другой объект — прототип. Если свойства нет у
  самого объекта, JS ищет его по цепочке прототипов. Синтаксис class —
  удобная запись поверх этого механизма, а не новый механизм.

  Базу по this ты уже прошёл в Блоке 1.3 (05_functions.demo.js, раздел 4,
  и Задание 10 из 06_functions.task.js: bind, стрелка-обёртка, метод без
  this). Здесь — следующий шаг: полные правила this, call/apply, new,
  прототипы и class.

  ЗАЧЕМ ЭТО ФРОНТЕНДЕРУ В 2026-м, если React пишется функциями:
    — легаси-код и библиотеки: классы и прототипы там повсюду, их надо
      уметь читать;
    — Error Boundary в React до сих пор пишется только классом (Блок 1.12);
    — свои классы ошибок (class ValidationError extends Error) — обычная
      практика и в современном коде.

  КАК ЗАПУСТИТЬ: node 07_this_classes_prototypes.demo.js
*/

'use strict';

// ============================================================
// 1. ЧЕТЫРЕ ПРАВИЛА this
// ============================================================

console.log('--- 1. Правила this ---');

/*
  У обычной функции this определяется в момент ВЫЗОВА, по форме вызова.
  Правила проверяются сверху вниз, срабатывает первое подходящее:
    1) new fn()              → this = только что созданный объект
    2) fn.call(obj) / apply / bind → this = obj (явная привязка)
    3) obj.fn()              → this = obj (объект слева от точки)
    4) fn()                  → this = undefined (strict mode)
  Стрелка в этих правилах не участвует: своего this у неё нет, она берёт
  this из места, где была создана.
*/

function whoAmI() {
  return this === undefined ? 'undefined' : this.label;
}

const objA = { label: 'objA', whoAmI };
const objB = { label: 'objB' };

console.log('obj.fn()     ->', objA.whoAmI());          // objA
console.log('fn()         ->', whoAmI());               // undefined
console.log('fn.call(B)   ->', whoAmI.call(objB));      // objB
console.log('objA.fn.call(B) ->', objA.whoAmI.call(objB)); // objB — явная привязка сильнее точки

// ============================================================
// 2. call, apply, bind
// ============================================================

console.log('\n--- 2. call / apply / bind ---');

function introduce(greeting, punctuation) {
  return `${greeting}, я ${this.label}${punctuation}`;
}

// call — this и аргументы через запятую, вызов СРАЗУ
console.log(introduce.call(objA, 'Привет', '!'));

// apply — то же самое, но аргументы МАССИВОМ, вызов СРАЗУ
console.log(introduce.apply(objB, ['Здравствуйте', '.']));

// bind — НЕ вызывает, а возвращает новую функцию с зашитым this
// (и, при желании, частью аргументов — частичное применение из темы 3)
const helloFromA = introduce.bind(objA, 'Хай');
console.log(helloFromA('?'));

/*
  Мнемоника: Call — Comma (через запятую), Apply — Array (массивом).
  Сегодня apply встречается редко: spread делает то же самое —
  introduce.call(objB, ...args).
*/

// bind фиксирует this НАВСЕГДА — повторный bind или call его не перебьют
const rebound = helloFromA.bind(objB);
console.log('повторный bind ->', rebound('!'));            // всё ещё objA
console.log('call на bound  ->', helloFromA.call(objB, '!')); // всё ещё objA

// ============================================================
// 3. this ВНУТРИ КОЛБЭКА В МЕТОДЕ
// ============================================================

console.log('\n--- 3. Колбэк внутри метода ---');

/*
  Частая ловушка легаси-кода: метод сам вызван правильно (this = объект),
  но внутри него обычная function передана в map/forEach/setTimeout.
  Её вызывает уже не наш объект, а map — по правилу 4 this = undefined.
*/

const team = {
  name: 'Фронтенд',
  members: ['Аня', 'Борис'],

  listBroken() {
    return this.members.map(function (member) {
      return `${this.name}: ${member}`; // this === undefined → TypeError
    });
  },

  listFixed() {
    // Стрелка берёт this из listFixed, а там this === team
    return this.members.map((member) => `${this.name}: ${member}`);
  },

  listLegacy() {
    // Как писали до стрелок (ES5): сохранить this в переменную
    const self = this;
    return this.members.map(function (member) {
      return `${self.name}: ${member}`;
    });
  },
};

try {
  team.listBroken();
} catch (err) {
  console.log('listBroken ->', err.constructor.name);  // TypeError
}
console.log('listFixed  ->', team.listFixed());
console.log('listLegacy ->', team.listLegacy());
// `const self = this` (или `that`, `_this`) в старом коде — это именно оно.

// ============================================================
// 4. ПРОТОТИПЫ И ЦЕПОЧКА ПОИСКА
// ============================================================

console.log('\n--- 4. Прототипная цепочка ---');

const animal = {
  sound: '...',
  speak() {
    return `${this.name} говорит ${this.sound}`;
  },
};

// Object.create(proto) — новый объект, чей прототип = proto
const cat = Object.create(animal);
cat.name = 'Мурка';
cat.sound = 'мяу';

const fish = Object.create(animal);
fish.name = 'Немо';

console.log(cat.speak());   // метода у cat нет → нашёлся в animal
console.log(fish.speak());  // sound у fish нет → взят из animal ('...')

/*
  WHY this.name внутри speak — это Мурка, а не undefined: метод НАЙДЕН в
  animal, но ВЫЗВАН как cat.speak() — правило 3, this = cat. Где лежит
  метод и кто его вызвал — разные вопросы.
*/

console.log('прототип cat === animal:', Object.getPrototypeOf(cat) === animal); // true
console.log('своё ли speak у cat:', Object.hasOwn(cat, 'speak'));   // false
console.log('своё ли name у cat:', Object.hasOwn(cat, 'name'));     // true
console.log("'speak' in cat:", 'speak' in cat);                     // true — in смотрит всю цепочку

// Затенение (shadowing): своё свойство перекрывает прототипное
cat.speak = () => 'своя реализация';
console.log(cat.speak());
delete cat.speak;           // удалили своё — снова видно прототипное
console.log(cat.speak());

// Конец цепочки: animal → Object.prototype → null
console.log('дальше animal:', Object.getPrototypeOf(animal) === Object.prototype); // true
console.log('дальше Object.prototype:', Object.getPrototypeOf(Object.prototype));   // null
// Поэтому у любого объекта есть toString/hasOwnProperty — они лежат в Object.prototype.

// ============================================================
// 5. ФУНКЦИЯ-КОНСТРУКТОР И new (как писали до class)
// ============================================================

console.log('\n--- 5. Конструктор и new ---');

function User(name) {
  this.name = name;           // this — новый пустой объект
}
User.prototype.greet = function () {
  return `Привет, я ${this.name}`;
};

const anna = new User('Аня');
const boris = new User('Борис');
console.log(anna.greet(), '|', boris.greet());

/*
  ЧТО ДЕЛАЕТ new User('Аня'), по шагам:
    1) создаёт пустой объект;
    2) ставит ему прототипом User.prototype;
    3) вызывает User с this = этот объект;
    4) возвращает объект (если функция сама не вернула другой объект).
*/

// Метод ОДИН на всех — он лежит в прототипе, а не копируется в каждый объект
console.log('greet общий:', anna.greet === boris.greet);                 // true
console.log('прототип anna:', Object.getPrototypeOf(anna) === User.prototype); // true
console.log('anna instanceof User:', anna instanceof User);              // true
// instanceof проверяет ровно это: есть ли User.prototype в цепочке anna.

// ============================================================
// 6. class — ТА ЖЕ МЕХАНИКА, УДОБНЕЕ ЗАПИСЬ
// ============================================================

console.log('\n--- 6. class ---');

class Account {
  // Публичное поле — у каждого экземпляра своё
  owner;

  // Приватное поле: снаружи недоступно синтаксически (не «договорённость»,
  // как _balance в старом коде, а настоящее ограничение языка)
  #balance = 0;

  // Статическое поле/метод — принадлежит самому классу, не экземплярам
  static count = 0;

  constructor(owner, initial = 0) {
    this.owner = owner;
    this.#balance = initial;
    Account.count += 1;
  }

  deposit(amount) {
    if (amount > 0) this.#balance += amount;
    return this.#balance;
  }

  // Геттер: читается как свойство, считается как метод
  get balance() {
    return this.#balance;
  }

  // Статический фабричный метод: альтернативный способ создать экземпляр
  static empty(owner) {
    return new Account(owner, 0);
  }
}

const acc = new Account('Аня', 100);
console.log('deposit ->', acc.deposit(50));        // 150
console.log('balance ->', acc.balance);            // 150 — без скобок, это геттер
console.log('ключи   ->', Object.keys(acc));       // ['owner'] — #balance не видно
const emptyAcc = Account.empty('Борис');
console.log('empty   ->', emptyAcc.balance, '| создано:', Account.count); // 0 | 2

// Доказательство «это сахар»:
console.log('typeof Account:', typeof Account);                           // 'function'
console.log('deposit в прототипе:', Object.hasOwn(Account.prototype, 'deposit')); // true
console.log('owner у экземпляра:', Object.hasOwn(acc, 'owner'));           // true

/*
  Отличия class от функции-конструктора (кроме синтаксиса):
    — без new вызвать нельзя: Account('x') → TypeError;
    — тело класса всегда в strict mode;
    — объявление класса не всплывает как function (TDZ, как у let).
*/
try {
  Account('без new');
} catch (err) {
  console.log('Account() без new ->', err.constructor.name); // TypeError
}

// ============================================================
// 7. НАСЛЕДОВАНИЕ: extends И super
// ============================================================

console.log('\n--- 7. extends / super ---');

class Shape {
  constructor(name) {
    this.name = name;
  }

  describe() {
    return `${this.name}, площадь ${this.area().toFixed(2)}`;
  }

  area() {
    return 0;
  }
}

class Circle extends Shape {
  constructor(radius) {
    // super(...) обязан быть вызван ДО первого обращения к this —
    // объект создаёт родительский конструктор
    super('круг');
    this.radius = radius;
  }

  // Переопределение: describe из Shape вызовет ЭТУ версию area —
  // поиск идёт от объекта, а объект — Circle
  area() {
    return Math.PI * this.radius ** 2;
  }

  describe() {
    // super.method() — вызвать родительскую версию и дополнить
    return `${super.describe()} (r = ${this.radius})`;
  }
}

const circle = new Circle(2);
console.log(circle.describe());
console.log('circle instanceof Circle:', circle instanceof Circle); // true
console.log('circle instanceof Shape:', circle instanceof Shape);   // true
console.log('цепочка:',
  Object.getPrototypeOf(Circle.prototype) === Shape.prototype);      // true
// circle → Circle.prototype → Shape.prototype → Object.prototype → null

// ============================================================
// 8. СВОИ КЛАССЫ ОШИБОК
// ============================================================

console.log('\n--- 8. extends Error ---');

class ValidationError extends Error {
  constructor(field, message) {
    super(message);                // message и stack настраивает Error
    this.name = 'ValidationError'; // иначе в логах будет просто 'Error'
    this.field = field;
  }
}

function validateAge(age) {
  if (!Number.isInteger(age) || age < 0) {
    throw new ValidationError('age', `некорректный возраст: ${age}`);
  }
  return age;
}

try {
  validateAge(-5);
} catch (err) {
  // instanceof позволяет обработать «свои» ошибки и пробросить чужие
  if (err instanceof ValidationError) {
    console.log(`${err.name} [${err.field}]: ${err.message}`);
  } else {
    throw err;
  }
}

/*
  WHY это важно дальше: в Блоке 1.12 обработка ошибок запросов строится
  ровно так — HttpError extends Error со статусом, и разная реакция UI
  на разные классы ошибок.
*/

// ============================================================
// 9. МЕТОД В ПРОТОТИПЕ vs СТРЕЛКА В ПОЛЕ КЛАССА
// ============================================================

console.log('\n--- 9. Обработчики в классах ---');

function runLater(callback) {
  return callback(); // вызывает «голой» функцией — правило 4
}

class Clicker {
  clicks = 0;

  // Обычный метод: лежит в прототипе, this теряется при передаче колбэком
  handleProto() {
    this.clicks += 1;
    return this.clicks;
  }

  // Стрелка в поле: создаётся для КАЖДОГО экземпляра в конструкторе,
  // this зашит навсегда — это и есть «стрелочный метод в классе»,
  // упомянутый в Блоке 1.3
  handleArrow = () => {
    this.clicks += 1;
    return this.clicks;
  };
}

const c1 = new Clicker();
const c2 = new Clicker();

try {
  runLater(c1.handleProto);
} catch (err) {
  console.log('handleProto колбэком ->', err.constructor.name); // TypeError
}
console.log('handleArrow колбэком ->', runLater(c1.handleArrow)); // 1

// Цена стрелки: у каждого экземпляра своя копия функции
console.log('handleProto общий:', c1.handleProto === c2.handleProto); // true
console.log('handleArrow общий:', c1.handleArrow === c2.handleArrow); // false

/*
  Легаси-React (классовые компоненты) делал третий вариант — bind в
  конструкторе. Встретишь в старом коде:

    constructor(props) {
      super(props);
      this.handleClick = this.handleClick.bind(this);
    }

  Это тот же bind из раздела 2: создаёт привязанную копию и кладёт её
  собственным свойством экземпляра, затеняя метод из прототипа (раздел 4).
*/

/*
  МИНИ-ШПАРГАЛКА

  ПРАВИЛА this (сверху вниз, первое подходящее):
    new fn()                 → новый объект
    call / apply / bind      → переданный объект
    obj.fn()                 → obj
    fn()                     → undefined (strict)
    стрелка                  → this места создания, правила выше не действуют
    bind — навсегда: повторный bind/call его не меняют

  call vs apply vs bind:
    fn.call(ctx, a, b)       — вызвать сейчас, аргументы через запятую
    fn.apply(ctx, [a, b])    — вызвать сейчас, аргументы массивом
    fn.bind(ctx, a)          — вернуть новую функцию, вызвать позже

  ПРОТОТИПЫ:
    свойства ищутся по цепочке: объект → прототип → ... → Object.prototype → null
    Object.create(proto)     — объект с заданным прототипом
    Object.getPrototypeOf(o) — чей прототип
    Object.hasOwn(o, key)    — своё ли свойство;  key in o — вся цепочка
    своё свойство затеняет прототипное
    где лежит метод ≠ кто его вызвал (this определяет вызов)

  new fn():
    пустой объект → прототип = fn.prototype → fn с this = объект → вернуть объект

  class:
    сахар над конструктором + prototype; typeof Class === 'function'
    методы — в Class.prototype, поля — у экземпляра
    #private — настоящая приватность; static — у самого класса
    get/set — свойство, которое считается
    без new не вызывается; тело в strict mode
    extends + super(...) до this; super.method() — родительская версия
    instanceof — есть ли Class.prototype в цепочке

  ОБРАБОТЧИКИ В КЛАССАХ:
    метод        — один на всех, теряет this колбэком
    поле-стрелка — this зашит, но копия на каждый экземпляр
    bind в конструкторе — легаси-вариант того же

  ОЖИДАЕМЫЙ ВЫВОД: запусти `node 07_this_classes_prototypes.demo.js`.
  Ключевые места для сверки:
    — раздел 1: objA / undefined / objB / objB;
    — раздел 2: обе строки после bind печатают objA, а не objB;
    — раздел 3: listBroken падает с TypeError, два других дают массивы;
    — раздел 4: у fish звук '...' (взят из прототипа), после delete
      снова работает прототипный speak;
    — раздел 6: Object.keys → ['owner'], typeof Account → 'function';
    — раздел 9: handleProto колбэком → TypeError, handleArrow → 1;
      общий метод true, общая стрелка false.
  Если понятно, почему в разделе 4 this.name — это Мурка, хотя speak лежит
  в animal, тема усвоена.
*/
