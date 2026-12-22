import type { Weights } from '../trainer/types';

export const PROGRESS_KEY = 'fe-cards:v1';

export type ProgressData = {
  weights: Weights;
  deck: string;
  onlyAgain: boolean;
};

function parseWeights() {}

function parseDeck() {}

function parseOnlyAgain() {}

export function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);

    if (raw === null || raw === '') {
      return {
        weights: {},
        deck: 'all',
        onlyAgain: false,
      };
    }
    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed !== 'object' &&
      parsed === null &&
      !Array.isArray(parsed)
    ) {
      return {
        weights: {},
        deck: 'all',
        onlyAgain: false,
      };
    }

    return {
      weights: parseWeights,
      deck: parseDeck,
      onlyAgain: parseOnlyAgain,
    };
  } catch {
    return {
      weights: {},
      deck: 'all',
      onlyAgain: false,
    };
  }
}
