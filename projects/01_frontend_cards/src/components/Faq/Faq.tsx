import { decks, totalCards } from '../../data/decks';
import './Faq.css';

const stats = [
  { value: String(totalCards), label: 'карточек в колодах' },
  { value: String(decks.length), label: 'колод по темам' },
  { value: '0', label: 'регистраций и аккаунтов' },
];

const questions = [
  {
    num: '01',
    question: 'Нужна регистрация?',
    answer:
      'Нет. Прогресс хранится в localStorage браузера: оценки карточек и выбранная колода остаются на этом устройстве. Начать можно с любой колоды — или смешать все 59 карточек.',
  },
  {
    num: '02',
    question: 'Откуда карточки?',
    answer:
      'Это разборы из курса 01_junior/cards: вопрос, вывод, схема, суть, ловушка и правило в одну строку. Каждая карточка — одна задача, которая встречается на собеседовании или в ревью.',
  },
  {
    num: '03',
    question: 'Как исправить случайную оценку?',
    answer:
      'Нажми Z — вернёшься к прошлой карточке, и оценка сбросится. Если ошибочно выбрал «Помню», карточка всё равно вернётся в следующей сессии, только позже.',
  },
  {
    num: '04',
    question: 'Как начать заново?',
    answer:
      'Открой «Колоды» и выбери нужную — прогресс по колоде начнётся с первой карточки. Общий прогресс по остальным колодам при этом сохранится.',
  },
];

function Faq() {
  return (
    <section className="faq section" id="faq" aria-labelledby="faq-title">
      <div className="faq__wrapper container">
        <div className="section__head">
          <div className="section__meta">
            <span className="section__index">05</span>
            <span className="section__label">вопросы</span>
          </div>
          <div className="section__header">
            <h2 className="section__title" id="faq-title">
              Коротко о тренажёре
            </h2>
            <p className="section__lead">
              Что происходит с прогрессом и откуда берутся карточки.
            </p>
          </div>
        </div>

        <div className="faq__layout">
          <dl className="faq__stats">
            {stats.map((stat) => (
              <div className="faq__stat" key={stat.label}>
                <dt className="faq__stat-value">{stat.value}</dt>
                <dd className="faq__stat-label">{stat.label}</dd>
              </div>
            ))}
          </dl>

          <ol className="faq__list">
            {questions.map((item) => (
              <li className="faq__item" key={item.num}>
                <span className="faq__num" aria-hidden="true">
                  {item.num}
                </span>
                <div className="faq__body">
                  <h3 className="faq__question">{item.question}</h3>
                  <p className="faq__answer">{item.answer}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Faq;
