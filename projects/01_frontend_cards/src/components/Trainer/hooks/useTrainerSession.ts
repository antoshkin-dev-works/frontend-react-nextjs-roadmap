import { useCallback, useEffect, useState } from 'react';
import { cards as allCards } from '../../../data/cards';
import type { Card } from '../../../data/cards/types';
import {
  applyGrade,
  undoGrade,
  type HistoryEntry,
} from '../../../trainer/history';
import type { Grade, Weights } from '../../../trainer/types';
import { deckCards, isLearned, pickNext, pool } from '../../../trainer/weights';
import { loadProgress, saveProgress } from '../../../storage/progress';

type TrainerSessionState = {
  weights: Weights;
  card: Card | null;
  revealed: boolean;
  // Колода только что стала выученной — вместо карточки показываем итог
  done: boolean;
  // Последние оценки, чтобы «Назад» вернул случайно нажатую
  history: HistoryEntry[];
};

function createSession(
  deckId: string,
  onlyAgain: boolean,
): TrainerSessionState {
  const { weights } = loadProgress();
  const card = pickNext(
    pool(allCards, deckId, onlyAgain, weights),
    weights,
    null,
  );

  return { weights, card, revealed: false, done: false, history: [] };
}

/**
 * Состояние одной сессии тренажёра: веса, текущая карточка, раскрытие,
 * итог и история для «Назад». Действия возвращают true, если состояние
 * изменилось, — по этому флагу страница решает, нужны ли фокус и прокрутка.
 */
export function useTrainerSession(deckId: string, onlyAgain: boolean) {
  const [state, setState] = useState<TrainerSessionState>(() =>
    createSession(deckId, onlyAgain),
  );

  // Веса, выбранная колода и фильтр — удобство одного браузера; поля deck и
  // onlyAgain берутся из URL. Если хранилище недоступно, saveProgress молчит.
  useEffect(() => {
    saveProgress({ weights: state.weights, deck: deckId, onlyAgain });
  }, [state.weights, deckId, onlyAgain]);

  const reveal = useCallback(() => {
    if (!state.card || state.revealed || state.done) return false;
    setState({ ...state, revealed: true });
    return true;
  }, [state]);

  const grade = useCallback(
    (value: Grade) => {
      const card = state.card;
      if (!card || !state.revealed || state.done) return false;

      const cardsInDeck = deckCards(allCards, deckId);
      const learnedBefore = isLearned(cardsInDeck, state.weights);
      const result = applyGrade(state.weights, state.history, card.id, value);

      // Итог показываем один раз — в момент, когда колода стала выученной
      if (!learnedBefore && isLearned(cardsInDeck, result.weights)) {
        setState({
          weights: result.weights,
          history: result.history,
          card,
          revealed: false,
          done: true,
        });
        return true;
      }

      const nextCard = pickNext(
        pool(allCards, deckId, onlyAgain, result.weights),
        result.weights,
        card.id,
      );
      setState({
        weights: result.weights,
        history: result.history,
        card: nextCard,
        revealed: false,
        done: false,
      });
      return true;
    },
    [state, deckId, onlyAgain],
  );

  // «Назад» возвращает прошлую карточку с открытым ответом и прежним весом
  const undo = useCallback(() => {
    if (state.history.length === 0) return false;

    const result = undoGrade(state.weights, state.history);
    const restored = result.restored;
    if (!restored) return false;

    const card = allCards.find((item) => item.id === restored.cardId) ?? null;
    setState({
      weights: result.weights,
      history: result.history,
      card,
      revealed: true,
      done: false,
    });
    return true;
  }, [state]);

  const stay = useCallback(() => {
    if (!state.done) return false;

    const nextCard = pickNext(
      pool(allCards, deckId, onlyAgain, state.weights),
      state.weights,
      state.card?.id ?? null,
    );
    setState({ ...state, card: nextCard, revealed: false, done: false });
    return true;
  }, [state, deckId, onlyAgain]);

  // Фильтр живёт в URL (его меняет страница); сессия пересобирает пул под
  // новое значение
  const applyFilter = useCallback(
    (nextOnlyAgain: boolean) => {
      const nextCard = pickNext(
        pool(allCards, deckId, nextOnlyAgain, state.weights),
        state.weights,
        null,
      );
      setState({ ...state, card: nextCard, revealed: false, done: false });
    },
    [state, deckId],
  );

  // Сброс оставляет текущую карточку на экране — как в прототипе
  const reset = useCallback(() => {
    setState({
      weights: {},
      card: state.card,
      revealed: state.revealed,
      done: false,
      history: [],
    });
  }, [state]);

  return {
    weights: state.weights,
    card: state.card,
    revealed: state.revealed,
    done: state.done,
    canUndo: state.history.length > 0,
    reveal,
    grade,
    undo,
    stay,
    applyFilter,
    reset,
  };
}
