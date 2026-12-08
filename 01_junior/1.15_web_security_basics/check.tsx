/*
  Проверка заданий — инструмент, а не материал курса.

  Здесь проверяется не картинка, а то, как данные попали в разметку,
  поэтому HTML посимвольно не сравнивается. Проверка рисует компонент вне
  страницы и отдаёт готовую разметку своей функции-условию.

  checkRender('Задание 1', <Компонент />, (root) => причина | null)
    — рисует компонент в невидимый контейнер в StrictMode, как просмотрщик,
      и вызывает условие с корнем разметки: null — ✓, строка — причина ✗.
      Условие смотрит на DOM: есть ли элемент, что в тексте.

  checkCalls('Задание 3', safeHref, [{ input, expected }, …])
    — вызывает функцию на каждом аргументе и сверяет результат; строки
      таблицей под заданием: аргумент, ожидается, сейчас.

  Компонент рисуется дважды — в проверке и в отчёте на странице: то, что
  видит проверка, должно быть видно и менти.
*/
import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// Возвращает причину ✗ или null. Компонент рисуется вне страницы и
// удаляется после проверки: ref'ы и id страницы на него не действуют.
function inspect(
  node: ReactNode,
  verify: (root: HTMLElement) => string | null,
): string | null {
  const container = document.createElement('div');
  const errors: unknown[] = [];
  const root = createRoot(container, {
    onUncaughtError: (error) => errors.push(error),
  });

  try {
    flushSync(() => root.render(<StrictMode>{node}</StrictMode>));
    if (errors.length > 0) {
      return `Ошибка при отрисовке: ${messageOf(errors[0])}`;
    }
    return verify(container);
  } catch (error) {
    return `Ошибка при отрисовке: ${messageOf(error)}`;
  } finally {
    root.unmount();
  }
}

type ReportProps = {
  title: string;
  problem: string | null;
  children?: ReactNode;
};

function Report({ title, problem, children }: ReportProps) {
  return (
    <section className={problem ? 'check check--fail' : 'check check--ok'}>
      <h2 className="check__title">
        {problem ? '✗' : '✓'} {title}
      </h2>
      {problem && <p className="check__reason">{problem}</p>}
      {children}
    </section>
  );
}

export function checkRender(
  title: string,
  node: ReactNode,
  verify: (root: HTMLElement) => string | null,
) {
  const problem = inspect(node, verify);

  return (
    <Report title={title} problem={problem}>
      <div className="check__result">{node}</div>
    </Report>
  );
}

export type CallCase = { input: string; expected: string | null };

// null печатается как «null»: так выглядит и значение в коде
const show = (value: string | null): string =>
  value === null ? 'null' : `«${value}»`;

export function checkCalls(
  title: string,
  actual: (input: string) => string | null,
  cases: CallCase[],
) {
  const rows = cases.map((item) => {
    let got: string | null;
    try {
      got = actual(item.input);
    } catch (error) {
      got = `ошибка: ${messageOf(error)}`;
    }
    return { ...item, got, ok: got === item.expected };
  });
  const failed = rows.filter((row) => !row.ok);
  const problem =
    failed.length === 0
      ? null
      : `Не совпало строк: ${failed.length} из ${rows.length}.`;

  return (
    <Report title={title} problem={problem}>
      <dl className="check__diff">
        {rows.map((row) => (
          <div className="check__row" key={row.input}>
            <dt className="check__label">
              {row.ok ? '✓' : '✗'} {show(row.input)}
            </dt>
            <dd className="check__value">
              <code className="check__code">
                ожидается {show(row.expected)} · сейчас {show(row.got)}
              </code>
            </dd>
          </div>
        ))}
      </dl>
    </Report>
  );
}
