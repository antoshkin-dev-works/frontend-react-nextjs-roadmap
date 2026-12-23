import { useNavigate, useParams } from 'react-router';
import TrainerAnswer from '../components/Trainer/TrainerAnswer/TrainerAnswer';
import TrainerControls, {
  type ControlsMode,
} from '../components/Trainer/TrainerControls/TrainerControls';
import TrainerFooter from '../components/Trainer/TrainerFooter/TrainerFooter';
import TrainerHeader from '../components/Trainer/TrainerHeader/TrainerHeader';
import TrainerQuestion from '../components/Trainer/TrainerQuestion/TrainerQuestion';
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

  function handleExit() {
    navigate('/');
  }

  useTrainerShortcuts({
    canReveal: session.card !== null && !session.revealed && !session.done,
    onReveal: handleReveal,
    onGrade: handleGrade,
    onUndo: handleUndo,
    onExit: handleExit,
  });

  const cardsInDeck = deckCards(allCards, deckId);
  const deck = decks.find((item) => item.id === deckId);

  const cardIndex = session.card
    ? cardsInDeck.findIndex((card) => card.id === session.card?.id)
    : -1;
  const total = Math.max(cardsInDeck.length, 1);
  const position = cardIndex >= 0 ? cardIndex + 1 : total;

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

  const showAnswer = session.card !== null && session.revealed && !session.done;

  return (
    <div className="trainer-page">
      <TrainerHeader
        deckBadge={deck ? deck.id : 'all'}
        deckName={deck ? deck.name : 'Все колоды'}
        position={position}
        total={total}
      />

      <main className="trainer-main container">
        <div className="trainer-main__left">
          {session.done ? (
            <section className="trainer-summary" aria-label="Итог колоды">
              <div className="trainer-summary__meta">
                {deck && (
                  <span className="trainer-question__id">{deck.id}</span>
                )}
                <span className="trainer-question__tag">
                  {deck ? deck.name : 'Все колоды'}
                </span>
              </div>
              <h1 className="trainer-summary__title">
                {deck ? 'Колода выучена' : 'Все колоды выучены'}
              </h1>
              <p className="trainer-summary__text">
                Все карточки в «Знаю». Они продолжат попадаться, но реже — чтобы
                не забылись.
              </p>
              <p className="trainer-summary__score">
                <span className="trainer-summary__score-value">
                  {total}/{total}
                </span>{' '}
                в «Знаю»
              </p>
            </section>
          ) : session.card ? (
            <TrainerQuestion
              card={session.card}
              cardsInDeck={cardsInDeck}
              weights={session.weights}
              position={position}
              total={total}
              revealed={session.revealed}
            />
          ) : (
            <section className="trainer-empty">
              {onlyAgain && cardsInDeck.length > 0 ? (
                <p>
                  <b>Повторять нечего.</b> В этой колоде нет карточек с отметкой
                  «Повторить».
                </p>
              ) : (
                <p>В этой колоде пока нет карточек.</p>
              )}
            </section>
          )}

          <TrainerControls
            mode={mode}
            canUndo={session.canUndo}
            deckId={deckId}
            nextDeckInfo={nextDeckInfo}
            controlsRef={ui.controlsRef}
            onReveal={handleReveal}
            onUndo={handleUndo}
            onShowAll={handleShowAll}
            onNextDeck={handleNextDeck}
            onStay={handleStay}
          />
        </div>

        {showAnswer && session.card && (
          <TrainerAnswer
            card={session.card}
            position={position}
            total={total}
            onGrade={handleGrade}
            knowButtonRef={ui.knowButtonRef}
            answerRef={ui.answerRef}
          />
        )}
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
