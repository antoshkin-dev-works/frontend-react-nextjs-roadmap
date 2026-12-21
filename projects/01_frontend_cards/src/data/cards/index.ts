import { parseDeck } from './parseDeck';
import type { Card } from './types';

const files = import.meta.glob('../../../../../01_junior/cards/*.cards.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/**
 * `../../../../../01_junior/cards/1.10_react_hooks.cards.md` → `1.10`.
 * Id колоды — часть имени файла до первого `_`.
 */
function deckIdFromPath(path: string): string {
  const fileName = path.split('/').pop() ?? path;
  const base = fileName.replace(/\.cards\.md$/, '');
  const underscoreIdx = base.indexOf('_');
  return underscoreIdx === -1 ? base : base.slice(0, underscoreIdx);
}

export const cards: Card[] = Object.entries(files).flatMap(([path, text]) =>
  parseDeck(text, deckIdFromPath(path)),
);
