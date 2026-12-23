import { Link } from 'react-router';
import './TrainerHeader.css';

function TrainerHeader() {
  return (
    <header className="trainer-header">
      <div className="trainer-header__wrapper container">
        <h1 className="trainer-header__title">
          <Link className="trainer-header__home" to="/">
            Фронтенд-карточки
          </Link>
        </h1>
        <p className="trainer-header__description">
          Сначала ответь сам — вслух или на бумаге, потом открой ответ.
        </p>
      </div>
    </header>
  );
}

export default TrainerHeader;
