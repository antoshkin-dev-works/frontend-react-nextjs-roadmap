import { Link } from 'react-router';
import './NotFoundPage.css';

function NotFoundPage() {
  return (
    <main className="not-found">
      <div className="not-found__wrapper container">
        <p className="not-found__code" aria-hidden="true">
          404
        </p>
        <h1 className="not-found__title">Страница не найдена</h1>
        <p className="not-found__text">
          Такого адреса нет. Колоды и тренажёр ждут на главной.
        </p>
        <Link className="not-found__link cta" to="/">
          На главную
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
