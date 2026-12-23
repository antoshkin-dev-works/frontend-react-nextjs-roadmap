import { Link } from 'react-router';
import './TrainerHeader.css';

type TrainerHeaderProps = {
  deckBadge: string;
  deckName: string;
  position: number;
  total: number;
};

function TrainerHeader({
  deckBadge,
  deckName,
  position,
  total,
}: TrainerHeaderProps) {
  return (
    <header className="trainer-top">
      <div className="trainer-top__bar container">
        <Link className="trainer-top__logo" to="/">
          <span className="trainer-top__mark" aria-hidden="true" />
          Фронтенд-карточки
        </Link>
        <span className="trainer-top__deck">
          <span className="trainer-top__deck-id">{deckBadge}</span>
          <span className="trainer-top__deck-name">{deckName}</span>
        </span>
        <span className="trainer-top__count trainer-top__count--full">
          Карточка {position} из {total}
        </span>
        <span className="trainer-top__count trainer-top__count--short">
          {position} / {total}
        </span>
        <kbd className="trainer-top__esc" aria-hidden="true">
          Esc
        </kbd>
        <Link className="trainer-top__exit" to="/">
          Выйти
        </Link>
      </div>
    </header>
  );
}

export default TrainerHeader;
