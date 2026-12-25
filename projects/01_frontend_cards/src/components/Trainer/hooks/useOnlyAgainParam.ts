import { useSearchParams } from 'react-router';

/**
 * Фильтр «Только «Повторить»» живёт в URL: ?onlyAgain=1 ⇔ чекбокс включён.
 * Переключение заменяет запись истории (replace), чтобы «Назад» браузера
 * не откатывал фильтр.
 */
export function useOnlyAgainParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const onlyAgain = searchParams.get('onlyAgain') === '1';

  function setOnlyAgain(next: boolean) {
    const params = new URLSearchParams(searchParams);
    if (next) {
      params.set('onlyAgain', '1');
    } else {
      params.delete('onlyAgain');
    }
    setSearchParams(params, { replace: true });
  }

  return { onlyAgain, setOnlyAgain };
}
