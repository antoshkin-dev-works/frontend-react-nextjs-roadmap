/*
  Проверка заданий — инструмент, а не материал курса.

  check('Задание 1', <Компонент />, 'ожидаемая разметка') рисует результат
  и сравнивает его HTML с ожидаемым посимвольно:
    ✓ — совпало;
    ✗ — под заданием причина и строки для сравнения.
  Разметка снимается дважды: если она меняется от вызова к вызову,
  компонент нечистый (Блок 1.9, demo 01, п. 5) — это тоже ✗.

  HTML снимает renderToStaticMarkup из react-dom/server: React рисует
  элемент в строку, а не на страницу. В этой строке атрибут — class, а не
  className, а самозакрывающиеся теги — без пробела: <br/>.

  checkActions('Задание 1', <Компонент />, действия, 'ожидаемая разметка')
  — для state (Блок 1.9, тема 05): рисует компонент в невидимый блок, выполняет
  действия по порядку и сравнивает разметку после них. Действия:
    { click: 'текст кнопки' }               — клик по кнопке; у кнопки
                                              с aria-label — по нему
                                              (так у «+1» в строках
                                              списка разные имена);
    { type: 'текст', into: 'подпись поля' } — ввод в поле внутри <label>,
                                              подпись которого так
                                              начинается.
  Сценарий прогоняется дважды, каждый раз с нуля: если второй прогон дал
  другую разметку, компонент или обработчик меняет данные снаружи — ✗.
  Здесь HTML снимает браузер (innerHTML): <input> записан без /.
*/
import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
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

function Report({
  title,
  node,
  showNode,
  steps,
  problem,
}: {
  title: string;
  node: ReactNode;
  showNode: boolean;
  steps?: string;
  problem: Problem | null;
}) {
  return (
    <section className={problem ? 'check check--fail' : 'check check--ok'}>
      <h2 className="check__title">
        {problem ? '✗' : '✓'} {title}
      </h2>
      {steps && <p className="check__steps">Проверка: {steps}</p>}
      {/* Рисуем результат, только если он есть. Упавшую отрисовку на
          странице не повторяем: ошибка погасила бы весь файл */}
      {showNode && <div className="check__result">{node}</div>}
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

export function check(title: string, node: ReactNode, expected: string) {
  const first = snapshot(node);
  const problem = findProblem(first, snapshot(node), expected);

  return (
    <Report
      title={title}
      node={node}
      showNode={'html' in first && first.html !== ''}
      problem={problem}
    />
  );
}

// ---------- checkActions: проверка с кликами и вводом ----------

export type Action = { click: string } | { type: string; into: string };

// rendered: false — компонент упал; на странице его тогда не рисуем
type Run =
  { before: string; after: string } | { error: string; rendered: boolean };

const describe = (action: Action): string =>
  'click' in action
    ? `клик «${action.click}»`
    : `ввод «${action.type}» в поле «${action.into}»`;

// Имя кнопки — как у скринридера: aria-label заменяет текст
function findButton(container: HTMLElement, name: string) {
  return Array.from(container.querySelectorAll('button')).find(
    (button) =>
      (button.getAttribute('aria-label') ?? button.textContent) === name,
  );
}

function findInput(container: HTMLElement, label: string) {
  const found = Array.from(container.querySelectorAll('label')).find(
    (element) => element.textContent?.startsWith(label),
  );
  return found?.querySelector('input') ?? null;
}

// React замечает ввод, только если value поменял «родной» сеттер браузера
// и пришло событие input (его React слушает для onChange)
function typeInto(input: HTMLInputElement, text: string) {
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set;
  setValue?.call(input, text);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// Один прогон с нуля: свой корень React в блоке вне страницы. flushSync —
// чтобы React применил обновление сразу, до следующей строки.
function run(node: ReactNode, actions: Action[]): Run {
  const container = document.createElement('div');
  const errors: unknown[] = [];
  const root = createRoot(container, {
    onUncaughtError: (error) => errors.push(error),
  });
  const renderError = (): Run | null =>
    errors.length > 0
      ? {
          error: `Ошибка при отрисовке: ${messageOf(errors[0])}`,
          rendered: false,
        }
      : null;

  try {
    flushSync(() => root.render(<StrictMode>{node}</StrictMode>));
    const failed = renderError();
    if (failed) return failed;
    const before = container.innerHTML;

    for (const action of actions) {
      if ('click' in action) {
        const button = findButton(container, action.click);
        if (!button) {
          return { error: `Нет кнопки «${action.click}».`, rendered: true };
        }
        flushSync(() => button.click());
      } else {
        const input = findInput(container, action.into);
        if (!input) {
          return { error: `Нет поля «${action.into}».`, rendered: true };
        }
        flushSync(() => typeInto(input, action.type));
      }
      const failedAfter = renderError();
      if (failedAfter) return failedAfter;
    }
    return { before, after: container.innerHTML };
  } catch (error) {
    return { error: messageOf(error), rendered: false };
  } finally {
    root.unmount();
  }
}

function findRunProblem(
  first: Run,
  second: Run,
  expected: string,
): Problem | null {
  if ('error' in first) return { reason: first.error, rows: [] };
  if ('error' in second) return { reason: second.error, rows: [] };
  if (first.before !== second.before || first.after !== second.after) {
    const stage = first.before !== second.before ? 'до действий' : 'после';
    return {
      reason:
        'Второй прогон дал другую разметку: компонент или обработчик ' +
        'меняет данные снаружи.',
      rows: [
        [
          `1-й прогон, ${stage}`,
          stage === 'после' ? first.after : first.before,
        ],
        [
          `2-й прогон, ${stage}`,
          stage === 'после' ? second.after : second.before,
        ],
      ],
    };
  }
  if (first.after !== expected) {
    return {
      reason: 'Разметка после действий не совпала.',
      rows: [
        ['ожидается', expected],
        ['сейчас', first.after || '(пусто)'],
      ],
    };
  }
  return null;
}

export function checkActions(
  title: string,
  node: ReactNode,
  actions: Action[],
  expected: string,
) {
  const first = run(node, actions);
  const problem = findRunProblem(first, run(node, actions), expected);

  return (
    <Report
      title={title}
      node={node}
      showNode={!('error' in first) || first.rendered}
      steps={actions.map(describe).join(', ')}
      problem={problem}
    />
  );
}
