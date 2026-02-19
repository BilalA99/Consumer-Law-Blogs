import type { Section, Subsection } from "@/types/blog";

/**
 * Renders sections to a single HTML string. Safe for server and client.
 */
export function sectionsToHTML(sections: Section[]): string {
  const parts: string[] = [];

  for (const section of sections) {
    parts.push('<section data-section="true">');
    parts.push(`<h2>${escapeHtml(section.h2_header || "Section")}</h2>`);
    if (section.content_html) {
      parts.push(section.content_html);
    }
    if (section.video_url?.trim()) {
      parts.push(
        '<div class="video-wrapper" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden">',
        `<iframe src="${escapeHtml(section.video_url)}" style="position:absolute;top:0;left:0;width:100%;height:100%" frameborder="0" allowfullscreen></iframe>`,
        "</div>"
      );
    }
    for (const sub of section.subsections || []) {
      parts.push(`<h3>${escapeHtml(sub.h3_header || "Subsection")}</h3>`);
      if (sub.content_html) {
        parts.push(sub.content_html);
      }
    }
    parts.push("</section>");
  }

  return parts.join("\n");
}

/**
 * Parses HTML into sections by H2/H3 boundaries. Server-safe (regex/string based).
 * Use only in client code if you prefer DOMParser; this version works in both environments.
 */
export function htmlToSections(html: string): Section[] {
  if (!html || !html.trim()) {
    return [
      {
        title: "Content",
        h2_header: "Content",
        content_html: "",
        subsections: [],
      },
    ];
  }

  const sections: Section[] = [];
  // Split by <h2> tags (case-insensitive, allow attributes)
  const h2Regex = /<\s*h2(?:\s[^>]*)?>([\s\S]*?)<\s*\/\s*h2\s*>/gi;
  const h2Matches = [...html.matchAll(new RegExp(h2Regex.source, "gi"))];

  if (h2Matches.length === 0) {
    return [
      {
        title: "Content",
        h2_header: "Content",
        content_html: html.trim(),
        subsections: [],
      },
    ];
  }

  for (let i = 0; i < h2Matches.length; i++) {
    const fullMatch = h2Matches[i];
    const h2Content = stripTags(fullMatch[1]).trim();
    const startIndex = fullMatch.index! + fullMatch[0].length;
    const nextH2 = h2Matches[i + 1];
    const endIndex = nextH2 ? nextH2.index! : html.length;
    const block = html.slice(startIndex, endIndex);

    const subsections = parseSubsections(block);
    const firstH3 = block.search(/\s*<\s*h3(?:\s|>)/i);
    let mainContent = block;
    if (firstH3 >= 0) {
      mainContent = block.slice(0, firstH3).trim();
    }
    if (subsections.length > 0) {
      // Main content is before first H3
      sections.push({
        title: h2Content || "Section",
        h2_header: h2Content || "Section",
        content_html: mainContent,
        subsections,
      });
    } else {
      sections.push({
        title: h2Content || "Section",
        h2_header: h2Content || "Section",
        content_html: block.trim(),
        subsections: [],
      });
    }
  }

  return sections;
}

function parseSubsections(block: string): Subsection[] {
  const subs: Subsection[] = [];
  const h3Regex = /<\s*h3(?:\s[^>]*)?>([\s\S]*?)<\s*\/\s*h3\s*>/gi;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  const regex = new RegExp(h3Regex.source, "gi");
  while ((m = regex.exec(block)) !== null) {
    const h3Content = stripTags(m[1]).trim();
    const contentStart = m.index + m[0].length;
    const nextH3 = block.slice(contentStart).search(/\s*<\s*h3(?:\s|>)/i);
    const contentEnd =
      nextH3 >= 0 ? contentStart + nextH3 : block.length;
    const contentHtml = block.slice(contentStart, contentEnd).trim();
    subs.push({
      h3_header: h3Content || "Subsection",
      content_html: contentHtml,
    });
    lastIndex = contentEnd;
  }
  return subs;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
