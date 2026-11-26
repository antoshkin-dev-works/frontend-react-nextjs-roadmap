/*
  Проверка заданий — инструмент, а не материал курса.

  checkRoutes('Задание 1', <Компонент />, ['Корзина'], { path: '/cart', text: 'Корзина: 1 товар' })
  рисует компонент в блоке вне страницы, кликает по ссылкам и кнопкам с
  такими подписями и после каждого действия снимает:
    path   — путь из строки «Текущий путь: …» / «Текущий адрес: …»;
    query  — часть адреса после «?» в той же строке («?category=decor»);
    text   — подпись экрана (<p class="lab__page">);
    active — пункты меню с aria-current="page" (NavLink ставит сам);
    navs   — сколько в компоненте <nav>: меню нарисовано один раз?
  Ожидание — такой же объект. Если ожиданий несколько, они сверяются по
  шагам: первое — до кликов, второе — после первого клика и так далее.

  Переход роутера применяется не в момент клика: React Router ставит его
  переходом React (transition), и новый экран появляется следующим кадром.
  Поэтому проверка после клика ждёт, пока строка адреса изменится (не
  дольше 400 мс), и только потом снимает шаг — путь и query в нём.

  Клик по обычной <a href> — отдельный ✗: браузер перезагрузил бы
  страницу. Проверка отменяет такой переход, чтобы он не увёл стенд, и
  пишет, что внутри приложения нужен <Link>. У <Link> React Router сам
  отменяет переход и меняет путь — поэтому по event.defaultPrevented
  видно, кто обработал клик. Кнопки кликаются как есть.

  Сценарий прогоняется дважды, каждый раз с нуля: если шаги разошлись,
  компонент или обработчик меняет данные снаружи.
*/
import { StrictMode, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

export type Expect = {
  path?: string;
  query?: string;
  text?: string;
  active?: string;
  navs?: number;
};

type Step = {
  path: string;
  query: string;
  text: string;
  active: string;
  navs: number;
};

type Run = { steps: Step[]; error: string | null };

const ADDRESS_LINE = /Текущий (?:путь|адрес): (\S*)/;
const NO_ADDRESS = '(нет строки «Текущий путь» или «Текущий адрес»)';
const NO_PAGE = '(нет экрана)';

// Ожидание кадра: по столько миллисекунд проверка спит между снимками,
// и не дольше STEP_TIMEOUT — на один переход.
const TICK = 10;
const STEP_TIMEOUT = 400;

const pause = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// Адрес из строки компонента целиком: путь и query вместе
function addressOf(container: HTMLElement): string {
  return ADDRESS_LINE.exec(container.textContent ?? '')?.[1] ?? NO_ADDRESS;
}

function stepOf(container: HTMLElement): Step {
  const page = container.querySelector('.lab__page');
  const active = Array.from(container.querySelectorAll('[aria-current="page"]'))
    .map((item) => (item.textContent ?? '').trim())
    .join(', ');
  const address = addressOf(container);
  const [path, rawQuery] = address.split('?');
  return {
    path,
    query: rawQuery === undefined ? '' : `?${rawQuery}`,
    text: page?.textContent?.trim() ?? NO_PAGE,
    active: active || '(нет)',
    navs: container.querySelectorAll('nav').length,
  };
}

// Ждём, пока чтение вернёт не то же значение, что было (was), и не
// дольше STEP_TIMEOUT. У data mode (RouterProvider) первый экран тоже
// появляется следующим кадром — там ждём появления строки адреса.
async function waitFor(read: () => string, was: string) {
  for (let waited = 0; waited < STEP_TIMEOUT; waited += TICK) {
    await pause(TICK);
    if (read() !== was) return;
  }
}

// Ждём, пока адрес «успокоится»: редирект в отрисовке (<Navigate>) — тоже
// переход, и он приходит следующим кадром после первого. Без этого снимок
// брался до редиректа, и два прогона расходились: один успевал, второй нет.
// Адрес считается устойчивым, если SETTLE мс подряд не менялся.
const SETTLE = 50;

async function settle(read: () => string) {
  // Сначала — появление строки адреса: у первого шага её ещё нет
  for (let waited = 0; waited < STEP_TIMEOUT; waited += TICK) {
    await pause(TICK);
    if (read() !== NO_ADDRESS) break;
  }
  let last = read();
  let stable = 0;
  for (let waited = 0; waited < STEP_TIMEOUT; waited += TICK) {
    await pause(TICK);
    const now = read();
    if (now === last) {
      stable += TICK;
      if (stable >= SETTLE) return;
    } else {
      stable = 0;
      last = now;
    }
  }
}

// Ссылка или кнопка с такой подписью: фильтры бывают и теми, и другими
function findClickable(container: HTMLElement, name: string) {
  return Array.from(container.querySelectorAll<HTMLElement>('a, button')).find(
    (item) => (item.textContent ?? '').trim() === name,
  );
}

// Клик по ссылке или кнопке из компонента проверки. Обычная <a> ушла бы в
// браузер и перезагрузила страницу: такой переход отменяем и возвращаем
// причину ✗. Слушатель вешается после отрисовки, поэтому видит
// preventDefault React Router (Link его делает, обычная <a> — нет).
function clickIn(container: HTMLElement, name: string): string | null {
  const clickable = findClickable(container, name);
  if (!clickable) return `Нет ссылки или кнопки «${name}».`;
  let plainAnchor = false;
  const guard = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('a')) return;
    event.preventDefault();
    plainAnchor = true;
  };
  container.addEventListener('click', guard);
  try {
    flushSync(() => clickable.click());
  } finally {
    container.removeEventListener('click', guard);
  }
  return plainAnchor
    ? `«${name}» — обычная <a>: клик по ней перезагрузил бы страницу. Внутри приложения нужен <Link>.`
    : null;
}

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// Один прогон с нуля: свой корень React в блоке вне страницы.
async function runRoute(node: ReactNode, clicks: string[]): Promise<Run> {
  // flushSync нельзя звать из эффекта: React ещё не закончил свою работу.
  // Первый шаг — в следующей задаче (setTimeout), уже вне эффекта.
  await pause(0);
  const container = document.createElement('div');
  const errors: unknown[] = [];
  const root = createRoot(container, {
    onUncaughtError: (error) => errors.push(error),
  });
  const steps: Step[] = [];
  const renderError = (): string | null =>
    errors.length > 0 ? messageOf(errors[0]) : null;
  const fail = (error: string): Run => ({ steps, error });
  try {
    flushSync(() => root.render(<StrictMode>{node}</StrictMode>));
    const failed = renderError();
    if (failed) return fail(`Ошибка при отрисовке: ${failed}`);
    await settle(() => addressOf(container));
    steps.push(stepOf(container));
    for (const name of clicks) {
      // Адрес до клика: после него ждём, пока он изменится
      const before = addressOf(container);
      const notClickable = clickIn(container, name);
      if (notClickable) return fail(notClickable);
      await waitFor(() => addressOf(container), before);
      // Клик не сдвинул адрес — переход не случился; без этого ✗ говорил бы
      // про следующий клик, а не про этот обработчик
      if (addressOf(container) === before) {
        return fail(`Клик «${name}» не изменил адрес: остался ${before}.`);
      }
      await settle(() => addressOf(container));
      const failedAfter = renderError();
      if (failedAfter) {
        return fail(`Ошибка после клика «${name}»: ${failedAfter}`);
      }
      steps.push(stepOf(container));
    }
    return { steps, error: null };
  } catch (error) {
    return fail(messageOf(error));
  } finally {
    root.unmount();
  }
}

const FIELDS: [keyof Step, string][] = [
  ['path', 'путь'],
  ['query', 'query'],
  ['text', 'экран'],
  ['active', 'активный пункт'],
  ['navs', 'меню (nav)'],
];

type Problem = { reason: string; rows: [string, string][] };

// Первое расхождение с ожиданием: строки для сравнения — что ждали и что
// получилось. Шаг nr — 1-й перед кликами, 2-й после первого клика…
function findProblem(
  first: Run,
  second: Run,
  expected: Expect | Expect[],
): Problem | null {
  if (first.error) return { reason: first.error, rows: [] };
  if (second.error) return { reason: second.error, rows: [] };
  const firstSteps = JSON.stringify(first.steps);
  const secondSteps = JSON.stringify(second.steps);
  if (firstSteps !== secondSteps) {
    return {
      reason:
        'Второй прогон дал другие шаги: компонент или обработчик меняет ' +
        'данные снаружи.',
      rows: [
        ['1-й прогон', firstSteps],
        ['2-й прогон', secondSteps],
      ],
    };
  }
  const wants = Array.isArray(expected) ? expected : [expected];
  const at = wants.length === 1 ? first.steps.length - 1 : 0;
  for (const [index, want] of wants.entries()) {
    const step = first.steps[at + index];
    if (!step) {
      return {
        reason: `Ожиданий больше, чем шагов: кликов было ${first.steps.length - 1}.`,
        rows: [],
      };
    }
    const rows: [string, string][] = [];
    for (const [field, label] of FIELDS) {
      const wantValue = want[field];
      if (wantValue === undefined) continue;
      if (String(wantValue) === String(step[field])) continue;
      rows.push([
        `${label}, шаг ${at + index + 1}`,
        `ожидается: ${wantValue}; сейчас: ${step[field]}`,
      ]);
    }
    if (rows.length > 0) {
      return { reason: 'Результат не совпал.', rows };
    }
  }
  return null;
}

const describe = (clicks: string[]): string =>
  clicks.length > 0
    ? `клик ${clicks.map((name) => `«${name}»`).join(', ')}`
    : 'без действий';

type Props = {
  title: string;
  node: ReactNode;
  clicks: string[];
  expected: Expect | Expect[];
};

function CheckRoutes({ title, node, clicks, expected }: Props) {
  const [outcome, setOutcome] = useState<{ first: Run; second: Run } | null>(
    null,
  );

  // Два прогона с нуля. Эффект запускается один раз: node и clicks —
  // постоянные значения файла, а setOutcome не создаёт новый элемент.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const first = await runRoute(node, clicks);
      const second = await runRoute(node, clicks);
      if (alive) setOutcome({ first, second });
    })();
    return () => {
      alive = false;
    };
  }, [node, clicks]);

  if (!outcome) {
    return (
      <section className="check">
        <h2 className="check__title">{title}</h2>
        <p className="check__steps">Проверка: идёт…</p>
      </section>
    );
  }

  const { first } = outcome;
  const problem = findProblem(outcome.first, outcome.second, expected);
  const fail = problem !== null;
  const last = first.steps.at(-1);

  return (
    <section className={fail ? 'check check--fail' : 'check check--ok'}>
      <h2 className="check__title">
        {fail ? '✗' : '✓'} {title}
      </h2>
      <p className="check__steps">Проверка: {describe(clicks)}</p>
      {!first.error && last && (
        <div className="check__result">
          <p className="check__steps">
            Адрес: {last.path}
            {last.query}; экран: {last.text}
          </p>
          {node}
        </div>
      )}
      {problem && <p className="check__reason">{problem.reason}</p>}
      {problem && problem.rows.length > 0 && (
        <dl className="check__diff">
          {problem.rows.map(([label, value]) => (
            <div key={label}>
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

export function checkRoutes(
  title: string,
  node: ReactNode,
  clicks: string[],
  expected: Expect | Expect[],
) {
  return (
    <CheckRoutes
      title={title}
      node={node}
      clicks={clicks}
      expected={expected}
    />
  );
}
