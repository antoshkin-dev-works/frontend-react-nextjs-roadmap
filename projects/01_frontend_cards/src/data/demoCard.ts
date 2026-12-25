export type DemoChipTone = 'ink' | 'line' | 'accent';

export type DemoChip = {
  value: string;
  tone: DemoChipTone;
};

export type DemoCardData = {
  id: string;
  tag: string;
  lang: string;
  question: string;
  code: string;
  output: string;
  chips: DemoChip[];
};

export const demoCard: DemoCardData = {
  id: '1.5-1',
  tag: 'концепция · event loop',
  lang: 'JS',
  question: 'В каком порядке выведутся буквы?',
  code: `console.log('A');
setTimeout(() => {
  console.log('B');
}, 0);
Promise.resolve()
  .then(() => console.log('C'))
  .then(() => console.log('D'));
console.log('E');`,
  output: 'A E C D B',
  chips: [
    { value: 'A', tone: 'ink' },
    { value: 'E', tone: 'ink' },
    { value: 'C', tone: 'line' },
    { value: 'D', tone: 'line' },
    { value: 'B', tone: 'accent' },
  ],
};
