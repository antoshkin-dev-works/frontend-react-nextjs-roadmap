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
                                              начинается; поле — <input>
                                              или <textarea>;
    { choose: 'value', into: 'подпись' }    — выбор пункта <select>;
    { toggle: 'подпись' }                   — клик по флажку;
    { enter: 'подпись поля' }               — Enter в поле: отправляет
                                              форму поля; поля вне формы
                                              Enter не отправляет;
    { blur: 'подпись поля' }                — уход с поля (Tab или щелчок
                                              мимо): срабатывает onBlur;
    { reload: true }                      — перезагрузка: компонент
                                              убирают и рисуют заново,
                                              localStorage остаётся.
  Сценарий прогоняется дважды, каждый раз с нуля: если второй прогон дал
  другую разметку, компонент или обработчик меняет данные снаружи — ✗.
  localStorage на время прогона пустой, а после прогона в нём снова то,
  что было: записи компонента в проверке не попадают на стенд и в
  следующий прогон.
  Клик по кнопке type="submit" тоже отправляет форму. Форма вне страницы
  сама не отправляется, поэтому отправку проверка делает сама: посылает
  событие submit. Если обработчик не вызвал e.preventDefault(), это ✗:
  браузер перезагрузил бы страницу. Как и браузер, перед отправкой
  проверка смотрит required и type="email" (тема 03): не прошли, а у формы
  нет noValidate — форма не отправляется, onSubmit не вызывается.
  Здесь HTML снимает браузер (innerHTML): <input> записан без /. Порядок
  атрибутов внутри тега не важен: React ставит их не в порядке JSX, поэтому
  перед сравнением они сортируются по имени. Положение
  флажка и выбранный пункт в HTML сами не меняются, поэтому перед снимком
  проверка переносит их в атрибуты checked и selected: в снимке видно, что
  поле показывает на самом деле.
  Разметка снимается сразу после клика — первый кадр: эффекты уже
  отработали, но state, который эффект поменял через setX после этой
  отрисовки, в снимок ещё не попал (он проявится только после следующего
  действия). Если «сейчас» отстаёт от стенда — этот state задаёт эффект.

  Для эффектов (Блок 1.10) — ещё две проверки. Обе рисуют компонент в
  StrictMode, как просмотрщик, выполняют действия, а в конце убирают
  компонент со страницы (unmount):
    checkTitle('Задание 1', <Компонент />, действия, 'заголовок')
      — заголовок вкладки после действий; перед прогоном — «Магазин»;
    checkLog('Задание 1', <Компонент />, действия, ['строка', …])
      — журнал прогона по порядку: строки log('…') из компонента, метки
        «— клик «…» —» и «— уход со страницы —» и вызовы setInterval /
        clearInterval (clearInterval — только для запущенного таймера).
        С { hidden: true } ни компонент, ни журнал не показываются —
        для заданий «запишите, что будет в журнале».
  log('…') — для заданий вместо console.log: во время проверки строка идёт
  в журнал, на странице — в консоль.

  Для ref на DOM-элемент (тема 03) — checkFocus('Задание 1', <Компонент />,
  действия, 'подпись поля'): в какое поле встал курсор после действий.
  Компонент нарисован вне страницы, поэтому настоящего фокуса нет: на время
  прогона focus() не ставит курсор, а запоминает подпись поля (<label>), у
  которого его вызвали. Считается последний вызов. Если искать поле по
  документу (getElementById), поле компонента в проверке не найдётся.
*/
import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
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

export type Action =
  | { click: string }
  | { type: string; into: string }
  | { choose: string; into: string }
  | { toggle: string }
  | { enter: string }
  | { blur: string }
  | { reload: true };

// rendered: false — компонент упал; на странице его тогда не рисуем.
// title — заголовок вкладки после действий (для checkTitle)
type Run =
  | { before: string; after: string; title: string }
  | { error: string; rendered: boolean };

const describe = (action: Action): string => {
  if ('click' in action) return `клик «${action.click}»`;
  if ('reload' in action) return 'перезагрузка';
  if ('choose' in action) {
    return `выбор «${action.choose}» в поле «${action.into}»`;
  }
  if ('toggle' in action) return `флажок «${action.toggle}»`;
  if ('enter' in action) return `Enter в поле «${action.enter}»`;
  if ('blur' in action) return `уход с поля «${action.blur}»`;
  return `ввод «${action.type}» в поле «${action.into}»`;
};

// Журнал checkLog: пока идёт его прогон — массив строк, иначе null
let journal: string[] | null = null;

export function log(message: string) {
  if (journal) journal.push(message);
  else console.log(message);
}

const mark = (text: string) => journal?.push(`— ${text} —`);

// Имя кнопки — как у скринридера: aria-label заменяет текст
function findButton(container: HTMLElement, name: string) {
  return Array.from(container.querySelectorAll('button')).find(
    (button) =>
      (button.getAttribute('aria-label') ?? button.textContent) === name,
  );
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function findField(container: HTMLElement, label: string) {
  const found = Array.from(container.querySelectorAll('label')).find(
    (element) => element.textContent?.startsWith(label),
  );
  return found?.querySelector<Field>('input, select, textarea') ?? null;
}

// React замечает ввод, только если value поменял «родной» сеттер браузера
// и пришло событие: input — для поля и textarea, change — для select
function setFieldValue(field: Field, text: string) {
  const proto =
    field instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : field instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(field, text);
  const eventName = field instanceof HTMLSelectElement ? 'change' : 'input';
  field.dispatchEvent(new Event(eventName, { bubbles: true }));
}

// Отправка формы вне страницы. Возвращает причину ✗ или null.
// checkValidity — проверка браузера (required, type="email"): как при
// настоящей отправке, непрошедшая форма без noValidate не отправляется.
// Подсказку у поля браузер вне страницы не рисует.
function submitForm(form: HTMLFormElement): string | null {
  if (!form.noValidate && !form.checkValidity()) return null;
  const event = new Event('submit', { bubbles: true, cancelable: true });
  flushSync(() => form.dispatchEvent(event));
  return event.defaultPrevented
    ? null
    : 'Форма отправлена без e.preventDefault(): браузер перезагрузил бы страницу.';
}

// Снимок разметки: положение флажков и выбранный пункт — в атрибутах
function htmlOf(container: HTMLElement): string {
  container
    .querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
    .forEach((box) => box.toggleAttribute('checked', box.checked));
  container
    .querySelectorAll('option')
    .forEach((option) => option.toggleAttribute('selected', option.selected));
  return container.innerHTML;
}

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// localStorage прогона: перед ним — запомнить всё и очистить, после —
// очистить и вернуть запомненное
function takeStorage(): [string, string][] {
  const saved = Object.keys(localStorage).map((key): [string, string] => [
    key,
    localStorage.getItem(key) ?? '',
  ]);
  localStorage.clear();
  return saved;
}

function restoreStorage(saved: [string, string][]) {
  localStorage.clear();
  for (const [key, value] of saved) localStorage.setItem(key, value);
}

// Один прогон с нуля: свой корень React в блоке вне страницы. flushSync —
// чтобы React применил обновление сразу, до следующей строки.
function run(node: ReactNode, actions: Action[]): Run {
  const container = document.createElement('div');
  const errors: unknown[] = [];
  const saved = takeStorage();
  const createRun = () =>
    createRoot(container, {
      onUncaughtError: (error) => errors.push(error),
    });
  const draw = (target: Root) =>
    flushSync(() => target.render(<StrictMode>{node}</StrictMode>));
  let root = createRun();
  const renderError = (): Run | null =>
    errors.length > 0
      ? {
          error: `Ошибка при отрисовке: ${messageOf(errors[0])}`,
          rendered: false,
        }
      : null;

  try {
    draw(root);
    const failed = renderError();
    if (failed) return failed;
    const before = htmlOf(container);

    for (const action of actions) {
      mark(describe(action));
      if ('click' in action) {
        const button = findButton(container, action.click);
        if (!button) {
          return { error: `Нет кнопки «${action.click}».`, rendered: true };
        }
        const form = button.type === 'submit' ? button.form : null;
        // Форму вне страницы браузер не отправит и напишет об этом в
        // консоль: его действие отменяем, отправляет submitForm
        if (form) {
          button.addEventListener('click', (e) => e.preventDefault(), {
            once: true,
          });
        }
        flushSync(() => button.click());
        const notPrevented = form && submitForm(form);
        if (notPrevented) return { error: notPrevented, rendered: true };
      } else if ('reload' in action) {
        // Как перезагрузка страницы: state пропадает, localStorage — нет
        root.unmount();
        root = createRun();
        draw(root);
      } else if ('toggle' in action) {
        const box = findField(container, action.toggle);
        if (!(box instanceof HTMLInputElement)) {
          return { error: `Нет флажка «${action.toggle}».`, rendered: true };
        }
        flushSync(() => box.click());
      } else if ('enter' in action) {
        const field = findField(container, action.enter);
        if (!field) {
          return { error: `Нет поля «${action.enter}».`, rendered: true };
        }
        const notPrevented = field.form && submitForm(field.form);
        if (notPrevented) return { error: notPrevented, rendered: true };
      } else if ('blur' in action) {
        const field = findField(container, action.blur);
        if (!field) {
          return { error: `Нет поля «${action.blur}».`, rendered: true };
        }
        // onBlur в React слушает событие focusout: оно всплывает до корня
        flushSync(() =>
          field.dispatchEvent(new FocusEvent('focusout', { bubbles: true })),
        );
      } else {
        const field = findField(container, action.into);
        if (!field) {
          return { error: `Нет поля «${action.into}».`, rendered: true };
        }
        const text = 'choose' in action ? action.choose : action.type;
        flushSync(() => setFieldValue(field, text));
      }
      const failedAfter = renderError();
      if (failedAfter) return failedAfter;
    }
    return { before, after: htmlOf(container), title: document.title };
  } catch (error) {
    return { error: messageOf(error), rendered: false };
  } finally {
    mark('уход со страницы');
    root.unmount();
    restoreStorage(saved);
  }
}

// Порядок атрибутов в innerHTML — порядок, в котором React их поставил:
// атрибут, появившийся после первой отрисовки, дописывается в конец, а
// type и value у <input> React ставит последними. От JSX это не зависит,
// поэтому перед сравнением атрибуты каждого тега сортируются по имени.
function sortAttributes(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  template.content.querySelectorAll('*').forEach((element) => {
    const attributes = Array.from(element.attributes)
      .map((attribute): [string, string] => [attribute.name, attribute.value])
      .sort(([a], [b]) => (a < b ? -1 : 1));
    for (const [name] of attributes) element.removeAttribute(name);
    for (const [name, value] of attributes) element.setAttribute(name, value);
  });
  return template.innerHTML;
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
  const expectedSorted = sortAttributes(expected);
  const afterSorted = sortAttributes(first.after);
  if (afterSorted !== expectedSorted) {
    return {
      reason: 'Разметка после действий не совпала.',
      rows: [
        ['ожидается', expectedSorted],
        ['сейчас', afterSorted || '(пусто)'],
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

// ---------- checkTitle и checkLog: проверки эффектов ----------

const showRun = (result: Run): boolean =>
  !('error' in result) || result.rendered;

export function checkTitle(
  title: string,
  node: ReactNode,
  actions: Action[],
  expected: string,
) {
  document.title = 'Магазин';
  const result = run(node, actions);
  let problem: Problem | null = null;
  if ('error' in result) {
    problem = { reason: result.error, rows: [] };
  } else if (result.title !== expected) {
    problem = {
      reason: 'Заголовок вкладки после действий не совпал.',
      rows: [
        ['ожидается', expected],
        ['сейчас', result.title],
      ],
    };
  }

  return (
    <Report
      title={title}
      node={node}
      showNode={showRun(result)}
      steps={actions.map(describe).join(', ')}
      problem={problem}
    />
  );
}

type SetIntervalFn = (handler: TimerHandler, timeout?: number) => number;
type ClearIntervalFn = (id?: number) => void;

// Пока идёт прогон checkLog, setInterval и clearInterval пишут в журнал,
// что их вызвали: так видно, остановлен ли таймер на самом деле. Настоящие
// функции браузера возвращаются на место в finally. Типы таймеров у
// браузера и у Node расходятся (у Node — объект Timeout), поэтому подмена
// — через приведение к узким типам выше.
function recordJournal(callback: () => Run): { result: Run; lines: string[] } {
  const lines: string[] = [];
  const active = new Set<number>();
  const originalSet = window.setInterval;
  const originalClear = window.clearInterval;
  const realSet = originalSet.bind(window) as unknown as SetIntervalFn;
  const realClear = originalClear.bind(window) as unknown as ClearIntervalFn;
  const recordingSet: SetIntervalFn = (handler, timeout) => {
    const id = realSet(handler, timeout);
    active.add(id);
    lines.push('setInterval');
    return id;
  };
  const recordingClear: ClearIntervalFn = (id) => {
    if (id !== undefined && active.delete(id)) lines.push('clearInterval');
    realClear(id);
  };
  window.setInterval = recordingSet as unknown as typeof window.setInterval;
  window.clearInterval =
    recordingClear as unknown as typeof window.clearInterval;
  journal = lines;
  try {
    return { result: callback(), lines };
  } finally {
    journal = null;
    window.setInterval = originalSet;
    window.clearInterval = originalClear;
  }
}

const formatLines = (lines: string[]): string =>
  lines.length > 0 ? lines.join('\n') : '(пусто)';

// Для { hidden: true }: сколько строк ответа совпало с начала журнала
function hiddenReason(lines: string[], expected: string[]): string {
  let same = 0;
  while (same < expected.length && lines[same] === expected[same]) same++;
  return (
    `Журнал не совпал с ответом. Совпало строк с начала: ${same} из ` +
    `${expected.length}; в журнале строк — ${lines.length}.`
  );
}

export function checkLog(
  title: string,
  node: ReactNode,
  actions: Action[],
  expected: string[],
  options: { hidden?: boolean } = {},
) {
  const { result, lines } = recordJournal(() => run(node, actions));
  const same =
    lines.length === expected.length &&
    lines.every((line, i) => line === expected[i]);
  let problem: Problem | null = null;
  if ('error' in result) {
    problem = { reason: result.error, rows: [] };
  } else if (!same) {
    problem = options.hidden
      ? { reason: hiddenReason(lines, expected), rows: [] }
      : {
          reason: 'Журнал не совпал.',
          rows: [
            ['ожидается', formatLines(expected)],
            ['сейчас', formatLines(lines)],
          ],
        };
  }

  return (
    <Report
      title={title}
      node={node}
      showNode={!options.hidden && showRun(result)}
      steps={[...actions.map(describe), 'уход со страницы'].join(', ')}
      problem={problem}
    />
  );
}

// ---------- checkFocus: проверка ref на DOM-элемент ----------

// label — подпись поля, у которого вызвали focus(); onPage — поле было на
// странице, а не в компоненте проверки (тот нарисован вне страницы)
interface FocusCall {
  label: string;
  onPage: boolean;
}

// Пока идёт прогон, focus() только записывает, у какого поля его вызвали.
// Настоящий метод возвращается на место в finally.
function recordFocus(callback: () => Run): {
  result: Run;
  calls: FocusCall[];
} {
  const calls: FocusCall[] = [];
  const originalFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (this: HTMLElement) {
    calls.push({
      label: this.closest('label')?.textContent?.trim() || '(без подписи)',
      onPage: document.body.contains(this),
    });
  };
  try {
    return { result: callback(), calls };
  } finally {
    HTMLElement.prototype.focus = originalFocus;
  }
}

export function checkFocus(
  title: string,
  node: ReactNode,
  actions: Action[],
  label: string,
) {
  const { result, calls } = recordFocus(() => run(node, actions));
  const last = calls.at(-1);
  let problem: Problem | null = null;
  if ('error' in result) {
    problem = { reason: result.error, rows: [] };
  } else if (!last || last.onPage) {
    problem = {
      reason:
        'focus() у поля этого компонента не вызывали. Поиск по документу ' +
        '(getElementById) поле не найдёт: проверка рисует компонент вне ' +
        'страницы.',
      rows: [],
    };
  } else if (!last.label.startsWith(label)) {
    problem = {
      reason: 'Курсор встал не в то поле.',
      rows: [
        ['ожидается', label],
        ['сейчас', last.label],
      ],
    };
  }

  return (
    <Report
      title={title}
      node={node}
      showNode={showRun(result)}
      steps={actions.map(describe).join(', ')}
      problem={problem}
    />
  );
}
