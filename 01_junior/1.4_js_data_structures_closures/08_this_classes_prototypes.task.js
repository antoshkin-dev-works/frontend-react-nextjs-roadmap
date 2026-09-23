/*
  Блок 1.4 · Тема 4: this, классы и прототипы — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задания «предскажи
  вывод» — сначала ответ в комментарий, потом запуск.

  Задания с заведомо сломанным кодом обёрнуты в try/catch — чтобы одно
  нерешённое задание не обрывало весь файл. Цель — не убрать try/catch,
  а сделать так, чтобы catch перестал срабатывать.

  КАК ЗАПУСТИТЬ: node 08_this_classes_prototypes.task.js
  Не подглядывайте в 07_this_classes_prototypes.demo.js, пока не
  попробуете сами.
*/

'use strict';

// ============================================================
// ЗАДАНИЕ 1: Предскажите ДО запуска все четыре значения и для каждого
// назовите правило this, которое сработало.
// ============================================================
function getLabel() {
  return this === undefined ? 'нет this' : this.label;
}
const box = { label: 'box', getLabel };
const other = { label: 'other' };
const detached = box.getLabel;

console.log(
  'Задание 1:',
  box.getLabel(),
  detached(),
  getLabel.call(other),
  box.getLabel.call(other),
);
/*
  YOUR ANSWER HERE (четыре значения + правило для каждого):
  
  1. box.getLabel()          → 'box'
     Неявная привязка (implicit binding): this — объект слева от точки.

  2. detached()              → 'нет this' (в strict mode / ES-модуле)
                               undefined  (в нестрогом режиме)
     Привязка по умолчанию (default binding): вызов без объекта слева.
     В strict mode this = undefined, срабатывает первая ветка тернарника.
     В sloppy mode this = globalThis, а у него нет label → undefined.

  3. getLabel.call(other)    → 'other'
     Явная привязка (explicit binding): call задаёт this напрямую.

  4. box.getLabel.call(other) → 'other'
     Явная привязка сильнее неявной: box.getLabel лишь достаёт функцию,
     а this определяет call.

  Мнемоника: this решается в момент ВЫЗОВА, а не создания.
  Смотри, «кто держит функцию в руке, когда её вызывают»:
  call/apply/bind > объект с точкой > никто (undefined / globalThis).
*/

// ============================================================
// ЗАДАНИЕ 2: Вызовите formatPrice двумя способами, не меняя саму функцию:
//   а) для book — через call, аргументы '₽' и 2;
//   б) для pen — через apply, те же аргументы.
// ============================================================
function formatPrice(currency, digits) {
  return `${this.title}: ${this.price.toFixed(digits)} ${currency}`;
}
const book = { title: 'Книга', price: 499.5 };
const pen = { title: 'Ручка', price: 35 };

const viaCall = formatPrice.call(book, '₽', 2); // YOUR CODE HERE (а)
const viaApply = formatPrice.apply(pen, ['₽', 2]); // YOUR CODE HERE (б)
console.log('Задание 2:', viaCall, '|', viaApply);
// Книга: 499.50 ₽ | Ручка: 35.00 ₽

// ============================================================
// ЗАДАНИЕ 3: Создайте helloAnya — функцию greet, у которой this навсегда
// привязан к anya, а первый аргумент зафиксирован как 'Привет'.
// Затем ПРЕДСКАЖИТЕ три значения в console.log ДО запуска.
// ============================================================
function greet(greeting) {
  return `${greeting}, ${this.name}`;
}
const anya = { name: 'Аня' };
const boris = { name: 'Борис' };

const helloAnya = greet.bind(anya, 'Привет'); // YOUR CODE HERE
console.log(
  'Задание 3:',
  helloAnya?.(),
  '|',
  helloAnya?.call(boris),
  '|',
  helloAnya?.bind(boris)(),
);
/*
  YOUR ANSWER HERE (три значения + почему boris ни разу не появился):
  ...

  1. helloAnya()             → 'Привет, Аня'
  2. helloAnya.call(boris)   → 'Привет, Аня'
  3. helloAnya.bind(boris)() → 'Привет, Аня'

  Почему boris не появился: bind создаёт новую функцию с «вшитым» this,
  и это жёсткая привязка (hard binding). Её нельзя перебить ни через call/apply,
  ни повторным bind: они меняют this обёртки, а внутри она всё равно
  вызывает greet с anya.
  Повторный bind может только ДОБАВИТЬ аргументы (частичное применение),
  но не сменить this.

  Мнемоника: bind — это суперклей. Первый слой держит навсегда,
  второй клей просто ложится сверху и ничего не отклеивает.
  (Перебить bind может только new, но это уже вызов как конструктора.)
*/

// ============================================================
// ЗАДАНИЕ 4: Оба метода падают: внутри map обычная function, и this в ней
// потерян. Почините ДВУМЯ способами, по одному на метод:
//   а) describeArrow — через стрелочную функцию;
//   б) describeLegacy — как в коде до ES6, без стрелок: сохранить this
//      в переменную перед map.
// ============================================================
const playlist = {
  name: 'Утро',
  tracks: ['Трек 1', 'Трек 2'],

  describeArrow() {
    // YOUR CODE HERE
    return this.tracks.map((track) => `${this.name} — ${track}`);
  },

  describeLegacy() {
    // YOUR CODE HERE
    const self = this;

    return this.tracks.map(function (track) {
      return `${self.name} — ${track}`;
    });
  },
};

try {
  console.log('Задание 4а:', playlist.describeArrow());
} catch (err) {
  console.log('Задание 4а: пока сломано ->', err.constructor.name);
}
try {
  console.log('Задание 4б:', playlist.describeLegacy());
} catch (err) {
  console.log('Задание 4б: пока сломано ->', err.constructor.name);
}
// ожидается у обоих: [ 'Утро — Трек 1', 'Утро — Трек 2' ]

// ============================================================
// ЗАДАНИЕ 5: Функция-конструктор в стиле легаси-кода (без class).
//   — Product(title, price) сохраняет оба значения в создаваемый объект;
//   — метод label() кладётся в Product.prototype и возвращает
//     'Книга — 499 ₽'.
// Готово, когда метод один на все экземпляры (последнее значение — true).
// ============================================================
function Product(title, price) {
  // YOUR CODE HERE
  this.title = title;
  this.price = price;
}

Product.prototype.label = function () {
  return `${this.title} — ${this.price} ₽`;
};
// YOUR CODE HERE (метод label в прототипе)

const p1 = new Product('Книга', 499);
const p2 = new Product('Ручка', 35);
console.log(
  'Задание 5:',
  p1.label?.(),
  '|',
  p2.label?.(),
  '|',
  p1.label !== undefined && p1.label === p2.label,
);
// Книга — 499 ₽ | Ручка — 35 ₽ | true

// ============================================================
// ЗАДАНИЕ 6: Предскажите ДО запуска обе строки вывода.
// ============================================================
const base = {
  role: 'guest',
  describe() {
    return `${this.name} (${this.role})`;
  },
};
const admin = Object.create(base);
admin.name = 'Оля';
admin.role = 'admin';

const visitor = Object.create(base);
visitor.name = 'Петя';

console.log(
  'Задание 6:',
  admin.describe(),
  '|',
  visitor.describe(),
  '|',
  Object.hasOwn(visitor, 'role'),
  '|',
  'role' in visitor,
);
delete admin.role;
console.log('Задание 6 (после delete):', admin.describe());
/*
  YOUR ANSWER HERE (обе строки + откуда describe берёт role у visitor
  и у admin после delete):
  

  Строка 1:
  Задание 6: Оля (admin) | Петя (guest) | false | true

  Строка 2:
  Задание 6 (после delete): Оля (guest)

  Почему так:
  - describe нет ни у admin, ни у visitor: он находится по цепочке
    прототипов в base. Но this = объект слева от точки (admin / visitor),
    поэтому name и role ищутся начиная с него.
  - admin: собственное role = 'admin' ЗАТЕНЯЕТ (shadowing) base.role.
  - visitor: своего role нет → поиск идёт в прототип → 'guest'.
    Поэтому hasOwn → false (не своё), а in → true (in смотрит всю цепочку).
  - delete admin.role удаляет только СОБСТВЕННОЕ свойство admin,
    прототип не трогает. Тень исчезла → снова виден base.role = 'guest'.

  Мнемоника: прототип как родительский шкаф. Если у тебя своей куртки
  нет, берёшь из шкафа родителей. Выбросил свою (delete), и снова
  носишь родительскую. hasOwn спрашивает «твоя куртка?», а in спрашивает «куртка вообще есть?».
*/

// ============================================================
// ЗАДАНИЕ 7: Перепишите Product из задания 5 на class — поведение то же.
// Последние два значения в выводе объясните в комментарии.
// ============================================================
class ProductClass {
  // YOUR CODE HERE
  constructor(title, price) {
    this.title = title;
    this.price = price;
  }

  label() {
    return `${this.title} — ${this.price} ₽`;
  }
}

const p3 = new ProductClass('Кружка', 250);
console.log(
  'Задание 7:',
  p3.label?.(),
  '|',
  typeof ProductClass,
  '|',
  Object.hasOwn(ProductClass.prototype, 'label'),
);
// Кружка — 250 ₽ | function | true
/*
  YOUR ANSWER HERE (почему typeof класса — 'function' и почему label
  лежит в ProductClass.prototype, а не в самом p3):
  
   typeof → 'function': class — это синтаксический сахар над функцией-
  конструктором. Под капотом ProductClass — та же function Product из
  задания 5, только со строгими правилами (без new вызвать нельзя, тело
  всегда в strict mode, методы неперечисляемые).

  label в prototype: методы, объявленные в теле класса, автоматически
  записываются в ProductClass.prototype, как раньше вручную делали
  Product.prototype.label = function () {...}. В сам объект p3 попадает
  только то, что присвоено через this в constructor (title, price).
  p3 находит label по цепочке: p3 → ProductClass.prototype.
  Плюс: один метод на все экземпляры, а не копия в каждом.

  Мнемоника: constructor пишет в «личный рюкзак» экземпляра, а методы
  класса вешаются на «общую доску» прототипа, которую видят все.
*/

// ============================================================
// ЗАДАНИЕ 8: Кошелёк с настоящей приватностью. Нужно:
//   — приватное поле #amount (стартовое значение из конструктора,
//     по умолчанию 0);
//   — метод add(sum): прибавляет только положительные суммы;
//   — геттер amount: отдаёт текущее значение (читается без скобок);
//   — статический метод withBonus(bonus): возвращает новый Wallet
//     со стартовым значением bonus.
// Готово, когда Object.keys(w) — пустой массив: снаружи полей не видно.
// ============================================================
class Wallet {
  // YOUR CODE HERE
  #amount = 0;

  constructor(amount = 0) {
    this.#amount = amount;
  }

  add(sum) {
    if (sum < 0) return;
    return (this.#amount += sum);
  }

  get amount() {
    return this.#amount;
  }

  static withBonus(bonus) {
    return new Wallet(bonus);
  }
}

const w = new Wallet(100);
w.add?.(50);
w.add?.(-10);
const bonusWallet = Wallet.withBonus?.(500);
console.log(
  'Задание 8:',
  w.amount,
  '|',
  Object.keys(w),
  '|',
  bonusWallet?.amount,
);
// 150 | [] | 500

// ============================================================
// ЗАДАНИЕ 9: Допишите UrgentNotification, наследника Notification:
//   — конструктор (text, deadline): вызывает родительский конструктор
//     и сохраняет deadline;
//   — render(): берёт результат родительского render() через super и
//     дописывает ` (до ${deadline})`.
// ============================================================
class Notification {
  constructor(text) {
    this.text = text;
  }

  render() {
    return `Уведомление: ${this.text}`;
  }
}

class UrgentNotification extends Notification {
  // YOUR CODE HERE
  constructor(text, deadline) {
    super(text);
    this.deadline = deadline;
  }

  render() {
    return `${super.render()} (до ${this.deadline})`;
  }
}

const urgent = new UrgentNotification('Сдать отчёт', '18:00');
console.log(
  'Задание 9:',
  urgent.render(),
  '|',
  urgent instanceof Notification,
  '|',
  urgent.deadline,
);
// Уведомление: Сдать отчёт (до 18:00) | true | 18:00

// ============================================================
// ЗАДАНИЕ 10: Свой класс ошибки.
//   — NotFoundError(resource): message `${resource} не найден`,
//     name 'NotFoundError', свойство resource;
//   — findUser бросает NotFoundError('user'), если пользователь не найден.
// Готово, когда catch ниже распознаёт ошибку через instanceof.
// ============================================================
class NotFoundError extends Error {
  // YOUR CODE HERE
  constructor(resource) {
    super(`${resource} не найден`);
    this.name = 'NotFoundError';
    this.resource = resource;
  }
}

function findUser(users, id) {
  const user = users.find((u) => u.id === id);
  // YOUR CODE HERE
  if (!user) {
    throw new NotFoundError('user');
  }
  return user;
}

try {
  const result = findUser([{ id: 1 }], 42);
  console.log('Задание 10: ошибка не брошена, вернулось', result);
} catch (err) {
  console.log(
    'Задание 10:',
    err instanceof NotFoundError,
    '|',
    err.name,
    '|',
    err.message,
    '|',
    err.resource,
  );
}
// true | NotFoundError | user не найден | user

// ============================================================
// ЗАДАНИЕ 11: Метод класса передаётся колбэком и теряет this. Почините
// ЛЕГАСИ-способом, как в старых классовых React-компонентах: привязкой
// в конструкторе. Сам метод toggle не трогать и в стрелку не превращать.
// Затем ответьте на вопрос в комментарии.
// ============================================================
function runLater(callback) {
  return callback();
}

class Toggle {
  on = false;

  constructor() {
    // YOUR CODE HERE
    this.toggle = this.toggle.bind(this);
  }

  toggle() {
    this.on = !this.on;
    return this.on;
  }
}

const t = new Toggle();
try {
  console.log(
    'Задание 11:',
    runLater(t.toggle),
    runLater(t.toggle),
    '|',
    Object.hasOwn(t, 'toggle'),
  );
  // true false | true
} catch (err) {
  console.log('Задание 11: пока сломано ->', err.constructor.name);
}
/*
  YOUR ANSWER HERE (после починки у t есть ДВА toggle — где лежит каждый
  и какой из них находит t.toggle):
  1. toggle на Toggle.prototype — оригинальный метод класса
  2. toggle на экземпляре t — привязанная обёртка (this.toggle = this.toggle.bind(this)),
     которая вызывает оригинал с зафиксированным this

  t.toggle находит свойство на самом экземпляре: поиск идёт сначала по объекту,
  потом вверх по цепочке прототипов и останавливается на первом найденном
  (затенение), поэтому возвращается привязанный метод с правильным контекстом.
*/

// ============================================================
// ЗАДАНИЕ 12 (сложнее): Напишите myNew(Constructor, ...args) — свою
// версию оператора new, без самого new. Повторите его четыре шага:
//   1) создать объект, чей прототип — Constructor.prototype;
//   2) вызвать Constructor с this = этот объект и аргументами args;
//   3) если Constructor сам вернул объект — вернуть его;
//   4) иначе вернуть созданный объект.
// Подсказка: понадобятся Object.create и один из call/apply.
// ============================================================

function myNew(Constructor, ...args) {
  // YOUR CODE HERE
  const obj = Object.create(Constructor.prototype);
  const result = Constructor.apply(obj, args);

  return typeof result === 'object' && result !== null ? result : obj;
}

function Point(x, y) {
  this.x = x;
  this.y = y;
}
Point.prototype.sum = function () {
  return this.x + this.y;
};

function Replacer() {
  this.ignored = true;
  return { replaced: true };
}

const pt = myNew(Point, 2, 3);
console.log(
  'Задание 12:',
  pt?.sum?.(),
  '|',
  pt instanceof Point,
  '|',
  myNew(Replacer)?.replaced,
);
// 5 | true | true

// ============================================================
// ЗАДАНИЕ 13 (ревью-вопрос, без кода): Ответьте своими словами, без
// документации:
//   1) В каком порядке JS выбирает this для обычной функции? Где в этой
//      схеме стрелочная функция?
//   2) Что значит «class — это синтаксический сахар»? Сахар над чем
//      именно? Чем class всё же отличается от функции-конструктора?
//   3) Метод в прототипе против стрелки в поле класса: что выигрываем и
//      что теряем в каждом варианте?
//   4) React сегодня пишется функциями. Назовите две ситуации, где
//      фронтендеру всё равно нужны классы, и объясните почему.
// Это часть "explain-to-a-friend" теста из Части 1 ROADMAP.md.
// ============================================================
/*
  YOUR ANSWER HERE:
  
  1) ПРИОРИТЕТ this — от сильного к слабому:
     1. new Func() → this = новый объект (перебивает всё, даже bind)
     2. func.bind(ctx), func.call(ctx), func.apply(ctx) → this = ctx (явная привязка)
     3. obj.method() → this = obj (вызов через объект)
     4. func() → this = window (браузер) или undefined (strict mode) (глобальный контекст)
     
     Стрелочная функция не участвует в этой иерархии — берёт this из лексического окружения.

  2) КЛАСС — синтаксический сахар над функцией-конструктором и методами на .prototype:
     class Point { 
       constructor(x) { this.x = x } 
       sum() { return this.x }
     }
     ≈ function Point(x) { this.x = x }
       Point.prototype.sum = function() { return this.x }
     
     Отличия класса:
     - Методы автоматически идут в .prototype (не нужно Point.prototype.method = ...)
     - Наследование через extends читаемнее, чем Object.setPrototypeOf
     - Класс требует new — защита от забытого new:
       class A {}
       function B() {}
       B();  // Работает, this = window — БАГ!
       A();  // TypeError: Class constructor A cannot be invoked without 'new'
     - super работает из коробки

  3) МЕТОД В ПРОТОТИПЕ vs СТРЕЛКА В ПОЛЕ:
     Прототип:
       + Экономия памяти (один метод на все экземпляры)
       - Нужно помнить о this и .bind() если передаёшь колбэком
     
     Стрелка в поле:
       + this автоматический, её можно передать колбэком без bind
       - Каждый экземпляр хранит свою копию метода (расход памяти)

  4) ДВЕ СИТУАЦИИ ДЛЯ КЛАССОВ В REACT:
     а) Error Boundary — компонент класса перехватывает ошибки потомков через componentDidCatch.
        Функция не может это делать.
     
     б) Наследование встроенных типов (как в задании 10):
        class NotFoundError extends Error { ... }
        Без класса и extends нельзя правильно расширить Error, Array или HTMLElement.
        Дело в том, что встроенные типы создают объект со служебными внутренностями
        (например, stack у Error). Отдать им управление созданием объекта можно только
        через super() в классе. По той же причине Web Components пишутся классом 
        (class extends HTMLElement).
*/
