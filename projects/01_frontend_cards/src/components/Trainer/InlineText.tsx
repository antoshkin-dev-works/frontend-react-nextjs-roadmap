import type { ReactNode } from 'react';

/**
 * Минимальный инлайн-markdown для текста карточек: `код` и **жирный**.
 * Блочная разметка разбирается в cardParts.ts.
 */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  const nodes: ReactNode[] = parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code className="trainer-inline" key={index}>
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return <span key={index}>{part}</span>;
  });

  return <>{nodes}</>;
}
