export interface FaqItem {
  question: string;
  answer: string;
}

export interface Subsection {
  h3_header: string;
  content_html: string;
}

export interface Section {
  title: string;
  h2_header: string;
  content_html: string;
  video_url?: string;
  subsections: Subsection[];
}

export type Sections = Section[];

export type PostStatus = "draft" | "published";

export interface Post {
  id?: string;
  slug: string;
  title: string;
  summary: string | null;
  content_html: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  keywords: string[];
  tags: string[];
  thumbnail_url: string | null;
  og_image_url: string | null;
  cdn_images: string[];
  key_takeaways: string[];
  faq: FaqItem[];
  canonical_url: string | null;
  reading_minutes: number;
  status: PostStatus;
  date_published: string | null;
  author_name: string;
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_AUTHOR_NAME = "Consumer Law Florida Team";
