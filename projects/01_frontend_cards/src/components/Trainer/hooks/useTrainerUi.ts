import { useEffect, useRef } from 'react';

export type TrainerUiAction = 'reveal' | 'undo' | 'grade';

/**
 * Фокус и прокрутка после действия, когда DOM уже обновлён: страница
 * сообщает, что произошло (after), а хук выполняет это в эффекте на
 * следующем рендере.
 */
export function useTrainerUi(trigger: unknown) {
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const knowButtonRef = useRef<HTMLButtonElement | null>(null);
  const answerRef = useRef<HTMLElement | null>(null);
  const pendingRef = useRef<TrainerUiAction | null>(null);

  function after(action: TrainerUiAction) {
    pendingRef.current = action;
  }

  useEffect(() => {
    const action = pendingRef.current;
    pendingRef.current = null;
    if (!action) return;

    if (action === 'reveal') {
      knowButtonRef.current?.focus({ preventScroll: true });

      // Длинный вопрос уводит ответ под панель кнопок — докручиваем к нему.
      // Только если ответ правда не виден: на широком экране страница не
      // дёргается.
      const answer = answerRef.current;
      const controls = controlsRef.current;
      if (!answer || !controls) return;

      const visibleUntil = controls.getBoundingClientRect().top - 48;
      if (answer.getBoundingClientRect().top < visibleUntil) return;

      const smooth = window.matchMedia(
        '(prefers-reduced-motion: no-preference)',
      ).matches;
      answer.scrollIntoView?.({
        block: 'start',
        behavior: smooth ? 'smooth' : 'auto',
      });
    } else if (action === 'undo') {
      knowButtonRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [trigger]);

  return { controlsRef, knowButtonRef, answerRef, after };
}
