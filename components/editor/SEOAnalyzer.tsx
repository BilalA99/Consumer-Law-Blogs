"use client";

import type { Post } from "@/types/blog";
import {
  wordCount,
  containsH1,
  countTag,
  estimateReadingMinutes,
  makeCanonical,
} from "@/lib/blogUtils";

interface SEOAnalyzerProps {
  post: Post;
  contentHtml: string;
}

interface Issue {
  type: "error" | "warning" | "info";
  message: string;
}

export function SEOAnalyzer({ post, contentHtml }: SEOAnalyzerProps) {
  const issues: Issue[] = [];
  let score = 100;

  const metaTitle = (post.meta_title || post.title || "").trim();
  const metaDesc = (post.meta_description || post.summary || "").trim();
  const words = wordCount(contentHtml);
  const computedReading = estimateReadingMinutes(contentHtml);

  if (metaTitle.length === 0) {
    issues.push({ type: "error", message: "Meta title missing" });
    score -= 25;
  } else if (metaTitle.length < 30) {
    issues.push({ type: "warning", message: `Meta title short (${metaTitle.length} chars, 30–60 ideal)` });
    score -= 5;
  } else if (metaTitle.length > 60) {
    issues.push({ type: "warning", message: `Meta title long (${metaTitle.length} chars)` });
    score -= 5;
  }

  if (metaDesc.length === 0) {
    issues.push({ type: "warning", message: "Meta description missing" });
    score -= 10;
  } else if (metaDesc.length < 120) {
    issues.push({ type: "warning", message: `Meta description short (${metaDesc.length} chars, 120–160 ideal)` });
    score -= 3;
  } else if (metaDesc.length > 160) {
    issues.push({ type: "warning", message: `Meta description long (${metaDesc.length} chars)` });
    score -= 3;
  }

  const keywordsCount = Array.isArray(post.keywords) ? post.keywords.length : 0;
  if (keywordsCount < 3) {
    issues.push({ type: "warning", message: `Keywords: ${keywordsCount} (≥3 recommended)` });
    score -= 5;
  }

  if (containsH1(contentHtml)) {
    issues.push({ type: "error", message: "H1 in content (use H2/H3 only)" });
    score -= 30;
  }

  if (countTag(contentHtml, "h2") === 0 && contentHtml.trim()) {
    issues.push({ type: "warning", message: "No H2 in content" });
    score -= 5;
  }

  if (words > 0 && words < 300) {
    issues.push({ type: "warning", message: `Content short (${words} words, 300+ recommended)` });
    score -= 5;
  }
  if (words > 2000) {
    issues.push({ type: "info", message: `Content long (${words} words)` });
  }

  if (
    post.reading_minutes !== computedReading &&
    contentHtml.trim()
  ) {
    issues.push({
      type: "warning",
      message: `Reading time mismatch (stored: ${post.reading_minutes}, computed: ${computedReading})`,
    });
    score -= 3;
  }

  if (!(Array.isArray(post.faq) && post.faq.length > 0)) {
    issues.push({ type: "warning", message: "FAQ empty" });
    score -= 3;
  }
  if (!(Array.isArray(post.key_takeaways) && post.key_takeaways.length > 0)) {
    issues.push({ type: "warning", message: "Key takeaways empty" });
    score -= 3;
  }

  const hasImages =
    (post.thumbnail_url && post.thumbnail_url.trim()) ||
    (post.og_image_url && post.og_image_url.trim()) ||
    (Array.isArray(post.cdn_images) && post.cdn_images.length > 0);
  if (!hasImages) {
    issues.push({ type: "warning", message: "No images" });
    score -= 5;
  }

  const expectedCanonical = post.slug ? makeCanonical(post.slug) : "";
  if (!post.canonical_url?.trim()) {
    issues.push({ type: "warning", message: "Canonical URL missing" });
    score -= 5;
  } else if (expectedCanonical && post.canonical_url !== expectedCanonical) {
    issues.push({ type: "warning", message: "Canonical does not match slug-based URL" });
    score -= 3;
  }

  score = Math.max(0, Math.min(100, score));

  const errors = issues.filter((i) => i.type === "error");
  const warnings = issues.filter((i) => i.type === "warning");
  const infos = issues.filter((i) => i.type === "info");

  return (
    <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
      <h3 className="mb-2 font-semibold">SEO score</h3>
      <p
        className={`text-2xl font-bold ${
          score >= 80 ? "text-green-600" : score >= 50 ? "text-amber-600" : "text-red-600"
        } dark:${score >= 80 ? "text-green-400" : score >= 50 ? "text-amber-400" : "text-red-400"}`}
      >
        {score}/100
      </p>
      <div className="mt-3 space-y-2 text-sm">
        {errors.length > 0 && (
          <div>
            <p className="font-medium text-red-600 dark:text-red-400">Errors</p>
            <ul className="list-inside list-disc">
              {errors.map((i, k) => (
                <li key={k}>{i.message}</li>
              ))}
            </ul>
          </div>
        )}
        {warnings.length > 0 && (
          <div>
            <p className="font-medium text-amber-600 dark:text-amber-400">Warnings</p>
            <ul className="list-inside list-disc">
              {warnings.map((i, k) => (
                <li key={k}>{i.message}</li>
              ))}
            </ul>
          </div>
        )}
        {infos.length > 0 && (
          <div>
            <p className="font-medium text-zinc-500">Info</p>
            <ul className="list-inside list-disc">
              {infos.map((i, k) => (
                <li key={k}>{i.message}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
