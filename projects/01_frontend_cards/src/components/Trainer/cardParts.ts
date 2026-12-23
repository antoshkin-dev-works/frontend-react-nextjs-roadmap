import type { Card } from '../../data/cards/types';

export type SchemeRow = { label: string; value: string; note: string };

export type AnswerBlock =
  | { kind: 'output'; output: string; rows: SchemeRow[] }
  | { kind: 'scheme'; text: string }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'gist'; text: string }
  | { kind: 'trap'; text: string }
  | { kind: 'remember'; text: string }
  | { kind: 'paragraph'; text: string };

export type CodePart = { lang: string; code: string };

export type QuestionParts = {
  text: string;
  code: CodePart | null;
  fileName: string;
  langLabel: string;
  lineCount: number;
};

export type ChipTone = 'ink' | 'line' | 'accent';
export type AnswerChip = { value: string; tone: ChipTone };

const EXT: Record<string, string> = {
  js: 'js',
  ts: 'ts',
  tsx: 'tsx',
  jsx: 'jsx',
  json: 'json',
  text: 'txt',
};

const TRANSLIT: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .split('')
    .map((char) => TRANSLIT[char] ?? char)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatLines(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} строка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} строки`;
  }
  return `${count} строк`;
}

export function parseQuestion(card: Card): QuestionParts {
  const raw = card.question;
  const fence = /```([a-zA-Z]*)\n([\s\S]*?)```/.exec(raw);
  let text = raw;
  let code: CodePart | null = null;

  if (fence) {
    text = raw.slice(0, fence.index);
    code = {
      lang: fence[1] || 'js',
      code: fence[2].replace(/\n$/, ''),
    };
  }

  text = text
    .replace(/\*\*Вопрос\.\*\*\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();

  const tagPart = card.tag.split(' · ').slice(1).join(' · ') || card.tag;
  const base = slugify(tagPart) || `card-${card.id}`;
  const lang = code?.lang ?? 'js';
  const ext = EXT[lang] ?? lang;
  const fileName = `${base}.${ext}`;
  const lineCount = code ? code.code.split('\n').length : 0;

  return {
    text,
    code,
    fileName,
    langLabel: lang.toUpperCase(),
    lineCount,
  };
}

function parseRows(text: string): SchemeRow[] | null {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const rows: SchemeRow[] = [];
  for (const line of lines) {
    const match = /^([^:]+):\s+(\S.*?)\s{2,}(\S.*)$/.exec(line);
    if (!match) return null;
    rows.push({
      label: match[1].trim(),
      value: match[2].trim(),
      note: match[3].trim(),
    });
  }

  return rows;
}

function stripCodeTicks(text: string): string {
  return text.replace(/`/g, '').trim();
}

function paragraphBlock(text: string): AnswerBlock {
  const clean = text.replace(/\s+/g, ' ').trim();

  const output = /^\*\*Вывод:\*\*\s*(.*)$/.exec(clean);
  if (output) {
    return { kind: 'output', output: stripCodeTicks(output[1]), rows: [] };
  }

  const gist = /^\*\*Суть\.\*\*\s*(.*)$/.exec(clean);
  if (gist) return { kind: 'gist', text: gist[1].trim() };

  const trap = /^\*\*Твоя ловушка\*\*\s*:?\s*(.*)$/.exec(clean);
  if (trap) return { kind: 'trap', text: trap[1].trim() };

  const remember = /^\*\*Запомнить:\*\*\s*(.*)$/.exec(clean);
  if (remember) return { kind: 'remember', text: remember[1].trim() };

  return { kind: 'paragraph', text: clean };
}

export function parseAnswer(card: Card): AnswerBlock[] {
  const lines = card.answer.replace(/\r\n/g, '\n').split('\n');
  const blocks: AnswerBlock[] = [];
  let paragraph: string[] = [];
  let i = 0;

  function flushParagraph() {
    if (paragraph.length === 0) return;
    const text = paragraph.join('\n');
    paragraph = [];
    if (text.trim()) blocks.push(paragraphBlock(text));
  }

  while (i < lines.length) {
    const line = lines[i] ?? '';

    if (line.startsWith('```')) {
      flushParagraph();
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? '').startsWith('```')) {
        codeLines.push(lines[i] ?? '');
        i += 1;
      }
      i += 1;
      const code = codeLines.join('\n').replace(/\n$/, '');
      if (!lang || lang === 'text') {
        blocks.push({ kind: 'scheme', text: code });
      } else {
        blocks.push({ kind: 'code', lang, code });
      }
      continue;
    }

    if (line.trim() === '') {
      flushParagraph();
      i += 1;
      continue;
    }

    paragraph.push(line);
    i += 1;
  }
  flushParagraph();

  // Блок ```text сразу после «Вывод:» — это таблица групп вывода
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const next = blocks[index + 1];
    if (block?.kind === 'output' && next?.kind === 'scheme') {
      const rows = parseRows(next.text);
      if (rows) {
        block.rows = rows;
        blocks.splice(index + 1, 1);
      }
    }
  }

  return blocks;
}

export function buildChips(
  output: string,
  rows: SchemeRow[],
): AnswerChip[] | null {
  const tokens = output.split(/\s+/).filter(Boolean);
  if (tokens.length === 0 || tokens.length > 6) return null;
  if (tokens.some((token) => token.length > 4)) return null;

  const tones: ChipTone[] = ['ink', 'line', 'accent'];

  return tokens.map((token) => {
    const rowIndex = rows.findIndex((row) =>
      row.value
        .split(/[→,\s]+/)
        .filter(Boolean)
        .includes(token),
    );
    return {
      value: token,
      tone: rowIndex >= 0 ? (tones[rowIndex] ?? 'line') : 'line',
    };
  });
}

export function buildCaption(rows: SchemeRow[]): string {
  return rows
    .map((row) => {
      const value = row.value.replace(/\s*→\s*/g, ', ').trim();
      return `${value} — ${row.label}`;
    })
    .join(' · ');
}
