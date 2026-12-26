import { Marked } from 'marked';

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]!);

/** http(s), mailto, and links without a scheme (relative paths, anchors). */
const safeUrl = (href: string) =>
  /^(https?:|mailto:)/i.test(href) || !/^[a-z][a-z0-9+.-]*:/i.test(href.replace(/[\s\0]/g, ''));

// Notes come from repo files or a Learning release, which Operators edit in the admin panel.
// Raw HTML in them is shown as text and script URLs are dropped, so an edited note cannot add
// markup or script; the page CSP (no 'unsafe-inline', public/_headers) is the second layer.
const marked = new Marked({
  async: false,
  walkTokens(token) {
    if ((token.type === 'link' || token.type === 'image') && !safeUrl(token.href)) token.href = '#';
  },
  renderer: {
    html: ({ text }) => escapeHtml(text),
  },
});

export const renderMarkdown = (source: string) => marked.parse(source, { async: false });
