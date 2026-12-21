import { describe, expect, it } from 'vitest';
import { parseDeck } from './parseDeck';

// Фикстура из задания — одна карточка, все поля.
const text = `# Фикстура

## 9.1-1 · Заголовок с \`кодом\`

_концепция · тема_

**Вопрос.** Текст вопроса.

<details>
<summary>Ответ</summary>

**Суть.** Текст ответа.

</details>
`;

describe('parseDeck', () => {
  it('достаёт id, title, tag, question, answer, deck', () => {
    const cards = parseDeck(text, '9.1');
    expect(cards).toEqual([
      {
        id: '9.1-1',
        title: 'Заголовок с `кодом`',
        tag: 'концепция · тема',
        question: '**Вопрос.** Текст вопроса.',
        answer: '**Суть.** Текст ответа.',
        deck: '9.1',
      },
    ]);
  });

  it('сохраняет ` · ` внутри заголовка целиком', () => {
    const fixture = `# Фикстура

## 9.1-2 · Часть · ещё

Вопрос

<details>
<summary>Ответ</summary>

Ответ

</details>
`;
    const [card] = parseDeck(fixture, '9.1');
    expect(card.id).toBe('9.1-2');
    expect(card.title).toBe('Часть · ещё');
  });

  it('даёт пустой tag, если строки `_тип · тема_` нет', () => {
    const fixture = `# Фикстура

## 9.1-3 · Без тега

**Вопрос.** Просто вопрос.

<details>
<summary>Ответ</summary>

Просто ответ.

</details>
`;
    const [card] = parseDeck(fixture, '9.1');
    expect(card.tag).toBe('');
  });

  it('пропускает карточку без `</details>`', () => {
    const fixture = `# Фикстура

## 9.1-4 · Сломанная

**Вопрос.**

<details>
<summary>Ответ</summary>

Ответ без закрытия
`;
    expect(parseDeck(fixture, '9.1')).toEqual([]);
  });

  it('две карточки в одном тексте → две записи', () => {
    const fixture = `# Фикстура

## 9.1-5 · Первая

Вопрос 1

<details>
<summary>Ответ</summary>

Ответ 1

</details>

## 9.1-6 · Вторая

Вопрос 2

<details>
<summary>Ответ</summary>

Ответ 2

</details>
`;
    const cards = parseDeck(fixture, '9.1');
    expect(cards).toHaveLength(2);
    expect(cards.map((c) => c.id)).toEqual(['9.1-5', '9.1-6']);
  });
});
