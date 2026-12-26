import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders Markdown', () => {
    expect(renderMarkdown('## Plan\n\n**bold** and `<len>#<str>`\n')).toBe(
      '<h2>Plan</h2>\n<p><strong>bold</strong> and <code>&lt;len&gt;#&lt;str&gt;</code></p>\n'
    );
  });

  it('shows raw HTML as text, in blocks and inline', () => {
    const html = renderMarkdown('<script>alert(1)</script>\n\nHi <img src=x onerror="alert(1)">\n');
    expect(html).not.toMatch(/<script|<img/);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  });

  it('keeps web, mail and relative links, and drops script URLs', () => {
    const html = renderMarkdown(
      '[a](https://x.dev) [b](mailto:me@x.dev) [c](./notes.md) [d](#top) [e](javascript:alert(1)) [f](JaVa\tScript:alert(1)) ![g](data:image/svg+xml,x)'
    );
    expect(html).toContain('href="https://x.dev"');
    expect(html).toContain('href="mailto:me@x.dev"');
    expect(html).toContain('href="./notes.md"');
    expect(html).toContain('href="#top"');
    expect(html).not.toMatch(/javascript:|data:/i);
  });
});
