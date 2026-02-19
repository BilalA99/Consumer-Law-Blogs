import type { Post } from "@/types/blog";
import { SITE_URL } from "@/lib/baseUrl";

export function buildBlogPostingJsonLd(post: Post): object {
  const url = post.canonical_url || (post.slug ? `${SITE_URL}/blog/${post.slug}` : SITE_URL);
  const image =
    post.og_image_url ||
    post.thumbnail_url ||
    (Array.isArray(post.cdn_images) && post.cdn_images[0]) ||
    undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.meta_title || post.title,
    description: post.meta_description || post.summary,
    author: {
      "@type": "Organization",
      name: post.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: "Consumer Law Florida",
      url: SITE_URL,
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(image && { image: { "@type": "ImageObject", url: image } }),
    ...(post.date_published && {
      datePublished: post.date_published,
    }),
    ...(post.date_published && {
      dateModified: post.updated_at || post.date_published,
    }),
    timeRequired: `PT${post.reading_minutes || 1}M`,
    keywords: Array.isArray(post.keywords) ? post.keywords.join(", ") : undefined,
  };
}

export function buildFAQPageJsonLd(post: Post): object | null {
  if (!Array.isArray(post.faq) || post.faq.length === 0) return null;
  const mainEntity = post.faq.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  }));

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };
}
