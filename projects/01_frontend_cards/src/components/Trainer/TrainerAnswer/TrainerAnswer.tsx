import { Fragment, type RefObject } from 'react';
import type { Card } from '../../../data/cards/types';
import type { Grade } from '../../../trainer/types';
import {
  buildCaption,
  buildChips,
  parseAnswer,
  type AnswerBlock,
} from '../cardParts';
import { InlineText } from '../InlineText';
import './TrainerAnswer.css';

type TrainerAnswerProps = {
  card: Card;
  position: number;
  total: number;
  onGrade: (grade: Grade) => void;
  knowButtonRef: RefObject<HTMLButtonElement | null>;
  answerRef: RefObject<HTMLElement | null>;
};

function renderBlock(block: AnswerBlock, index: number) {
  if (block.kind === 'output') {
    const chips = buildChips(block.output, block.rows);
    return (
      <div className="trainer-output" key={index}>
        <p className="trainer-block-label">Вывод</p>
        {chips ? (
          <div
            className="trainer-output__chips"
            role="group"
            aria-label={`Вывод: ${block.output}`}
          >
            {chips.map((chip, chipIndex) => (
              <Fragment key={`${chip.value}-${chipIndex}`}>
                {chipIndex > 0 && (
                  <span className="trainer-output__arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <span
                  className={`trainer-output__chip trainer-output__chip--${chip.tone}`}
                >
                  {chip.value}
                </span>
              </Fragment>
            ))}
          </div>
        ) : (
          <p className="trainer-output__value">
            <code className="trainer-inline">{block.output}</code>
          </p>
        )}
        {block.rows.length > 0 && (
          <>
            <p className="trainer-output__caption">
              {buildCaption(block.rows)}
            </p>
            <dl className="trainer-output__rows">
              {block.rows.map((row) => (
                <div className="trainer-output__row" key={row.label}>
                  <dt className="trainer-output__row-label">{row.label}:</dt>
                  <dd className="trainer-output__row-value">{row.value}</dd>
                  <dd className="trainer-output__row-note">{row.note}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    );
  }

  if (block.kind === 'scheme') {
    return (
      <div className="trainer-answer__scheme-block" key={index}>
        <p className="trainer-block-label">Схема</p>
        <pre className="trainer-answer__scheme">
          <code>{block.text}</code>
        </pre>
      </div>
    );
  }

  if (block.kind === 'code') {
    return (
      <pre className="trainer-answer__code" key={index}>
        <code>{block.code}</code>
      </pre>
    );
  }

  if (block.kind === 'gist') {
    return (
      <p className="trainer-answer__gist" key={index}>
        <strong>Суть.</strong> <InlineText text={block.text} />
      </p>
    );
  }

  if (block.kind === 'trap') {
    return (
      <p className="trainer-answer__gist" key={index}>
        <strong>Твоя ловушка.</strong> <InlineText text={block.text} />
      </p>
    );
  }

  if (block.kind === 'remember') {
    return (
      <div className="trainer-remember" key={index}>
        <span className="trainer-remember__label">запомнить</span>
        <p className="trainer-remember__text">
          <InlineText text={block.text} />
        </p>
      </div>
    );
  }

  return (
    <p className="trainer-answer__gist" key={index}>
      <InlineText text={block.text} />
    </p>
  );
}

function TrainerAnswer({
  card,
  position,
  total,
  onGrade,
  knowButtonRef,
  answerRef,
}: TrainerAnswerProps) {
  const blocks = parseAnswer(card);

  return (
    <aside
      className="trainer-answer"
      aria-label="Разбор карточки"
      ref={answerRef}
    >
      <div className="trainer-answer__meta">
        <span className="trainer-answer__id">{card.id}</span>
        <span className="trainer-answer__label">Разбор</span>
        <span className="trainer-answer__session">
          Сессия {position} / {total}
        </span>
      </div>

      <h2 className="trainer-answer__title">
        <InlineText text={card.title} />
      </h2>

      <div className="trainer-answer__content">
        {blocks.map((block, index) => renderBlock(block, index))}
      </div>

      <div className="trainer-grade" role="group" aria-label="Оценка карточки">
        <button
          className="trainer-grade__btn button"
          id="again"
          type="button"
          aria-keyshortcuts="1"
          onClick={() => onGrade('again')}
        >
          <kbd className="trainer-grade__key">1</kbd>
          <span className="trainer-grade__label">Повторить</span>
          <span className="trainer-grade__note">чаще</span>
        </button>
        <button
          className="trainer-grade__btn trainer-grade__btn--ink button"
          id="know"
          type="button"
          aria-keyshortcuts="2"
          ref={knowButtonRef}
          onClick={() => onGrade('know')}
        >
          <kbd className="trainer-grade__key">2</kbd>
          <span className="trainer-grade__label">Знаю</span>
          <span className="trainer-grade__note">реже</span>
        </button>
      </div>
      <p className="trainer-grade__note-text">
        «Повторить» вернёт карточку скорее, «Знаю» отложит её дальше.
      </p>
    </aside>
  );
}

export default TrainerAnswer;
