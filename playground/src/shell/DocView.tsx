import { useMemo } from 'react';
import { extractDoc, introOf, looksLikeMarkdown } from './doc';
import { EmptyState } from './EmptyState';
import { renderMarkdown } from './markdown';

// renderMarkdown shows raw HTML as text and drops script URLs (see markdown.ts).
export function Markdown({ source }: { source: string }) {
  const html = useMemo(() => renderMarkdown(source), [source]);
  return <div className="pg-prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

// Indented lines mean ASCII art or code samples, which must keep their layout.
const isArt = (text: string) => /^( {2,}|\t)\S/m.test(text);

function Block({ text, markdown }: { text: string; markdown: boolean }) {
  if (markdown) return <Markdown source={text} />;
  if (isArt(text)) return <pre className="pg-ascii">{text}</pre>;
  return <p className="pg-prose whitespace-pre-line">{text}</p>;
}

/**
 * Overview: the unit's problem statement (`problem.md`, else the main file's leading doc comment),
 * else the intro of the first note.
 */
export function OverviewView({
  source,
  note,
  problem,
  mainFile,
}: {
  source: string;
  note?: string;
  problem?: string;
  mainFile: string;
}) {
  const doc = useMemo(() => {
    const d = extractDoc(source);
    return problem === undefined
      ? d
      : { ...d, problem, problemIsMarkdown: looksLikeMarkdown(problem) };
  }, [source, problem]);
  if (!doc.problem && !doc.notes) {
    if (note) return <Markdown source={introOf(note)} />;
    return (
      <EmptyState title="No overview yet">
        Add a leading <code>/** … */</code> comment to <code>{mainFile}</code>, or an approach note
        next to it.
      </EmptyState>
    );
  }
  return (
    <article>
      {doc.problem && <Block text={doc.problem} markdown={doc.problemIsMarkdown} />}
      {doc.notes && (
        <section className="mt-6 border-t pt-4">
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground uppercase">Notes</h2>
          <Block text={doc.notes} markdown={doc.notesIsMarkdown} />
        </section>
      )}
    </article>
  );
}
