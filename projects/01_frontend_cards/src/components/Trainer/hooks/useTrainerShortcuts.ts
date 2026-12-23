import { useEffect } from 'react';
import type { Grade } from '../../../trainer/types';

type TrainerShortcutsOptions = {
  // Ответ можно раскрыть: карточка есть, ответ ещё скрыт, итога нет
  canReveal: boolean;
  onReveal: () => void;
  onGrade: (grade: Grade) => void;
  onUndo: () => void;
  onExit: () => void;
};

/**
 * Клавиатура тренажёра на document: Space/Enter — раскрыть, 1 — «Повторить»,
 * 2 — «Знаю», Z — «Назад», Esc — «Выйти». Правила те же, что в прототипе.
 */
export function useTrainerShortcuts({
  canReveal,
  onReveal,
  onGrade,
  onUndo,
  onExit,
}: TrainerShortcutsOptions) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Сочетания с модификаторами — браузерные (Ctrl+1 — первая вкладка),
      // а зажатая клавиша не должна оценить подряд несколько карточек
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
      }

      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea')) {
        return;
      }

      // Фокус на другой кнопке или ссылке — Space/Enter достаётся ей:
      // исключение только для самой кнопки «Показать ответ»
      const onAnotherControl =
        target instanceof Element &&
        target.closest('button, a') !== null &&
        target.id !== 'reveal';

      if ((event.key === ' ' || event.key === 'Enter') && canReveal) {
        if (onAnotherControl) return;
        event.preventDefault();
        onReveal();
      } else if (event.key === '1') {
        onGrade('again');
      } else if (event.key === '2') {
        onGrade('know');
      } else if (event.code === 'KeyZ') {
        // code, а не key: на русской раскладке эта клавиша даёт «я»
        onUndo();
      } else if (event.key === 'Escape') {
        onExit();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [canReveal, onReveal, onGrade, onUndo, onExit]);
}
