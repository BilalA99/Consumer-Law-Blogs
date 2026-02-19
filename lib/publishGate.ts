import { containsH1, wordCount, countTag, makeCanonical } from "./blogUtils";
import type { Post } from "@/types/blog";

export function computePublishErrors(post: Post, contentHtml: string): string[] {
  const errors: string[] = [];

  if (!post.meta_title?.trim()) errors.push("Missing meta title.");
  if (!post.meta_description?.trim()) errors.push("Missing meta description.");
  if (!(Array.isArray(post.keywords) && post.keywords.length > 0))
    errors.push("Keywords cannot be empty.");
  if (!post.canonical_url?.trim()) errors.push("Missing canonical URL.");
  if (containsH1(contentHtml))
    errors.push("Content must not contain <h1>. Use H2/H3 for structure. Fix before publishing.");

  return errors;
}

export function computePublishWarnings(post: Post, contentHtml: string): string[] {
  const warnings: string[] = [];

  if (countTag(contentHtml, "h2") === 0)
    warnings.push("No H2 heading in content.");
  if (wordCount(contentHtml) < 300)
    warnings.push("Content is under 300 words.");
  const hasImages =
    (post.thumbnail_url && post.thumbnail_url.trim()) ||
    (post.og_image_url && post.og_image_url.trim()) ||
    (Array.isArray(post.cdn_images) && post.cdn_images.length > 0);
  if (!hasImages)
    warnings.push("No images (thumbnail, OG, or CDN images).");
  if (!(Array.isArray(post.faq) && post.faq.length > 0))
    warnings.push("FAQ is empty.");
  if (!(Array.isArray(post.key_takeaways) && post.key_takeaways.length > 0))
    warnings.push("Key takeaways is empty.");

  const expectedCanonical = post.slug ? makeCanonical(post.slug) : "";
  if (post.canonical_url && expectedCanonical && post.canonical_url !== expectedCanonical)
    warnings.push("Canonical URL does not match expected (slug-based).");

  return warnings;
}
