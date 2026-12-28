/*
  Просмотрщик файлов блока — инструмент, а не материал курса.

  Каждый demo/task-файл экспортирует по умолчанию компонент страницы.
  Просмотрщик находит эти файлы сам (import.meta.glob — функция Vite):
  все .tsx папки, кроме самого просмотрщика и инструментов (check.tsx).
  Показывает список и открывает выбранный: имя файла — в адресе после #.
  Новый файл появляется в списке без правок здесь.

  StrictMode: в режиме разработки React вызывает каждый компонент дважды,
  чтобы «нечистый» компонент выдал себя сразу (Блок 1.9, demo 01, п. 5),
  а эффект запускает, убирает и запускает снова (demo 01, п. 4).
*/
import {
  Component,
  StrictMode,
  Suspense,
  lazy,
  useEffect,
  useState,
} from 'react';
import type { ComponentType, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './viewer.css';

type PageModule = { default: ComponentType };

const loaders = import.meta.glob<PageModule>([
  './*.tsx',
  '!./main.tsx',
  '!./check.tsx',
]);
// Object.entries, а не обращение loaders[ключ]: в tsconfig блока включён
// noUncheckedIndexedAccess, и индексный доступ дал бы «возможно undefined»
const entries = Object.entries(loaders)
  .map(([path, loader]) => {
    return [path.slice('./'.length, -'.tsx'.length), loader] as const;
  })
  .sort(([a], [b]) => a.localeCompare(b));
const files = entries.map(([file]) => file);
// lazy загружает файл, только когда его открыли: ошибка в одном файле
// не ломает остальные. Элемент <Page /> создаётся здесь, один раз на файл,
// а не при каждой отрисовке просмотрщика.
const pages = new Map(
  entries.map(([file, loader]) => {
    const Page = lazy(loader);
    return [file, <Page />] as const;
  }),
);

const readHash = (): string => decodeURIComponent(location.hash.slice(1));

// Ошибка при отрисовке файла (например, в недорешённом задании) не гасит
// всю страницу: список файлов остаётся, вместо файла — текст ошибки.
// Поймать ошибку отрисовки умеет только классовый компонент; в курсе
// классовые компоненты не нужны — это только инструмент.
class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <p className="viewer__error">
          Ошибка при отрисовке: {this.state.error.message}
        </p>
      );
    }
    return this.props.children;
  }
}

function Viewer() {
  const [hash, setHash] = useState(readHash);

  useEffect(() => {
    const onHashChange = () => setHash(readHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const current = pages.has(hash) ? hash : (files[0] ?? '');
  const page = pages.get(current);

  return (
    <div className="viewer">
      <header className="viewer__header">
        <p className="viewer__title">Блок 2.1 · TypeScript продвинутый</p>
        <nav className="viewer__nav" aria-label="Файлы блока">
          <ul className="viewer__list">
            {files.map((file) => (
              <li className="viewer__item" key={file}>
                <a
                  className={
                    file === current
                      ? 'viewer__link viewer__link--active'
                      : 'viewer__link'
                  }
                  href={`#${file}`}
                  aria-current={file === current ? 'page' : undefined}
                >
                  {file}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="viewer__main">
        <ErrorBoundary key={current}>
          <Suspense fallback={<p className="viewer__notice">Загружаю…</p>}>
            {page ?? (
              <p className="viewer__notice">
                В папке блока пока нет demo/task-файлов.
              </p>
            )}
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}

const container = document.getElementById('root');
if (!container) throw new Error('В index.html нет элемента #root');

createRoot(container).render(
  <StrictMode>
    <Viewer />
  </StrictMode>,
);
