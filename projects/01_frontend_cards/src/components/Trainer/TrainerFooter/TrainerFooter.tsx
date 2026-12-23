import { useEffect, useRef, useState } from 'react';
import './TrainerFooter.css';

type TrainerFooterProps = {
  onReset: () => void;
};

type ResetStatus = 'idle' | 'armed' | 'done';

const RESET_LABEL = 'Сбросить прогресс';

const LABELS: Record<ResetStatus, string> = {
  idle: RESET_LABEL,
  armed: 'Нажми ещё раз, чтобы сбросить',
  done: 'Сброшено',
};

// Сброс в два нажатия: confirm() в окне артефакта не работает.
function TrainerFooter({ onReset }: TrainerFooterProps) {
  const [status, setStatus] = useState<ResetStatus>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function handleClick() {
    if (status !== 'armed') {
      setStatus('armed');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setStatus('idle');
        timerRef.current = null;
      }, 4000);
      return;
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onReset();
    setStatus('done');
  }

  const resetClass =
    status === 'armed'
      ? 'trainer-footer__reset trainer-footer__reset--armed button'
      : 'trainer-footer__reset button';

  return (
    <footer className="trainer-footer">
      <div className="trainer-footer__wrapper container">
        <p className="trainer-footer__source">
          Карточки из репозитория курса:{' '}
          <code className="trainer-footer__path">01_junior/cards</code>
        </p>
        <button
          className={resetClass}
          id="reset"
          type="button"
          onClick={handleClick}
        >
          {LABELS[status]}
        </button>
      </div>
    </footer>
  );
}

export default TrainerFooter;
