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
  code: 'код примера одной строкой (вывод с \n)',
  answerTitle: 'Ответ',
  headline: 'Порядок вывода: стек, микрозадачи, таймер',
  output: 'A E C D B',
  scheme: 'текст схемы (3 строки в блоке text)',
  summary: 'Суть',
  remember: 'Запомнить',
  resultAgain:
    'После «Повторить» тренажёр будет показывать эту карточку чаще, пока она не уложится.',
  resultKnow:
    'После «Знаю» карточка будет попадаться реже, но из колоды не пропадёт.',
};
