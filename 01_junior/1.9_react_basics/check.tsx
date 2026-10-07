/*
  Проверка заданий — инструмент, а не материал курса.

  check('Задание 1', <Компонент />, 'ожидаемая разметка') рисует результат
  и сравнивает его HTML с ожидаемым посимвольно:
    ✓ — совпало;
    ✗ — под заданием причина и строки для сравнения.
  Разметка снимается дважды: если она меняется от вызова к вызову,
  компонент нечистый (demo 01, п. 5) — это тоже ✗.

  HTML снимает renderToStaticMarkup из react-dom/server: React рисует
  элемент в строку, а не на страницу. В этой строке атрибут — class, а не
  className, а самозакрывающиеся теги — без пробела: <br/>.
*/
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

type Snapshot = { html: string } | { error: string };

function snapshot(node: ReactNode): Snapshot {
  try {
    return { html: renderToStaticMarkup(node) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

// Причина ✗ и строки разметки для сравнения: [подпись, значение].
// null — проверка пройдена.
type Problem = { reason: string; rows: [string, string][] };

function findProblem(
  first: Snapshot,
  second: Snapshot,
  expected: string,
): Problem | null {
  if ('error' in first) {
    return { reason: `Ошибка при отрисовке: ${first.error}`, rows: [] };
  }
  const secondHtml = 'html' in second ? second.html : second.error;
  if (first.html !== secondHtml) {
    return {
      reason: 'Разметка меняется от вызова к вызову — компонент нечистый.',
      rows: [
        ['1-й вызов', first.html],
        ['2-й вызов', secondHtml],
      ],
    };
  }
  if (first.html !== expected) {
    return {
      reason: 'Разметка не совпала.',
      rows: [
        ['ожидается', expected],
        ['сейчас', first.html || '(пусто)'],
      ],
    };
  }
  return null;
}

export function check(title: string, node: ReactNode, expected: string) {
  const first = snapshot(node);
  const problem = findProblem(first, snapshot(node), expected);

  return (
    <section className={problem ? 'check check--fail' : 'check check--ok'}>
      <h2 className="check__title">
        {problem ? '✗' : '✓'} {title}
      </h2>
      {/* Рисуем результат, только если он есть. Упавшую отрисовку на
          странице не повторяем: ошибка погасила бы весь файл */}
      {'html' in first && first.html !== '' && (
        <div className="check__result">{node}</div>
      )}
      {problem && <p className="check__reason">{problem.reason}</p>}
      {problem && problem.rows.length > 0 && (
        <dl className="check__diff">
          {problem.rows.map(([label, value]) => (
            <div className="check__row" key={label}>
              <dt className="check__label">{label}</dt>
              <dd className="check__value">
                <code className="check__code">{value}</code>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
