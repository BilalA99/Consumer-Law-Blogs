import type { Post } from "@/types/blog";
import { DEFAULT_AUTHOR_NAME } from "@/types/blog";

export function emptyPost(): Post {
  return {
    slug: "",
    title: "",
    summary: null,
    content_html: null,
    meta_title: null,
    meta_description: null,
    meta_keywords: null,
    keywords: [],
    tags: [],
    thumbnail_url: null,
    og_image_url: null,
    cdn_images: [],
    key_takeaways: [],
    faq: [],
    canonical_url: null,
    reading_minutes: 1,
    status: "draft",
    date_published: null,
    author_name: DEFAULT_AUTHOR_NAME,
  };
}
