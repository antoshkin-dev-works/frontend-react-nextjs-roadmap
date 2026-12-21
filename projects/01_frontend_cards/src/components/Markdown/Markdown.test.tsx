import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Markdown from './Markdown';

describe('Markdown', () => {
  it('рендерит жирный текст, инлайн-код, блок кода, список и таблицу', () => {
    const text = `**Жирный** и \`код\`

\`\`\`ts
const ok = 1 < 2 && 2 > 1;
\`\`\`

- пункт 1
- пункт 2

| a | b |
| - | - |
| 1 | 2 |`;

    const { container } = render(<Markdown>{text}</Markdown>);

    expect(screen.getByText('Жирный').tagName).toBe('STRONG');
    expect(screen.getByText('код').tagName).toBe('CODE');
    expect(container.querySelector('pre code')?.textContent).toContain(
      'const ok = 1 < 2 && 2 > 1;',
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('не превращает HTML-теги из текста в элементы DOM', () => {
    const text = '<script>alert(1)</script> и <img src="x" onerror="alert(2)">';

    const { container } = render(<Markdown>{text}</Markdown>);

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('в inline-режиме не оборачивает текст в абзац', () => {
    const { container } = render(
      <Markdown inline>Заголовок с `кодом`</Markdown>,
    );

    expect(container.querySelector('p')).toBeNull();
    expect(screen.getByText('кодом').tagName).toBe('CODE');
  });

  it('вешает markdown и переданный className на контейнер', () => {
    const { container } = render(<Markdown className="custom">Текст</Markdown>);

    const root = container.firstElementChild;
    expect(root).toHaveClass('markdown', 'custom');
    expect(root).toHaveTextContent('Текст');
  });
});
