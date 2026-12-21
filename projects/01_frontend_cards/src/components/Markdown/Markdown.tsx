import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

type MarkdownProps = {
  children: string;
  // Заголовок карточки (card__headline прототипа): абзацы без обёртки <p>
  inline?: boolean;
  className?: string;
};

// В inline-режиме <p> от ReactMarkdown заменяем на фрагмент: иначе внутри
// <p>/<span> получилась бы вложенная разметка абзаца
const inlineComponents: Components = {
  p: ({ children }) => <>{children}</>,
};

/**
 * Безопасный рендер Markdown из текста карточек: ReactMarkdown строит
 * React-элементы, сырой HTML не подключается (rehype-raw не используется),
 * dangerouslySetInnerHTML не нужен.
 */
function Markdown({ children, inline = false, className }: MarkdownProps) {
  const classes = className ? `markdown ${className}` : 'markdown';
  const content = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={inline ? inlineComponents : undefined}
    >
      {children}
    </ReactMarkdown>
  );

  if (inline) {
    return <span className={classes}>{content}</span>;
  }

  return <div className={classes}>{content}</div>;
}

export default Markdown;
