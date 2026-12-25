import type { Weights } from '../trainer/types';

export const PROGRESS_KEY = 'fe-cards:v1';

export const DEFAULT_PROGRESS: ProgressData = {
  weights: {},
  deck: 'all',
  onlyAgain: false,
};

export type ProgressData = {
  weights: Weights;
  deck: string;
  onlyAgain: boolean;
};

function parseWeights(value: unknown): Weights {
  if (!isPlainObject(value)) return {};

  const weights: Weights = {};

  for (const [id, raw] of Object.entries(value)) {
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
      weights[id] = raw;
    }
  }

  return weights;
}

function parseDeck(value: unknown): string {
  return typeof value === 'string' ? value : DEFAULT_PROGRESS.deck;
}

function parseOnlyAgain(value: unknown): boolean {
  return value === true;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);

    if (raw === null || raw === '') {
      return { ...DEFAULT_PROGRESS, weights: {} };
    }
    const parsed: unknown = JSON.parse(raw);

    if (!isPlainObject(parsed)) {
      return { ...DEFAULT_PROGRESS, weights: {} };
    }

    return {
      weights: parseWeights(parsed.weights),
      deck: parseDeck(parsed.deck),
      onlyAgain: parseOnlyAgain(parsed.onlyAgain),
    };
  } catch {
    return {
      weights: {},
      deck: 'all',
      onlyAgain: false,
    };
  }
}

export function saveProgress(data: ProgressData): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    return;
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    return;
  }
}
