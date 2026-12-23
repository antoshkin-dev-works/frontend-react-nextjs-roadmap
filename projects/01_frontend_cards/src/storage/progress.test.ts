import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PROGRESS,
  PROGRESS_KEY,
  clearProgress,
  loadProgress,
  saveProgress,
} from './progress';
import type { ProgressData } from './progress';

describe('progress storage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('saveProgress → loadProgress round-trip', () => {
    it('returns the same data that was saved', () => {
      const data: ProgressData = {
        weights: { a: 2, b: 0.5 },
        deck: 'deck-1',
        onlyAgain: true,
      };

      saveProgress(data);

      expect(loadProgress()).toEqual(data);
    });

    it('round-trips the defaults', () => {
      saveProgress(DEFAULT_PROGRESS);

      expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
    });
  });

  describe('loadProgress defaults', () => {
    it('returns defaults when the key is absent', () => {
      expect(localStorage.getItem(PROGRESS_KEY)).toBeNull();

      expect(loadProgress()).toEqual({
        weights: {},
        deck: 'all',
        onlyAgain: false,
      });
    });

    it.each(['{', 'null', '[]'])(
      'returns defaults when the stored value is %j',
      (raw) => {
        localStorage.setItem(PROGRESS_KEY, raw);

        expect(loadProgress()).toEqual({
          weights: {},
          deck: 'all',
          onlyAgain: false,
        });
      },
    );
  });

  describe('parseWeights', () => {
    it('keeps only finite positive numbers', () => {
      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({
          weights: { a: 2, b: 'abc', c: -1, d: 0, e: null },
          deck: 'all',
          onlyAgain: false,
        }),
      );

      expect(loadProgress().weights).toEqual({ a: 2 });
    });

    it('returns empty weights when weights is not a plain object', () => {
      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({ weights: 'nope', deck: 'all', onlyAgain: false }),
      );

      expect(loadProgress().weights).toEqual({});
    });
  });

  describe('field parsing', () => {
    it('falls back to "all" when deck is not a string', () => {
      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({ weights: {}, deck: 42, onlyAgain: false }),
      );

      expect(loadProgress().deck).toBe('all');
    });

    it('falls back to false when onlyAgain is not a boolean', () => {
      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({ weights: {}, deck: 'all', onlyAgain: 'yes' }),
      );

      expect(loadProgress().onlyAgain).toBe(false);
    });

    it('keeps onlyAgain === true', () => {
      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({ weights: {}, deck: 'all', onlyAgain: true }),
      );

      expect(loadProgress().onlyAgain).toBe(true);
    });
  });

  describe('errors are swallowed', () => {
    it('loadProgress does not throw when getItem throws', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('denied');
      });

      expect(() => loadProgress()).not.toThrow();
      expect(loadProgress()).toEqual({
        weights: {},
        deck: 'all',
        onlyAgain: false,
      });
    });

    it('saveProgress does not throw when setItem throws', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('denied');
      });

      expect(() => saveProgress(DEFAULT_PROGRESS)).not.toThrow();
    });

    it('clearProgress does not throw when removeItem throws', () => {
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('denied');
      });

      expect(() => clearProgress()).not.toThrow();
    });
  });

  describe('clearProgress', () => {
    it('removes the key and loadProgress returns defaults afterwards', () => {
      saveProgress({ weights: { a: 1 }, deck: 'x', onlyAgain: true });
      expect(localStorage.getItem(PROGRESS_KEY)).not.toBeNull();

      clearProgress();

      expect(localStorage.getItem(PROGRESS_KEY)).toBeNull();
      expect(loadProgress()).toEqual({
        weights: {},
        deck: 'all',
        onlyAgain: false,
      });
    });
  });
});
