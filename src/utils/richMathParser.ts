import katex from 'katex';

export type RichMathSegment =
  | { type: 'text'; content: string }
  | { type: 'inline-math'; content: string }
  | { type: 'block-math'; content: string };

/**
 * Splits text containing `$...$` (inline LaTeX) and `$$...$$` (display/block LaTeX)
 * into ordered segments so standard UI text and textbook math render seamlessly together.
 */
export function parseRichMathSegments(input: string): RichMathSegment[] {
  if (!input) return [];
  const segments: RichMathSegment[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    const nextDollar = input.indexOf('$', cursor);
    if (nextDollar === -1) {
      const rest = input.slice(cursor);
      if (rest) segments.push({ type: 'text', content: rest });
      break;
    }

    if (nextDollar > cursor) {
      segments.push({ type: 'text', content: input.slice(cursor, nextDollar) });
    }

    const isBlock = input.startsWith('$$', nextDollar);
    const openLen = isBlock ? 2 : 1;
    const closeDelimiter = isBlock ? '$$' : '$';
    const searchFrom = nextDollar + openLen;
    const closeIndex = input.indexOf(closeDelimiter, searchFrom);

    if (closeIndex === -1) {
      // Unmatched dollar sign: preserve as plain text safely
      segments.push({ type: 'text', content: input.slice(nextDollar) });
      break;
    }

    const mathBody = input.slice(searchFrom, closeIndex).trim();
    if (!mathBody) {
      segments.push({ type: 'text', content: input.slice(nextDollar, closeIndex + openLen) });
    } else if (!isBlock && mathBody.includes('\n')) {
      // Treat single-dollar with unexpected newline safely as plain text
      segments.push({ type: 'text', content: input.slice(nextDollar, closeIndex + openLen) });
    } else {
      segments.push({
        type: isBlock ? 'block-math' : 'inline-math',
        content: mathBody,
      });
    }

    cursor = closeIndex + openLen;
  }

  return segments;
}

export function renderKatexToHtml(latex: string, displayMode: boolean): string {
  return katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    strict: false,
    output: 'html',
  });
}
