/*
  Блок 1.8 · Тема 2: interface vs type, union и intersection — теория

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/03_interfaces_vs_types.demo.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

// tsc проверяет тело колбэка, node его не вызывает (см. 01, п. 0).
function typeChecks(checks: () => void): void {
  void checks;
}

// ------------------------------------------------------------
// 1. interface — описание формы объекта
// ------------------------------------------------------------
interface User {
  id: number;
  name: string;
  email?: string;
}

const anna: User = { id: 1, name: 'Аня' };
show('1. interface:', anna); // {"id":1,"name":"Аня"}

// ------------------------------------------------------------
// 2. Расширение: extends у interface, & у type
// ------------------------------------------------------------
interface Admin extends User {
  permissions: string[];
}
const root: Admin = { id: 2, name: 'Борис', permissions: ['all'] };

// То же через type: & (intersection) — «и то, и другое одновременно».
type Timestamped = { createdAt: string };
type Post = { title: string } & Timestamped;
const post: Post = { title: 'Привет', createdAt: '2026-10-01' };

show('2. extends / &:', [root, post]);
// [{"id":2,"name":"Борис","permissions":["all"]},{"title":"Привет","createdAt":"2026-10-01"}]

typeChecks(() => {
  // @ts-expect-error — у Admin обязательное поле permissions
  const noPerms: Admin = { id: 3, name: 'Вика' };
  // @ts-expect-error — Post требует и title, и createdAt
  const noDate: Post = { title: 'Без даты' };
  void noPerms;
  void noDate;
});

// ------------------------------------------------------------
// 3. Union (|) — «одно из»
// ------------------------------------------------------------
// type умеет то, чего не умеет interface: union, литералы, кортежи,
// псевдонимы примитивов.
type Status = 'idle' | 'loading' | 'success' | 'error';

function statusText(status: Status): string {
  switch (status) {
    case 'idle':
      return 'ожидание';
    case 'loading':
      return 'загрузка…';
    case 'success':
      return 'готово';
    case 'error':
      return 'ошибка';
  }
}
show('3. union:', [statusText('idle'), statusText('error')]); // ["ожидание","ошибка"]

typeChecks(() => {
  // @ts-expect-error — опечатка в литерале: tsc её ловит, string бы не поймал
  statusText('sucess');
});

// ------------------------------------------------------------
// 4. Размеченное объединение (discriminated union)
// ------------------------------------------------------------
// У каждого варианта есть общее поле-литерал (kind). Проверка kind
// сужает тип: внутри case tsc знает, какие ещё поля есть.
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2; // здесь есть radius
    case 'rect':
      return shape.width * shape.height; // здесь есть width/height
    default: {
      // Проверка полноты (exhaustiveness). Сюда можно попасть, только
      // если в Shape появился вариант без своего case: тогда shape тут
      // не never, и присваивание не скомпилируется — tsc покажет, где
      // забыли обработать новый вариант.
      const unreachable: never = shape;
      return unreachable;
    }
  }
}
show('4. area:', [
  area({ kind: 'circle', radius: 1 }).toFixed(2),
  area({ kind: 'rect', width: 2, height: 3 }),
]); // ["3.14",6]

// ------------------------------------------------------------
// 5. Сужение через in — когда общего поля-литерала нет
// ------------------------------------------------------------
type Cat = { meow: () => string };
type Dog = { bark: () => string };

function speak(pet: Cat | Dog): string {
  if ('meow' in pet) return pet.meow(); // здесь pet: Cat
  return pet.bark(); // а здесь уже Dog
}
show('5. in:', [speak({ meow: () => 'мяу' }), speak({ bark: () => 'гав' })]); // ["мяу","гав"]

// ------------------------------------------------------------
// 6. Что выбрать
// ------------------------------------------------------------
// Правило этого репозитория:
//   — форма объекта (props, ответ API, сущность) → interface:
//     extends читается проще и даёт ошибки понятнее, чем &;
//   — union, литералы, кортежи, вычисляемые типы → type: interface
//     их описать не может.
// Для объектов оба варианта рабочие — важнее единообразие в проекте.

/*
  Для любопытных:
  - Declaration merging: два interface с одним именем в одной области
    сливаются в один. Так библиотеки расширяют чужие типы (например,
    глобальный Window). У type повторное имя — ошибка.
  - Пересечение несовместимых полей: { id: string } & { id: number }
    даёт id: never — объект такого типа создать нельзя.
*/
