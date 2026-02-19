"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Post } from "@/types/blog";
import { slugify, normalizeSlugInput, makeCanonical, estimateReadingMinutes } from "@/lib/blogUtils";
import { sectionsToHTML, htmlToSections } from "@/components/blog/contentStructureUtils";
import { computePublishErrors, computePublishWarnings } from "@/lib/publishGate";
import { BlogContentStructureEditor } from "@/components/blog/BlogContentStructureEditor";
import { TagInput } from "./TagInput";
import { TakeawaysInput } from "./TakeawaysInput";
import { FAQEditor } from "./FAQEditor";
import { CDNImageManager } from "./CDNImageManager";
import { PreviewTabs } from "./PreviewTabs";
import { SEOAnalyzer } from "./SEOAnalyzer";
import { PublishGateModal } from "./PublishGateModal";
import { emptyPost } from "@/lib/emptyPost";

interface BlogEditorProps {
  initialPost: Post | null;
  mode: "create" | "edit";
}

function initialPostWithKeywords(initial: Post | null): Post {
  if (!initial) return emptyPost();
  const keywords =
    initial.keywords?.length > 0
      ? initial.keywords
      : initial.meta_keywords
        ? initial.meta_keywords.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
  return { ...initial, keywords };
}

export function BlogEditor({ initialPost, mode }: BlogEditorProps) {
  const router = useRouter();
  const [post, setPost] = useState<Post>(() => initialPostWithKeywords(initialPost));
  const [sections, setSections] = useState(() =>
    initialPost?.content_html
      ? htmlToSections(initialPost.content_html)
      : [{ title: "Content", h2_header: "Content", content_html: "", subsections: [] }]
  );
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showSeoAnalyzer, setShowSeoAnalyzer] = useState(true);
  const [showRawHtml, setShowRawHtml] = useState(false);

  const contentHtml = useMemo(
    () => sectionsToHTML(sections),
    [sections]
  );

  useEffect(() => {
    setPost((p) => ({
      ...p,
      content_html: contentHtml,
      reading_minutes: estimateReadingMinutes(contentHtml),
    }));
  }, [contentHtml]);

  const updatePost = useCallback((patch: Partial<Post>) => {
    setPost((p) => ({ ...p, ...patch }));
    setActionFeedback(null);
  }, []);

  /** Build a payload the API will accept: only expected fields, coerced types. */
  function buildPayload(overrides: { status: Post["status"]; date_published?: string | null }) {
    const slug = post.slug ? slugify(post.slug) : post.slug;
    const metaKeywords =
      (post.keywords?.length ? post.keywords.join(", ") : null) ?? post.meta_keywords ?? null;
    const faq = Array.isArray(post.faq)
      ? post.faq.map((item) => ({
          question: String(item?.question ?? ""),
          answer: String(item?.answer ?? ""),
        }))
      : [];
    return {
      slug: slug || undefined,
      title: post.title || undefined,
      summary: post.summary ?? null,
      content_html: post.content_html ?? null,
      meta_title: post.meta_title ?? null,
      meta_description: post.meta_description ?? null,
      meta_keywords: metaKeywords,
      keywords: Array.isArray(post.keywords) ? post.keywords : [],
      tags: Array.isArray(post.tags) ? post.tags : [],
      thumbnail_url: post.thumbnail_url ?? null,
      og_image_url: post.og_image_url ?? null,
      cdn_images: Array.isArray(post.cdn_images) ? post.cdn_images : [],
      key_takeaways: Array.isArray(post.key_takeaways) ? post.key_takeaways : [],
      faq,
      canonical_url: post.canonical_url ?? null,
      reading_minutes: post.reading_minutes ?? 1,
      status: overrides.status,
      date_published: overrides.date_published ?? post.date_published ?? null,
      author_name: post.author_name || "Consumer Law Florida Team",
      ...(post.id != null && { id: post.id }),
    };
  }

  const handleTitleChange = useCallback(
    (title: string) => {
      setPost((p) => {
        const next = { ...p, title };
        if (!slugTouched) {
          next.slug = slugify(title);
          next.canonical_url = title ? makeCanonical(slugify(title)) : null;
        }
        if (!p.meta_title?.trim() || p.meta_title === p.title) {
          next.meta_title = title || null;
        }
        return next;
      });
      setActionFeedback(null);
    },
    [slugTouched]
  );

  const handleSlugChange = useCallback(
    (slug: string) => {
      setSlugTouched(true);
      const normalized = normalizeSlugInput(slug);
      updatePost({ slug: normalized || slug });
      updatePost({
        canonical_url: normalized.trim() ? makeCanonical(slugify(normalized)) : null,
      });
    },
    [updatePost]
  );

  const handleSectionsChange = useCallback((newSections: typeof sections) => {
    setSections(newSections);
  }, []);

  async function saveDraft() {
    setIsSaving(true);
    setActionFeedback(null);
    const payload = buildPayload({ status: "draft" });
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionFeedback({
          type: "error",
          message: data.error || "Save failed",
        });
        return;
      }
      setPost((p) => ({ ...p, ...data, id: data.id != null ? String(data.id) : p.id }));
      setActionFeedback({ type: "success", message: "Draft saved." });
      if (mode === "create" && data.id) {
        router.replace(`/edit/${data.id}`);
      }
    } catch (e) {
      setActionFeedback({
        type: "error",
        message: e instanceof Error ? e.message : "Save failed",
      });
    } finally {
      setIsSaving(false);
    }
  }

  const publishErrors = useMemo(
    () => computePublishErrors(post, contentHtml),
    [post, contentHtml]
  );
  const publishWarnings = useMemo(
    () => computePublishWarnings(post, contentHtml),
    [post, contentHtml]
  );

  function openPublishModal() {
    setShowPublishModal(true);
  }

  async function confirmPublish() {
    if (publishErrors.length > 0) return;
    setShowPublishModal(false);
    setIsPublishing(true);
    setActionFeedback(null);
    const payload = buildPayload({
      status: "published",
      date_published: post.date_published || new Date().toISOString(),
    });
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionFeedback({
          type: "error",
          message: data.error || "Publish failed",
        });
        return;
      }
      setPost((p) => ({ ...p, ...data, id: data.id != null ? String(data.id) : p.id }));
      setActionFeedback({ type: "success", message: "Published." });
    } catch (e) {
      setActionFeedback({
        type: "error",
        message: e instanceof Error ? e.message : "Publish failed",
      });
    } finally {
      setIsPublishing(false);
    }
  }

  async function deletePost() {
    if (!post.id || !confirm("Delete this post?")) return;
    setActionFeedback(null);
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      // Full reload so the dashboard fetches fresh data and no longer shows the deleted post
      window.location.href = "/";
      return;
    }
    setActionFeedback({ type: "error", message: "Delete failed" });
  }

  const canonicalDisplay =
    post.slug?.trim()
      ? makeCanonical(slugify(post.slug))
      : post.canonical_url || "";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <h2 className="mb-2 text-lg font-semibold">Basics</h2>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Title"
                value={post.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  URL slug (kebab-case, e.g. my-blog-post)
                </label>
                <input
                  type="text"
                  placeholder="e.g. consumer-rights-florida"
                  value={post.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  onBlur={() => {
                    const trimmed = slugify(post.slug);
                    if (post.slug !== trimmed && trimmed) {
                      updatePost({
                        slug: trimmed,
                        canonical_url: makeCanonical(trimmed),
                      });
                    }
                  }}
                  className="w-full rounded border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-800"
                />
              </div>
              <textarea
                placeholder="Summary"
                value={post.summary ?? ""}
                onChange={(e) => updatePost({ summary: e.target.value || null })}
                rows={2}
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">SEO</h2>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Meta title (defaults to title)"
                value={post.meta_title ?? ""}
                onChange={(e) => updatePost({ meta_title: e.target.value || null })}
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
              <textarea
                placeholder="Meta description"
                value={post.meta_description ?? ""}
                onChange={(e) =>
                  updatePost({ meta_description: e.target.value || null })
                }
                rows={2}
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Keywords
                </label>
                <TagInput
                  value={post.keywords}
                  onChange={(v) =>
                    updatePost({
                      keywords: v,
                      meta_keywords: v.length ? v.join(", ") : null,
                    })
                  }
                  placeholder="Add keyword (used for SEO and meta tag)…"
                />
                <p className="mt-1 text-xs text-zinc-500">
                  Used for publish checks and JSON-LD. Add at least 3 for best SEO.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Tags
                </label>
                <TagInput
                  value={post.tags}
                  onChange={(v) => updatePost({ tags: v })}
                  placeholder="Add tag…"
                />
              </div>
              <input
                type="text"
                placeholder="Canonical URL"
                value={post.canonical_url ?? canonicalDisplay}
                onChange={(e) =>
                  updatePost({ canonical_url: e.target.value || null })
                }
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">Media</h2>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Thumbnail URL"
                value={post.thumbnail_url ?? ""}
                onChange={(e) =>
                  updatePost({
                    thumbnail_url: e.target.value.trim() || null,
                  })
                }
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
              <input
                type="text"
                placeholder="OG image URL"
                value={post.og_image_url ?? ""}
                onChange={(e) =>
                  updatePost({
                    og_image_url: e.target.value.trim() || null,
                  })
                }
                className="w-full rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              />
              <CDNImageManager
                urls={post.cdn_images ?? []}
                onChange={(v) => updatePost({ cdn_images: v })}
                postTitle={post.title}
              />
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">Content (sections)</h2>
            <BlogContentStructureEditor
              sections={sections}
              onChange={handleSectionsChange}
            />
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">Key takeaways</h2>
            <TakeawaysInput
              value={post.key_takeaways ?? []}
              onChange={(v) => updatePost({ key_takeaways: v })}
            />
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">FAQ</h2>
            <FAQEditor
              value={post.faq ?? []}
              onChange={(v) => updatePost({ faq: v })}
            />
          </section>

          <section>
            <button
              type="button"
              onClick={() => setShowRawHtml((v) => !v)}
              className="text-sm text-zinc-500 hover:underline"
            >
              {showRawHtml ? "Hide" : "Show"} raw HTML
            </button>
            {showRawHtml && (
              <textarea
                readOnly
                value={contentHtml}
                rows={12}
                className="mt-2 w-full rounded border border-zinc-300 bg-zinc-50 p-2 font-mono text-xs dark:border-zinc-600 dark:bg-zinc-900"
              />
            )}
          </section>
        </div>

        <div className="space-y-4">
          <div>
            <button
              type="button"
              onClick={() => setShowSeoAnalyzer((v) => !v)}
              className="text-sm text-zinc-500 hover:underline"
            >
              {showSeoAnalyzer ? "Hide" : "Show"} SEO Analyzer
            </button>
            {showSeoAnalyzer && (
              <SEOAnalyzer post={post} contentHtml={contentHtml} />
            )}
          </div>
          <PreviewTabs post={post} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <button
          type="button"
          onClick={saveDraft}
          disabled={isSaving}
          className="rounded border border-zinc-300 bg-white px-4 py-2 dark:border-zinc-600 dark:bg-zinc-800 disabled:opacity-50"
        >
          {isSaving ? "Saving…" : "Save Draft"}
        </button>
        <button
          type="button"
          onClick={openPublishModal}
          disabled={isPublishing}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isPublishing ? "Publishing…" : "Publish"}
        </button>
        {mode === "edit" && post.id && (
          <button
            type="button"
            onClick={deletePost}
            className="rounded border border-red-300 px-4 py-2 text-red-600 dark:border-red-700 dark:text-red-400"
          >
            Delete
          </button>
        )}
        {actionFeedback && (
          <span
            className={
              actionFeedback.type === "success"
                ? "text-sm text-green-600 dark:text-green-400"
                : "text-sm text-red-600 dark:text-red-400"
            }
          >
            {actionFeedback.message}
          </span>
        )}
      </div>

      {showPublishModal && (
        <PublishGateModal
          errors={publishErrors}
          warnings={publishWarnings}
          onConfirm={confirmPublish}
          onCancel={() => setShowPublishModal(false)}
        />
      )}
    </div>
  );
}
