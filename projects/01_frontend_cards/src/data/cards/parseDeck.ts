import type { Card } from './types';

const DETAILS_OPEN = '<details>';
const SUMMARY_CLOSE = '</summary>';
const DETAILS_CLOSE = '</details>';

/** Разбирает один кусок (после `## `) в карточку или null, если это не карточка. */
function parseCardChunk(chunk: string, deckId: string): Card | null {
  // Первая строка куска — `ID · заголовок`, всё остальное — тело.
  const firstNewline = chunk.indexOf('\n');
  const headerLine = (
    firstNewline === -1 ? chunk : chunk.slice(0, firstNewline)
  ).trim();
  const body = firstNewline === -1 ? '' : chunk.slice(firstNewline + 1);

  // `id` — до первого ` · `, `title` — всё остальное (заголовок сам может
  // содержать ` · `, поэтому склеиваем обратно).
  const [id, ...titleParts] = headerLine.split(' · ');
  const title = titleParts.join(' · ');

  const detailsOpenIdx = body.indexOf(DETAILS_OPEN);
  const summaryCloseIdx = body.indexOf(SUMMARY_CLOSE);
  const detailsCloseIdx = body.lastIndexOf(DETAILS_CLOSE);

  // Нет обязательных кусков — это не карточка.
  if (
    detailsOpenIdx === -1 ||
    summaryCloseIdx === -1 ||
    detailsCloseIdx === -1 ||
    !(detailsOpenIdx < summaryCloseIdx && summaryCloseIdx < detailsCloseIdx)
  ) {
    return null;
  }

  // Вопрос — тело до `<details>`.
  let question = body.slice(0, detailsOpenIdx).trim();

  // Строка `_тип · тема_` в начале вопроса → `tag`, из вопроса её убираем.
  let tag = '';
  const tagMatch = question.match(/^_(.+?)_\s*\n/);
  if (tagMatch) {
    tag = tagMatch[1];
    question = question.slice(tagMatch[0].length).trim();
  }

  // Ответ — между `</summary>` и последним `</details>`.
  const answer = body
    .slice(summaryCloseIdx + SUMMARY_CLOSE.length, detailsCloseIdx)
    .trim();

  return { id, title, tag, question, answer, deck: deckId };
}

/**
 * Чистая функция: строка + id колоды → карточки.
 * Ничего не знает про React, файлы и localStorage.
 */
export function parseDeck(text: string, deckId: string): Card[] {
  // Режем по строкам, начинающимся с `## `. Первый кусок — шапка файла,
  // её отбрасываем (`slice(1)`).
  const chunks = text.split(/^## /m).slice(1);

  const cards: Card[] = [];
  for (const chunk of chunks) {
    const card = parseCardChunk(chunk, deckId);
    if (card) cards.push(card);
  }
  return cards;
}
