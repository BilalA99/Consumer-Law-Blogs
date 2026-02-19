import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  slugify,
  makeCanonical,
  estimateReadingMinutes,
  containsH1,
} from "@/lib/blogUtils";
import { postPayloadSchema, DEFAULT_AUTHOR_NAME } from "@/lib/postSchema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: error.code === "PGRST116" ? 404 : 500 }
      );
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = postPayloadSchema.safeParse(body);

    if (!parsed.success) {
      const flat = parsed.error.flatten();
      const firstField = flat.fieldErrors && Object.keys(flat.fieldErrors)[0];
      const firstMsg =
        firstField && flat.fieldErrors[firstField]?.length
          ? `${firstField}: ${(flat.fieldErrors[firstField] as string[])[0]}`
          : parsed.error.errors[0]?.message;
      const message = firstMsg ? `Validation failed — ${firstMsg}` : "Validation failed";
      return NextResponse.json(
        { error: message, details: flat },
        { status: 400 }
      );
    }

    const raw = parsed.data;
    const contentHtml = raw.content_html ?? "";
    const title = raw.title ?? "";
    const slug =
      raw.slug && raw.slug.trim() !== ""
        ? slugify(raw.slug)
        : title
          ? slugify(title)
          : "";

    if (!slug) {
      return NextResponse.json(
        { error: "slug or title is required" },
        { status: 400 }
      );
    }

    if (containsH1(contentHtml)) {
      return NextResponse.json(
        { error: "content_html must not contain <h1>. Use H2/H3 for structure." },
        { status: 400 }
      );
    }

    const readingMinutes = estimateReadingMinutes(contentHtml);
    const canonicalUrl =
      raw.canonical_url && raw.canonical_url.trim() !== ""
        ? raw.canonical_url
        : makeCanonical(slug);
    const metaTitle =
      raw.meta_title && raw.meta_title.trim() !== ""
        ? raw.meta_title
        : title || null;
    const authorName =
      raw.author_name && raw.author_name.trim() !== ""
        ? raw.author_name
        : DEFAULT_AUTHOR_NAME;

    let datePublished = raw.date_published ?? null;
    const status = raw.status ?? "draft";
    if (status === "published" && !datePublished) {
      datePublished = new Date().toISOString();
    }

    const payload = {
      slug,
      title: title || slug,
      summary: raw.summary ?? null,
      content_html: contentHtml || null,
      meta_title: metaTitle,
      meta_description: raw.meta_description ?? null,
      meta_keywords: raw.meta_keywords ?? null,
      keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
      tags: Array.isArray(raw.tags) ? raw.tags : [],
      thumbnail_url: raw.thumbnail_url && raw.thumbnail_url !== "" ? raw.thumbnail_url : null,
      og_image_url: raw.og_image_url && raw.og_image_url !== "" ? raw.og_image_url : null,
      cdn_images: Array.isArray(raw.cdn_images) ? raw.cdn_images : [],
      key_takeaways: Array.isArray(raw.key_takeaways) ? raw.key_takeaways : [],
      faq: Array.isArray(raw.faq) ? raw.faq : [],
      canonical_url: canonicalUrl,
      reading_minutes: readingMinutes,
      status,
      date_published: datePublished,
      author_name: authorName,
    };

    const { data, error } = await supabaseAdmin
      .from("posts")
      .upsert(payload, { onConflict: "slug" })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: error.code === "23505" ? 409 : 500 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
