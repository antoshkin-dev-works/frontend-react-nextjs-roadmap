/*
  Блок 1.8 · Тема 2: interface vs type, union и intersection — практика

  Как решать: пишите код на местах // YOUR CODE HERE. Задание решено,
  когда node печатает ровно ожидаемое И tsc по папке не показывает
  ошибок в этом задании (включая «Unused '@ts-expect-error'»).

  КАК ЗАПУСТИТЬ:  node 01_junior/1.8_typescript_basics/04_interfaces_vs_types.task.ts
  КАК ПРОВЕРИТЬ:  npx tsc -p 01_junior/1.8_typescript_basics
  Всё решается материалом 03_interfaces_vs_types.demo.ts.
  Ярусы: задания 1–7 — база; 8 — (сложнее), необязательное;
  9 — (ревью-вопрос).
*/

const show = (label: string, value: unknown): void =>
  console.log(label, JSON.stringify(value));

function typeChecks(checks: () => void): void {
  void checks;
}

// ============================================================
// ЗАДАНИЕ 1 (точные имена): Опишите interface Customer:
//   id — число, fullName — строка, phone — строка, необязательное.
// ============================================================
interface Customer {
  id: number;
  fullName: string;
  phone?: string;
}

const ivan: Customer = { id: 1, fullName: 'Иван Петров' };
show('Задание 1:', ivan);
// ожидается: {"id":1,"fullName":"Иван Петров"}
typeChecks(() => {
  // @ts-expect-error — name вместо fullName
  const typo: Customer = { id: 2, name: 'Олег' };
  void typo;
});

// ============================================================
// ЗАДАНИЕ 2: Опишите interface VipCustomer — это Customer плюс
// обязательное поле discount (число). Используйте extends, поля
// Customer не повторяйте.
// ============================================================
interface VipCustomer extends Customer {
  discount: number;
}

const vip: VipCustomer = { id: 3, fullName: 'Мария Котова', discount: 15 };
show('Задание 2:', vip);
// ожидается: {"id":3,"fullName":"Мария Котова","discount":15}
typeChecks(() => {
  // @ts-expect-error — у VIP скидка обязательна
  const noDiscount: VipCustomer = { id: 4, fullName: 'Пётр' };
  void noDiscount;
});

// ============================================================
// ЗАДАНИЕ 3: Соберите тип Order через & из двух готовых типов —
// OrderItems и Delivery. Новых полей не добавлять.
// ============================================================
type OrderItems = { items: string[] };
type Delivery = { address: string };
type Order = OrderItems & Delivery;

const order: Order = { items: ['чайник'], address: 'ул. Ленина, 1' };
show('Задание 3:', order);
// ожидается: {"items":["чайник"],"address":"ул. Ленина, 1"}
typeChecks(() => {
  // @ts-expect-error — без адреса это не Order
  const noAddress: Order = { items: ['кружка'] };
  void noAddress;
});

// ============================================================
// ЗАДАНИЕ 4 (union литералов): Опишите тип OrderStatus — один из
// 'new', 'paid', 'shipped'. Допишите statusLabel: тексты — ровно
// 'новый', 'оплачен', 'отправлен'.
// ============================================================
type OrderStatus = 'new' | 'paid' | 'shipped';

function statusLabel(status: OrderStatus): string {
  switch (status) {
    case 'new':
      return 'новый';
    case 'paid':
      return 'оплачен';
    case 'shipped':
      return 'отправлен';
  }
}
show('Задание 4:', [
  statusLabel('new'),
  statusLabel('paid'),
  statusLabel('shipped'),
]);
// ожидается: ["новый","оплачен","отправлен"]
typeChecks(() => {
  // @ts-expect-error — такого статуса нет
  statusLabel('delivered');
});

// ============================================================
// ЗАДАНИЕ 5 (размеченное объединение): Опишите Payment — либо
//   { method: 'card'; last4: string },
//   либо { method: 'cash'; change: number } (сдача с суммы).
// Допишите paymentText через switch по method:
//   card → 'карта *1234', cash → 'наличные, сдача 50'.
// ============================================================
type Payment =
  { method: 'card'; last4: string } | { method: 'cash'; change: number };

function paymentText(payment: Payment): string {
  switch (payment.method) {
    case 'card':
      return `карта *${payment.last4}`;
    case 'cash':
      return `наличные, сдача ${payment.change}`;
    default: {
      const unreachable: never = payment;
      return unreachable;
    }
  }
}
show('Задание 5:', [
  paymentText({ method: 'card', last4: '1234' }),
  paymentText({ method: 'cash', change: 50 }),
]);
// ожидается: ["карта *1234","наличные, сдача 50"]
typeChecks(() => {
  // @ts-expect-error — у наличных нет last4
  paymentText({ method: 'cash', last4: '1234' });
});

// ============================================================
// ЗАДАНИЕ 6 (на чём сломается): deliveryPrice проходит проверку ниже,
// но тип Courier уже знает три варианта, а функция — два.
//   1) Добавьте в default проверку полноты (never), как в demo, п. 4 —
//      tsc должен указать на пропущенный вариант.
//   2) Обработайте его: самовывоз (pickup) бесплатный — 0.
//   3) Допишите проверку с pickup и // ожидается.
// ============================================================
type Courier =
  | { type: 'courier'; distanceKm: number }
  | { type: 'post'; weightKg: number }
  | { type: 'pickup' };

function deliveryPrice(courier: Courier): number {
  switch (courier.type) {
    case 'courier':
      return 100 + courier.distanceKm * 20;
    case 'post':
      return 300 + courier.weightKg * 50;
    case 'pickup':
      return 0;
    default: {
      const unreachable: never = courier;
      return unreachable;
    }
  }
}
show('Задание 6:', deliveryPrice({ type: 'courier', distanceKm: 5 }));
// ожидается: 200
show('Задание 6:', deliveryPrice({ type: 'pickup' }));
// ожидается: 0

// ============================================================
// ЗАДАНИЕ 7 (объясните в комментарии): Для каждого из трёх типов
// напишите, interface или type вы бы выбрали, и почему — по одной
// фразе: (а) props карточки товара, (б) 'asc' | 'desc',
// (в) [широта, долгота].
// ============================================================
/*
  Ответ (interface или type и почему):
  (а) interface - так как это форма объекта
  (б) type - 'asc' | 'desc' — это даже не объект, interface тут просто нечего описывать.
  (в) type - кортеж [number, number] — это массив фиксированной длины, такую форму можно задать только через type.
*/

// ============================================================
// ЗАДАНИЕ 8 (сложнее, сужение через in): У Notification нет общего
// поля-литерала. Допишите notify: у email — 'письмо на <to>',
// у sms — 'смс на <phone>'.
// ============================================================
type EmailNote = { to: string; subject: string };
type SmsNote = { phone: string };

function notify(note: EmailNote | SmsNote): string {
  if ('to' in note) return `письмо на ${note.to}`;
  return `смс на ${note.phone}`;
}
show('Задание 8:', [
  notify({ to: 'a@b.ru', subject: 'Заказ' }),
  notify({ phone: '+7 900 000-00-00' }),
]);
// ожидается: ["письмо на a@b.ru","смс на +7 900 000-00-00"]

// ============================================================
// ЗАДАНИЕ 9 (ревью-вопрос, без кода): В ревью коллега пишет
// type OrderStatus = string, «чтобы не мучиться с литералами».
// Одной-двумя фразами: что перестанет ловить tsc? Пример — из задания 4
// этого файла.
// ============================================================
/*
  Ответ (что перестанет ловить tsc):
  tsc перестанет ловить литеральный тип, и выдаст более широкий string. Из задания 4 type OrderStatus = 'new' | 'paid' | 'shipped'; тип OrderStatus это литералы 'new' либо 'paid' либо 'shipped' если сделать OrderStatus = string, то теперь это может быть любой строкой. TSC перестанет ловить ошибку на строке которой нет. Строка statusLabel('delivered') под @ts-expect-error перестанет быть ошибкой. В приложении опечатка вроде 'shiped' пройдёт сборку, и statusLabel молча вернёт undefined.
*/
