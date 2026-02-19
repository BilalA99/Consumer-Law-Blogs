"use client";

import { useState } from "react";
import type { Post } from "@/types/blog";
import { normalizeBlogContent } from "@/lib/normalize-blog-html";
import { buildBlogPostingJsonLd, buildFAQPageJsonLd } from "./StructuredDataPreview";

interface PreviewTabsProps {
  post: Post;
}

type Tab = "content" | "seo" | "json";

export function PreviewTabs({ post }: PreviewTabsProps) {
  const [tab, setTab] = useState<Tab>("content");

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-700">
      <div className="flex border-b border-zinc-200 dark:border-zinc-700">
        {(["content", "seo", "json"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 capitalize ${tab === t ? "border-b-2 border-blue-600 font-medium" : ""}`}
          >
            {t === "json" ? "JSON-LD" : t}
          </button>
        ))}
      </div>
      <div className="min-h-[200px] p-4">
        {tab === "content" && <ContentPreview post={post} />}
        {tab === "seo" && <SEOPreview post={post} />}
        {tab === "json" && <JsonLdPreview post={post} />}
      </div>
    </div>
  );
}

function ContentPreview({ post }: { post: Post }) {
  const image =
    post.thumbnail_url ||
    post.og_image_url ||
    (Array.isArray(post.cdn_images) && post.cdn_images[0]);

  const contentHtml = post.content_html
    ? normalizeBlogContent(post.content_html)
    : "";

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      <h1 className="text-2xl font-bold">{post.title || "Untitled"}</h1>
      {post.summary && <p className="text-zinc-600 dark:text-zinc-400">{post.summary}</p>}
      <p className="text-sm text-zinc-500">
        {post.author_name}
        {post.date_published && ` · ${new Date(post.date_published).toLocaleDateString()}`}
      </p>
      {(post.tags?.length ?? 0) > 0 && (
        <div className="flex gap-2">
          {post.tags?.map((t) => (
            <span key={t} className="rounded bg-zinc-200 px-2 py-0.5 text-xs dark:bg-zinc-700">
              {t}
            </span>
          ))}
        </div>
      )}
      {(post.key_takeaways?.length ?? 0) > 0 && (
        <div className="my-3">
          <h3 className="text-sm font-semibold">Key takeaways</h3>
          <ul className="list-disc pl-5">
            {post.key_takeaways?.map((k, i) => (
              <li key={i}>{k}</li>
            ))}
          </ul>
        </div>
      )}
      {image && (
        <img src={image} alt="" className="my-3 max-h-48 w-auto rounded object-cover" />
      )}
      {contentHtml && (
        <div
          className="blog-prose mt-3 border-t pt-3"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      )}
      {(post.faq?.length ?? 0) > 0 && (
        <div className="mt-4 border-t pt-3">
          <h3 className="text-sm font-semibold">FAQ</h3>
          <dl className="mt-2 space-y-2">
            {post.faq?.map((item, i) => (
              <div key={i}>
                <dt className="font-medium">{item.question}</dt>
                <dd className="ml-4 text-sm text-zinc-600 dark:text-zinc-400">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

function SEOPreview({ post }: { post: Post }) {
  const title = post.meta_title || post.title || "";
  const desc = post.meta_description || post.summary || "";
  const url = post.canonical_url || "";

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1 text-xs text-zinc-500">Google snippet</p>
        <div className="rounded border border-zinc-200 p-3 dark:border-zinc-700">
          <p className="text-blue-600 dark:text-blue-400">{url || "https://..."}</p>
          <p className="text-lg text-blue-800 dark:text-blue-300">{title || "Page title"}</p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{desc || "Description"}</p>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Title: {title.length} chars (30–60 ideal) · Description: {desc.length} chars
          (120–160 ideal)
        </p>
      </div>
      <div>
        <p className="mb-1 text-xs text-zinc-500">OG preview</p>
        <div className="flex max-w-md gap-3 rounded border border-zinc-200 p-3 dark:border-zinc-700">
          {(post.og_image_url || post.thumbnail_url) && (
            <img
              src={post.og_image_url || post.thumbnail_url || ""}
              alt=""
              className="h-24 w-32 rounded object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{title || "Title"}</p>
            <p className="line-clamp-2 text-sm text-zinc-500">{desc || "Description"}</p>
            <p className="text-xs text-zinc-400">consumerlawflorida.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function JsonLdPreview({ post }: { post: Post }) {
  const blog = buildBlogPostingJsonLd(post);
  const faq = buildFAQPageJsonLd(post);
  const scripts = [blog, ...(faq ? [faq] : [])];

  return (
    <div className="space-y-3">
      {scripts.map((script, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              {script["@type" as keyof object]}
            </span>
            <button
              type="button"
              onClick={() =>
                navigator.clipboard.writeText(JSON.stringify(script, null, 2))
              }
              className="rounded border px-2 py-1 text-xs"
            >
              Copy
            </button>
          </div>
          <pre className="max-h-64 overflow-auto rounded bg-zinc-100 p-2 text-xs dark:bg-zinc-800">
            {JSON.stringify(script, null, 2)}
          </pre>
        </div>
      ))}
    </div>
  );
}
