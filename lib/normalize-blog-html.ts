/**
 * Normalizes blog content so plain-text list lines (e.g. pasted from Word/Google Docs
 * and saved without HTML list tags) are rendered as HTML lists in the preview.
 * If content already contains list tags or any HTML, returns as-is.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const NUMBERED_LINE = /^\s*(\d+)\.\s+(.*)$/;
const BULLET_LINE = /^\s*([-*•])\s+(.*)$/;

export function normalizeBlogContent(html: string): string {
  if (!html || typeof html !== "string") return html;
  const trimmed = html.trim();
  if (!trimmed) return html;

  if (/<ol[\s>]|<ul[\s>]/.test(trimmed)) return html;
  // Any HTML at all — don't convert (would need to escape and could break links)
  if (trimmed.includes("<")) return html;

  const lines = trimmed.split(/\r?\n/);
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const numMatch = line.match(NUMBERED_LINE);
    const bulletMatch = line.match(BULLET_LINE);

    if (numMatch) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(NUMBERED_LINE)) {
        const m = lines[i].match(NUMBERED_LINE)!;
        items.push("<li>" + escapeHtml(m[2].trim()) + "</li>");
        i++;
      }
      out.push("<ol>" + items.join("") + "</ol>");
      continue;
    }

    if (bulletMatch) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(BULLET_LINE)) {
        const m = lines[i].match(BULLET_LINE)!;
        items.push("<li>" + escapeHtml(m[2].trim()) + "</li>");
        i++;
      }
      out.push("<ul>" + items.join("") + "</ul>");
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }
    out.push("<p>" + escapeHtml(line.trim()) + "</p>");
    i++;
  }

  if (out.length === 0) return html;
  return out.join("\n");
}
