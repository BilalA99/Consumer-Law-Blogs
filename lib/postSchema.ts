import { z } from "zod";
import { DEFAULT_AUTHOR_NAME } from "@/types/blog";

const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const postPayloadSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  slug: z.string().optional(),
  title: z.string().optional(),
  summary: z.string().nullable().optional(),
  content_html: z.string().nullable().optional(),
  meta_title: z.string().nullable().optional(),
  meta_description: z.string().nullable().optional(),
  meta_keywords: z.string().nullable().optional(),
  keywords: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  thumbnail_url: z.string().nullable().optional(),
  og_image_url: z.string().nullable().optional(),
  cdn_images: z.array(z.string()).optional(),
  key_takeaways: z.array(z.string()).optional(),
  faq: z.array(faqItemSchema).optional(),
  canonical_url: z.string().nullable().optional(),
  reading_minutes: z.number().min(0).optional(),
  status: z.enum(["draft", "published"]).optional(),
  date_published: z.union([z.string(), z.null()]).optional(),
  author_name: z.string().optional(),
});

export type PostPayload = z.infer<typeof postPayloadSchema>;

export { DEFAULT_AUTHOR_NAME };
