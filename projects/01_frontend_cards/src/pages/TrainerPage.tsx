import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import TrainerCard from '../components/Trainer/TrainerCard/TrainerCard';
import TrainerControls, {
  type ControlsMode,
} from '../components/Trainer/TrainerControls/TrainerControls';
import TrainerDecks from '../components/Trainer/TrainerDecks/TrainerDecks';
import TrainerFooter from '../components/Trainer/TrainerFooter/TrainerFooter';
import TrainerHeader from '../components/Trainer/TrainerHeader/TrainerHeader';
import TrainerProgress from '../components/Trainer/TrainerProgress/TrainerProgress';
import { cards as allCards } from '../data/cards';
import type { Card } from '../data/cards/types';
import { decks, type Deck } from '../data/decks';
import { applyGrade, undoGrade, type HistoryEntry } from '../trainer/history';
import type { Grade, Weights } from '../trainer/types';
import {
  countKnown,
  deckCards,
  isLearned,
  nextDeck,
  pickNext,
  pool,
} from '../trainer/weights';
import { loadProgress, saveProgress } from '../storage/progress';
import NotFoundPage from './NotFoundPage';
import './TrainerPage.css';

type TrainerState = {
  weights: Weights;
  card: Card | null;
  revealed: boolean;
  // Колода только что стала выученной — вместо карточки показываем итог
  done: boolean;
  // Последние оценки, чтобы «Назад» вернул случайно нажатую
  history: HistoryEntry[];
};

type PendingUi = 'reveal' | 'undo' | 'grade' | null;

function createSession(deckId: string, onlyAgain: boolean): TrainerState {
  const { weights } = loadProgress();
  const card = pickNext(
    pool(allCards, deckId, onlyAgain, weights),
    weights,
    null,
  );

  return { weights, card, revealed: false, done: false, history: [] };
}

type TrainerSessionProps = {
  deckId: string;
};

function TrainerSession({ deckId }: TrainerSessionProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const onlyAgain = searchParams.get('onlyAgain') === '1';

  const [state, setState] = useState<TrainerState>(() =>
    createSession(deckId, onlyAgain),
  );

  const controlsRef = useRef<HTMLDivElement | null>(null);
  const knowButtonRef = useRef<HTMLButtonElement | null>(null);
  const answerRef = useRef<HTMLElement | null>(null);
  const pendingUiRef = useRef<PendingUi>(null);

  // Веса, выбранная колода и фильтр — удобство одного браузера; поля deck и
  // onlyAgain берутся из URL. Если хранилище недоступно, saveProgress молчит.
  useEffect(() => {
    saveProgress({ weights: state.weights, deck: deckId, onlyAgain });
  }, [state.weights, deckId, onlyAgain]);

  const handleReveal = useCallback(() => {
    if (!state.card || state.revealed || state.done) return;
    pendingUiRef.current = 'reveal';
    setState({ ...state, revealed: true });
  }, [state]);

  const handleGrade = useCallback(
    (grade: Grade) => {
      const card = state.card;
      if (!card || !state.revealed || state.done) return;

      const cardsInDeck = deckCards(allCards, deckId);
      const learnedBefore = isLearned(cardsInDeck, state.weights);
      const result = applyGrade(state.weights, state.history, card.id, grade);

      pendingUiRef.current = 'grade';

      // Итог показываем один раз — в момент, когда колода стала выученной
      if (!learnedBefore && isLearned(cardsInDeck, result.weights)) {
        setState({
          weights: result.weights,
          history: result.history,
          card,
          revealed: false,
          done: true,
        });
        return;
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
    },
    [state, deckId, onlyAgain],
  );

  // «Назад» возвращает прошлую карточку с открытым ответом и прежним весом
  const handleUndo = useCallback(() => {
    if (state.history.length === 0) return;

    const result = undoGrade(state.weights, state.history);
    const restored = result.restored;
    if (!restored) return;

    const card = allCards.find((item) => item.id === restored.cardId) ?? null;
    pendingUiRef.current = 'undo';
    setState({
      weights: result.weights,
      history: result.history,
      card,
      revealed: true,
      done: false,
    });
  }, [state]);

  const handleStay = useCallback(() => {
    if (!state.done) return;

    const nextCard = pickNext(
      pool(allCards, deckId, onlyAgain, state.weights),
      state.weights,
      state.card?.id ?? null,
    );
    setState({ ...state, card: nextCard, revealed: false, done: false });
  }, [state, deckId, onlyAgain]);

  const setOnlyAgain = useCallback(
    (nextOnlyAgain: boolean) => {
      const nextParams = new URLSearchParams(searchParams);
      if (nextOnlyAgain) {
        nextParams.set('onlyAgain', '1');
      } else {
        nextParams.delete('onlyAgain');
      }
      setSearchParams(nextParams, { replace: true });

      const nextCard = pickNext(
        pool(allCards, deckId, nextOnlyAgain, state.weights),
        state.weights,
        null,
      );
      setState({ ...state, card: nextCard, revealed: false, done: false });
    },
    [searchParams, setSearchParams, state, deckId],
  );

  const handleShowAll = useCallback(() => {
    setOnlyAgain(false);
  }, [setOnlyAgain]);

  const handleNextDeck = useCallback(
    (deck: Deck) => {
      navigate(`/trainer/${deck.id}${onlyAgain ? '?onlyAgain=1' : ''}`);
    },
    [navigate, onlyAgain],
  );

  // Сброс оставляет текущую карточку на экране — как в прототипе
  const handleReset = useCallback(() => {
    setState({
      weights: {},
      card: state.card,
      revealed: state.revealed,
      done: false,
      history: [],
    });
  }, [state]);

  useEffect(() => {
    const action = pendingUiRef.current;
    pendingUiRef.current = null;
    if (!action) return;

    if (action === 'reveal') {
      knowButtonRef.current?.focus({ preventScroll: true });

      // Длинный вопрос уводит ответ под панель кнопок — докручиваем к нему.
      // Только если ответ правда не виден: на широком экране страница не
      // дёргается.
      const answer = answerRef.current;
      const controls = controlsRef.current;
      if (!answer || !controls) return;

      const visibleUntil = controls.getBoundingClientRect().top - 48;
      if (answer.getBoundingClientRect().top < visibleUntil) return;

      const smooth = window.matchMedia(
        '(prefers-reduced-motion: no-preference)',
      ).matches;
      answer.scrollIntoView?.({
        block: 'start',
        behavior: smooth ? 'smooth' : 'auto',
      });
    } else if (action === 'undo') {
      knowButtonRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [state]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Сочетания с модификаторами — браузерные (Ctrl+1 — первая вкладка),
      // а зажатая клавиша не должна оценить подряд несколько карточек
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
      }

      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea')) {
        return;
      }

      const onAnotherControl =
        target instanceof Element &&
        target.closest('button, a') !== null &&
        target.id !== 'reveal';

      const canReveal = state.card !== null && !state.revealed && !state.done;

      if ((event.key === ' ' || event.key === 'Enter') && canReveal) {
        if (onAnotherControl) return;
        event.preventDefault();
        handleReveal();
      } else if (event.key === '1') {
        handleGrade('again');
      } else if (event.key === '2') {
        handleGrade('know');
      } else if (event.code === 'KeyZ') {
        // code, а не key: на русской раскладке эта клавиша даёт «я»
        handleUndo();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [state, handleReveal, handleGrade, handleUndo]);

  const cardsInDeck = deckCards(allCards, deckId);
  const deck = decks.find((item) => item.id === deckId);

  const nextInfoDeck = state.done
    ? nextDeck(decks, allCards, deckId, state.weights)
    : null;
  const nextInfoCards = nextInfoDeck
    ? deckCards(allCards, nextInfoDeck.id)
    : [];
  const nextDeckInfo = nextInfoDeck
    ? {
        deck: nextInfoDeck,
        known: countKnown(nextInfoCards, state.weights),
        total: nextInfoCards.length,
      }
    : null;

  let mode: ControlsMode;
  if (state.done) {
    mode = 'done';
  } else if (state.card) {
    mode = state.revealed ? 'grade' : 'reveal';
  } else if (onlyAgain && cardsInDeck.length > 0) {
    mode = 'show-all';
  } else {
    mode = 'none';
  }

  return (
    <div className="trainer-page">
      <TrainerHeader />
      <main className="trainer-page__main container">
        <section className="trainer-decks">
          <h2 className="visually-hidden">Колоды</h2>
          <TrainerDecks
            activeDeckId={deckId}
            onlyAgain={onlyAgain}
            weights={state.weights}
          />
          <TrainerProgress
            cards={cardsInDeck}
            weights={state.weights}
            currentId={state.done ? null : (state.card?.id ?? null)}
            onlyAgain={onlyAgain}
            onToggleOnlyAgain={setOnlyAgain}
          />
        </section>
        <TrainerCard
          card={state.card}
          revealed={state.revealed}
          weights={state.weights}
          done={state.done}
          deck={deck}
          deckTotal={cardsInDeck.length}
          onlyAgain={onlyAgain}
          answerRef={answerRef}
        />
        <TrainerControls
          mode={mode}
          canUndo={state.history.length > 0}
          deckId={deckId}
          nextDeckInfo={nextDeckInfo}
          controlsRef={controlsRef}
          knowButtonRef={knowButtonRef}
          onReveal={handleReveal}
          onGrade={handleGrade}
          onUndo={handleUndo}
          onShowAll={handleShowAll}
          onNextDeck={handleNextDeck}
          onStay={handleStay}
        />
      </main>
      <TrainerFooter onReset={handleReset} />
    </div>
  );
}

// Маршрут /trainer/:deckId: 'all' или id колоды из decks, иначе 404.
// key={deckId} — смена колоды по ссылке начинает новую сессию: история
// очищается, карточка выбирается заново.
function TrainerPage() {
  const { deckId = '' } = useParams();
  const isKnownDeck =
    deckId === 'all' || decks.some((deck) => deck.id === deckId);

  if (!isKnownDeck) return <NotFoundPage />;

  return <TrainerSession key={deckId} deckId={deckId} />;
}

export default TrainerPage;
