import './Anatomy.css';

const parts = [
  {
    num: '01',
    name: 'Вопрос',
    note: 'Код, который надо прочитать и предсказать.',
  },
  { num: '02', name: 'Вывод', note: 'Точный результат, без «примерно».' },
  {
    num: '03',
    name: 'Схема',
    note: 'Механизм, нарисованный символами.',
  },
  { num: '04', name: 'Суть', note: 'Почему всё работает именно так.' },
  {
    num: '05',
    name: 'Ловушка',
    note: 'Ошибка, которая встречается в задачах.',
  },
  { num: '06', name: 'Запомнить', note: 'Правило в одну строку.' },
];

const scheme = `var — одна переменная на весь цикл:
() => i ─┐
() => i ─┼──► i   (после цикла i = 3)
() => i ─┘

let — новая переменная на каждой итерации:
() => j ──► j = 0
() => j ──► j = 1
() => j ──► j = 2`;

function PartLabel({ num, children }: { num: string; children: string }) {
  return (
    <div className="anatomy__label">
      <span className="anatomy__label-num" aria-hidden="true">
        {num}
      </span>
      <span className="anatomy__label-text">{children}</span>
    </div>
  );
}

function Anatomy() {
  return (
    <section className="anatomy section" id="card" aria-labelledby="card-title">
      <div className="anatomy__wrapper container">
        <div className="section__head">
          <div className="section__meta">
            <span className="section__index">02</span>
            <span className="section__label">разбор</span>
          </div>
          <div className="section__header">
            <h2 className="section__title" id="card-title">
              Из чего состоит разбор
            </h2>
            <p className="section__lead">
              Все карточки устроены одинаково. Вот карточка про замыкание в
              цикле, разложенная по частям.
            </p>
          </div>
        </div>

        <div className="anatomy__layout">
          <div className="anatomy__parts">
            <ol className="anatomy__list">
              {parts.map((part) => (
                <li className="anatomy__item" key={part.num}>
                  <span className="anatomy__num" aria-hidden="true">
                    {part.num}
                  </span>
                  <h3 className="anatomy__name">{part.name}</h3>
                  <p className="anatomy__note">{part.note}</p>
                </li>
              ))}
            </ol>
            <p className="anatomy__summary">
              Шесть частей — <mark>в каждой из 59 карточек</mark>. Разбор всегда
              открывается после твоей попытки.
            </p>
          </div>

          <article className="anatomy__card">
            <div className="anatomy__card-top">
              <span>Образец разбора · замыкание в цикле</span>
              <span>6 частей · 1 задача</span>
            </div>
            <h3 className="anatomy__card-title">
              Почему два массива выводятся по-разному
            </h3>

            <div className="anatomy__block anatomy__block--question">
              <PartLabel num="01">вопрос</PartLabel>
              <p className="anatomy__text">
                Что выведут обе строки и почему по-разному?
              </p>
              <pre className="anatomy__code">
                <code>{`const withVar = [];
for (var i = 0; i < 3; i += 1)
  withVar.push(() => i);
const withLet = [];
for (let j = 0; j < 3; j += 1)
  withLet.push(() => j);
console.log(withVar.map((fn) => fn()));
console.log(withLet.map((fn) => fn()));`}</code>
              </pre>
            </div>

            <div className="anatomy__columns">
              <div className="anatomy__column">
                <div className="anatomy__block anatomy__block--output">
                  <PartLabel num="02">вывод</PartLabel>
                  <p className="anatomy__output-row">
                    <span className="anatomy__out-key">withVar</span>
                    <span className="anatomy__out-value">[ 3, 3, 3 ]</span>
                  </p>
                  <p className="anatomy__output-row">
                    <span className="anatomy__out-key">withLet</span>
                    <span className="anatomy__out-value anatomy__out-value--hl">
                      [ 0, 1, 2 ]
                    </span>
                  </p>
                  <p className="anatomy__text">
                    Порядок строк — как в коде: сначала withVar, затем withLet.
                  </p>
                </div>
                <div className="anatomy__block anatomy__block--gist">
                  <PartLabel num="04">суть</PartLabel>
                  <p className="anatomy__text">
                    Замыкание всегда ссылается на переменную, а не копирует её
                    значение — и с <code className="anatomy__inline">var</code>,
                    и с <code className="anatomy__inline">let</code>. Область
                    видимости <code className="anatomy__inline">var</code> —
                    функция, а не блок цикла, поэтому{' '}
                    <code className="anatomy__inline">i</code> одна на весь
                    цикл, а <code className="anatomy__inline">let</code> создаёт
                    новую <code className="anatomy__inline">j</code> на каждой
                    итерации.
                  </p>
                </div>
              </div>

              <div className="anatomy__column">
                <div className="anatomy__block anatomy__block--scheme">
                  <PartLabel num="03">схема</PartLabel>
                  <pre className="anatomy__scheme">
                    <code>{scheme}</code>
                  </pre>
                </div>
                <div className="anatomy__block anatomy__block--trap">
                  <PartLabel num="05">ловушка</PartLabel>
                  <p className="anatomy__text">
                    Второй массив сначала был{' '}
                    <code className="anatomy__inline">[1, 2, 3]</code>: причину
                    объясняли{' '}
                    <span className="anatomy__highlight">
                      «протеканием var в глобальную область»
                    </span>
                    , а разницу — тем, на что ссылается замыкание. Ошибка не в
                    области видимости, а в том, что замыкание держит переменную.
                  </p>
                </div>
              </div>
            </div>

            <div className="anatomy__remember">
              <span className="anatomy__remember-label">06 · запомнить</span>
              <p className="anatomy__remember-text">
                замыкание держит переменную:{' '}
                <code className="anatomy__remember-code">var</code> — одна на
                цикл, <code className="anatomy__remember-code">let</code> — своя
                на каждую итерацию.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default Anatomy;
