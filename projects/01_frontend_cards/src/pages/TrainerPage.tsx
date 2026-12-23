import { useNavigate, useParams } from 'react-router';
import TrainerCard from '../components/Trainer/TrainerCard/TrainerCard';
import TrainerControls, {
  type ControlsMode,
} from '../components/Trainer/TrainerControls/TrainerControls';
import TrainerDecks from '../components/Trainer/TrainerDecks/TrainerDecks';
import TrainerFooter from '../components/Trainer/TrainerFooter/TrainerFooter';
import TrainerHeader from '../components/Trainer/TrainerHeader/TrainerHeader';
import TrainerProgress from '../components/Trainer/TrainerProgress/TrainerProgress';
import { useOnlyAgainParam } from '../components/Trainer/hooks/useOnlyAgainParam';
import { useTrainerSession } from '../components/Trainer/hooks/useTrainerSession';
import { useTrainerShortcuts } from '../components/Trainer/hooks/useTrainerShortcuts';
import { useTrainerUi } from '../components/Trainer/hooks/useTrainerUi';
import { cards as allCards } from '../data/cards';
import { decks, type Deck } from '../data/decks';
import type { Grade } from '../trainer/types';
import { countKnown, deckCards, nextDeck } from '../trainer/weights';
import NotFoundPage from './NotFoundPage';
import './TrainerPage.css';

type TrainerSessionProps = {
  deckId: string;
};

function TrainerSession({ deckId }: TrainerSessionProps) {
  const { onlyAgain, setOnlyAgain: setOnlyAgainParam } = useOnlyAgainParam();
  const navigate = useNavigate();
  const session = useTrainerSession(deckId, onlyAgain);
  const ui = useTrainerUi(session);

  function handleReveal() {
    if (session.reveal()) ui.after('reveal');
  }

  function handleGrade(grade: Grade) {
    if (session.grade(grade)) ui.after('grade');
  }

  function handleUndo() {
    if (session.undo()) ui.after('undo');
  }

  function handleStay() {
    session.stay();
  }

  function handleOnlyAgainChange(nextOnlyAgain: boolean) {
    setOnlyAgainParam(nextOnlyAgain);
    session.applyFilter(nextOnlyAgain);
  }

  function handleShowAll() {
    handleOnlyAgainChange(false);
  }

  function handleNextDeck(deck: Deck) {
    navigate(`/trainer/${deck.id}${onlyAgain ? '?onlyAgain=1' : ''}`);
  }

  useTrainerShortcuts({
    canReveal: session.card !== null && !session.revealed && !session.done,
    onReveal: handleReveal,
    onGrade: handleGrade,
    onUndo: handleUndo,
  });

  const cardsInDeck = deckCards(allCards, deckId);
  const deck = decks.find((item) => item.id === deckId);

  const nextInfoDeck = session.done
    ? nextDeck(decks, allCards, deckId, session.weights)
    : null;
  const nextInfoCards = nextInfoDeck
    ? deckCards(allCards, nextInfoDeck.id)
    : [];
  const nextDeckInfo = nextInfoDeck
    ? {
        deck: nextInfoDeck,
        known: countKnown(nextInfoCards, session.weights),
        total: nextInfoCards.length,
      }
    : null;

  let mode: ControlsMode;
  if (session.done) {
    mode = 'done';
  } else if (session.card) {
    mode = session.revealed ? 'grade' : 'reveal';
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
            weights={session.weights}
          />
          <TrainerProgress
            cards={cardsInDeck}
            weights={session.weights}
            currentId={session.done ? null : (session.card?.id ?? null)}
            onlyAgain={onlyAgain}
            onToggleOnlyAgain={handleOnlyAgainChange}
          />
        </section>
        <TrainerCard
          card={session.card}
          revealed={session.revealed}
          weights={session.weights}
          done={session.done}
          deck={deck}
          deckTotal={cardsInDeck.length}
          onlyAgain={onlyAgain}
          answerRef={ui.answerRef}
        />
        <TrainerControls
          mode={mode}
          canUndo={session.canUndo}
          deckId={deckId}
          nextDeckInfo={nextDeckInfo}
          controlsRef={ui.controlsRef}
          knowButtonRef={ui.knowButtonRef}
          onReveal={handleReveal}
          onGrade={handleGrade}
          onUndo={handleUndo}
          onShowAll={handleShowAll}
          onNextDeck={handleNextDeck}
          onStay={handleStay}
        />
      </main>
      <TrainerFooter onReset={session.reset} />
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
