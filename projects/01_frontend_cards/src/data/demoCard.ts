export type DemoCardData = {
  id: string;
  tag: string;
  question: string;
  code: string;
  answerTitle: string;
  headline: string;
  output: string;
  scheme: string;
  summary: string;
  remember: string;
  resultAgain: string;
  resultKnow: string;
};

export const demoCard: DemoCardData = {
  id: '1.5-1',
  tag: 'концепция · event loop',
  question:
    'В каком порядке выведутся буквы? Покажи, где каждый колбэк ждёт своей очереди.',
  code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve()
  .then(() => console.log('C'))
  .then(() => console.log('D'));
console.log('E');`,
  answerTitle: 'Ответ',
  headline: 'Порядок вывода: стек, микрозадачи, таймер',
  output: 'A E C D B',
  scheme: `стек:          A → E    весь синхронный код
микрозадачи:   C → D    выгребаются ВСЕ, даже добавленные по ходу
макрозадачи:   B        одна, только после микрозадач`,
  summary:
    'Сначала выполняется весь синхронный код, затем очередь микрозадач до конца: D встаёт в неё, пока выполняется C, и всё равно успевает до таймера. Только потом — одна макрозадача. setTimeout(fn, 0) значит «не раньше, чем всё это закончится», а не «сейчас».',
  remember: 'синхронный код → все микрозадачи → одна макрозадача.',
  resultAgain:
    'После «Повторить» тренажёр будет показывать эту карточку чаще, пока она не уложится.',
  resultKnow:
    'После «Знаю» карточка будет попадаться реже, но из колоды не пропадёт.',
};
