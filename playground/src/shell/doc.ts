/**
 * Pulls the Overview section out of a source file. Study material lives in comments in two shapes:
 *
 *   - a LEADING doc block: `/** … *\/` or a run of `//` lines (the problem statement)
 *   - a TRAILING run of `//` lines with long-form markdown notes
 */

export interface ExtractedDoc {
  problem: string;
  notes: string;
  problemIsMarkdown: boolean;
  notesIsMarkdown: boolean;
}

// Heading, fence, bullet, ordered item or blockquote at line start.
const MARKDOWN = /^(?:#{1,6}\s|```|[*-]\s|\d+\.\s|>\s)/m;
export const looksLikeMarkdown = (text: string) => MARKDOWN.test(text);

const stripBlock = (block: string): string =>
  block
    .replace(/^\s*\/\*\*?/, '')
    .replace(/\*\/\s*$/, '')
    .split('\n')
    // Strip the ' * ' gutter but keep deeper indentation, so ASCII art and code samples survive.
    .map((l) => l.replace(/^\s*\* ?/, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .trimEnd();

const stripLineRun = (lines: string[]): string =>
  lines
    .map((l) => l.replace(/^\s*\/\/ ?/, ''))
    .join('\n')
    .trim();

const isComment = (l: string | undefined) => l !== undefined && l.trimStart().startsWith('//');
const isBlank = (l: string | undefined) => l !== undefined && l.trim() === '';

export function extractDoc(src: string): ExtractedDoc {
  const lines = src.split('\n');

  let i = 0;
  while (isBlank(lines[i])) i++;

  let problem = '';
  if (lines[i]?.trimStart().startsWith('/*')) {
    let j = i;
    while (j < lines.length && !lines[j]!.includes('*/')) j++;
    problem = stripBlock(lines.slice(i, j + 1).join('\n'));
  } else if (isComment(lines[i])) {
    let j = i;
    while (isComment(lines[j]) || isBlank(lines[j])) j++;
    problem = stripLineRun(lines.slice(i, j));
  }

  let end = lines.length - 1;
  while (isBlank(lines[end])) end--;
  let k = end;
  while (isComment(lines[k]) || isBlank(lines[k])) k--;
  // Require a decent run so a trailing `// eslint-disable` is not mistaken for study notes.
  const notes = end - k >= 5 && k >= i ? stripLineRun(lines.slice(k + 1, end + 1)) : '';

  return {
    problem,
    notes,
    // Decided per block: ASCII-art doc blocks would be reflowed by a markdown renderer.
    problemIsMarkdown: MARKDOWN.test(problem),
    notesIsMarkdown: MARKDOWN.test(notes),
  };
}

/** First section of a markdown note: everything up to the second heading. */
export function introOf(markdown: string): string {
  const lines = markdown.split('\n');
  const heads = lines.flatMap((l, n) => (/^#{1,6}\s/.test(l) ? [n] : []));
  const cut = heads[0] === 0 ? (heads[1] ?? lines.length) : (heads[0] ?? lines.length);
  return lines.slice(0, cut).join('\n').trim();
}
