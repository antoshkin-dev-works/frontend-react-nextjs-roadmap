import './Faq.css';

function Faq() {
  return (
    <section className="faq section" id="faq" aria-labelledby="faq-title">
      <div className="faq__wrapper container">
        <div className="section__header">
          <h2 className="section__title" id="faq-title">
            Вопросы
          </h2>
        </div>
        <div className="faq__list">
          <details className="faq__item">
            <summary className="faq__question">
              Нужна регистрация?
              <svg
                className="faq__icon icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </summary>
            <p className="faq__answer">
              Нет. Прогресс хранится в браузере на этом устройстве. В другом
              браузере или в приватном окне тренировка начнётся с нуля.
            </p>
          </details>
          <details className="faq__item">
            <summary className="faq__question">
              Откуда карточки?
              <svg
                className="faq__icon icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </summary>
            <p className="faq__answer">
              Из курса по фронтенду: каждая колода — файл в папке{' '}
              <code className="faq__code">01_junior/cards</code>. Почти в каждой
              карточке есть ловушка — ошибка, которую на самом деле допустили,
              решая задачи курса.
            </p>
          </details>
          <details className="faq__item">
            <summary className="faq__question">
              Как исправить случайную оценку?
              <svg
                className="faq__icon icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </summary>
            <p className="faq__answer">
              Нажми «Назад» или Z. Прошлая карточка вернётся с открытым ответом,
              и её можно оценить заново.
            </p>
          </details>
          <details className="faq__item">
            <summary className="faq__question">
              Как начать заново?
              <svg
                className="faq__icon icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </summary>
            <p className="faq__answer">
              Внизу тренажёра есть кнопка «Сбросить прогресс». Нажми её два
              раза, и все карточки снова будут без оценки.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

export default Faq;
