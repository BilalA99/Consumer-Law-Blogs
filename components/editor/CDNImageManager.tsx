"use client";

import { useState } from "react";

const GENERIC_FILENAME_REGEX = /^(img|image|photo|pic|picture|thumb|thumbnail)[0-9_.-]*\.(jpg|jpeg|png|gif|webp)$/i;

function isGenericFilename(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    const filename = path.split("/").pop() || "";
    return GENERIC_FILENAME_REGEX.test(filename) || filename.length < 8;
  } catch {
    return false;
  }
}

function suggestAlt(title: string, index: number): string {
  const base = title?.trim() || "Blog image";
  return `${base} - image ${index + 1}`;
}

interface CDNImageManagerProps {
  urls: string[];
  onChange: (urls: string[]) => void;
  postTitle?: string;
}

export function CDNImageManager({
  urls,
  onChange,
  postTitle = "",
}: CDNImageManagerProps) {
  const [input, setInput] = useState("");
  const [loadStatus, setLoadStatus] = useState<Record<number, "loading" | "ok" | "error">>({});

  function addUrl() {
    const trimmed = input.trim();
    if (!trimmed || urls.includes(trimmed)) return;
    const next = [...urls, trimmed];
    onChange(next);
    setInput("");
    validateUrl(next.length - 1, trimmed);
  }

  function validateUrl(index: number, url: string) {
    setLoadStatus((s) => ({ ...s, [index]: "loading" }));
    const img = new Image();
    img.onload = () => setLoadStatus((s) => ({ ...s, [index]: "ok" }));
    img.onerror = () => setLoadStatus((s) => ({ ...s, [index]: "error" }));
    img.src = url;
  }

  function remove(index: number) {
    onChange(urls.filter((_, i) => i !== index));
    setLoadStatus((s) => {
      const next = { ...s };
      delete next[index];
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="url"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())}
          placeholder="Image URL"
          className="flex-1 rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
        />
        <button
          type="button"
          onClick={addUrl}
          className="rounded border border-zinc-300 px-4 py-2 dark:border-zinc-600"
        >
          Add
        </button>
      </div>

      <p className="rounded bg-amber-50 p-2 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
        <strong>SEO tip:</strong> Use descriptive filenames (e.g.{" "}
        <code>consumer-rights-florida-hero.jpg</code>) and add alt text when
        using images on the page.
      </p>

      <ul className="space-y-2">
        {urls.map((url, i) => (
          <li
            key={i}
            className="flex items-center gap-2 rounded border border-zinc-200 p-2 dark:border-zinc-700"
          >
            <span
              className={
                loadStatus[i] === "ok"
                  ? "text-green-600 dark:text-green-400"
                  : loadStatus[i] === "error"
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-500"
              }
            >
              {loadStatus[i] === "loading"
                ? "…"
                : loadStatus[i] === "ok"
                  ? "✓"
                  : loadStatus[i] === "error"
                    ? "✗"
                    : "○"}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm" title={url}>
              {url}
            </span>
            {isGenericFilename(url) && (
              <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                Generic name
              </span>
            )}
            <span
              className="text-xs text-zinc-500"
              title={`Alt suggestion: ${suggestAlt(postTitle, i)}`}
            >
              Alt: {suggestAlt(postTitle, i)}
            </span>
            <button
              type="button"
              onClick={() => remove(i)}
              className="text-red-600 dark:text-red-400"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
