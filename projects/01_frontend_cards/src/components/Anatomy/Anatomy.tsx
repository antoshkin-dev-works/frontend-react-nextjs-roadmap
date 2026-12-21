import './Anatomy.css';

function Anatomy() {
  return (
    <section className="anatomy section" id="card" aria-labelledby="card-title">
      <div className="anatomy__wrapper container">
        <div className="section__header">
          <h2 className="section__title" id="card-title">
            Из чего состоит разбор
          </h2>
          <p className="section__lead">
            Все карточки устроены одинаково. Вот карточка про замыкание в цикле,
            разложенная по частям.
          </p>
        </div>
        <ol className="anatomy__card">
          <li className="anatomy__part">
            <div className="anatomy__label">
              <h3 className="anatomy__name">Вопрос</h3>
              <p className="anatomy__note">
                Код, который надо прочитать и предсказать.
              </p>
            </div>
            <div className="anatomy__example markdown">
              <p>Что выведут обе строки и почему по-разному?</p>
              <pre>
                <code>{`const withVar = [];
for (var i = 0; i < 3; i += 1) withVar.push(() => i);

const withLet = [];
for (let j = 0; j < 3; j += 1) withLet.push(() => j);

console.log(withVar.map((fn) => fn()));
console.log(withLet.map((fn) => fn()));`}</code>
              </pre>
            </div>
          </li>
          <li className="anatomy__part">
            <div className="anatomy__label">
              <h3 className="anatomy__name">Вывод</h3>
              <p className="anatomy__note">Точный результат, без «примерно».</p>
            </div>
            <div className="anatomy__example markdown">
              <p>
                <code>[ 3, 3, 3 ]</code> и <code>[ 0, 1, 2 ]</code>
              </p>
            </div>
          </li>
          <li className="anatomy__part">
            <div className="anatomy__label">
              <h3 className="anatomy__name">Схема</h3>
              <p className="anatomy__note">Механизм, нарисованный символами.</p>
            </div>
            <div className="anatomy__example markdown">
              <pre>
                <code>{`var — одна переменная на весь цикл:
  () => i ─┐
  () => i ─┼──► i   (после цикла i = 3)
  () => i ─┘

let — новая переменная на каждой итерации:
  () => j ──► j = 0
  () => j ──► j = 1
  () => j ──► j = 2`}</code>
              </pre>
            </div>
          </li>
          <li className="anatomy__part">
            <div className="anatomy__label">
              <h3 className="anatomy__name">Суть</h3>
              <p className="anatomy__note">Почему всё работает именно так.</p>
            </div>
            <div className="anatomy__example markdown">
              <p>
                Замыкание всегда ссылается на переменную, а не копирует её
                значение — и с <code>var</code>, и с <code>let</code>. Разница в
                том, сколько переменных существует. Область видимости{' '}
                <code>var</code> — функция, а не блок цикла, поэтому{' '}
                <code>i</code> одна на весь цикл. <code>let</code> создаёт новую{' '}
                <code>j</code> на каждой итерации.
              </p>
            </div>
          </li>
          <li className="anatomy__part">
            <div className="anatomy__label">
              <h3 className="anatomy__name">Ловушка</h3>
              <p className="anatomy__note">
                Настоящая ошибка из задач курса. Есть почти в каждой карточке.
              </p>
            </div>
            <div className="anatomy__example markdown">
              <p>
                Второй массив сначала был <code>[1, 2, 3]</code>; причину
                объяснял «протеканием <code>var</code> в глобальную область», а
                разницу — тем, на что ссылается замыкание.
              </p>
            </div>
          </li>
          <li className="anatomy__part">
            <div className="anatomy__label">
              <h3 className="anatomy__name">Запомнить</h3>
              <p className="anatomy__note">
                Правило в одну строку. Его и уносишь с собой.
              </p>
            </div>
            <div className="anatomy__example markdown">
              <p className="anatomy__remember">
                Замыкание держит переменную; <code>var</code> — одна на цикл,{' '}
                <code>let</code> — своя на каждую итерацию.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}

export default Anatomy;
