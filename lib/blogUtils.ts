import { SITE_URL } from "./baseUrl";

/** Full slug for storage/URLs: lowercase, non-alnum to hyphen, collapse, trim. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Normalize slug input while typing: allow a-z, 0-9, hyphen. Keeps dashes (kebab-case).
 * Does NOT trim leading/trailing hyphens so the user can type "my-post" without it becoming "mypost".
 * Use slugify() when saving or building canonical URLs.
 */
export function normalizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-");
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function wordCount(html: string): number {
  const text = stripHtml(html);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function estimateReadingMinutes(html: string): number {
  const words = wordCount(html);
  return Math.max(1, Math.ceil(words / 200));
}

const H1_REGEX = /<\s*h1\b/i;

export function containsH1(html: string): boolean {
  return H1_REGEX.test(html);
}

export function countTag(html: string, tag: "h2" | "h3"): number {
  const regex = tag === "h2" ? /<\s*h2\b/gi : /<\s*h3\b/gi;
  const matches = html.match(regex);
  return matches ? matches.length : 0;
}

export function makeCanonical(slug: string): string {
  return `${SITE_URL}/blog/${slug}`;
}
