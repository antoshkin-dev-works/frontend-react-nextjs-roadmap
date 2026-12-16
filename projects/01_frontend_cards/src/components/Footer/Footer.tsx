import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__wrapper container">
        <span className="footer__brand">Фронтенд-карточки</span>
        <p className="footer__source">
          Карточки из курса:{' '}
          <code className="footer__path">01_junior/cards</code>
        </p>
        <a className="footer__link" href="#demo">
          Открыть тренажёр
        </a>
      </div>
    </footer>
  );
}

export default Footer;
