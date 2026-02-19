"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Post } from "@/types/blog";

type SortKey = "created_at" | "date_published";
type SortDir = "asc" | "desc";

interface PostsTableProps {
  posts: Post[];
}

export function PostsTable({ posts: initialPosts }: PostsTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const filtered = useMemo(() => {
    let list = initialPosts.filter((p) => {
      const matchSearch =
        !search ||
        p.title?.toLowerCase().includes(search.toLowerCase()) ||
        p.slug?.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        statusFilter === "all" ||
        p.status === statusFilter;
      return matchSearch && matchStatus;
    });

    list = [...list].sort((a, b) => {
      const aVal = sortKey === "created_at" ? a.created_at : a.date_published;
      const bVal = sortKey === "created_at" ? b.created_at : b.date_published;
      const aDate = aVal ? new Date(aVal).getTime() : 0;
      const bDate = bVal ? new Date(bVal).getTime() : 0;
      return sortDir === "asc" ? aDate - bDate : bDate - aDate;
    });

    return list;
  }, [initialPosts, search, statusFilter, sortKey, sortDir]);

  async function handleDelete(id: string | undefined) {
    if (!id || !confirm("Delete this post?")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) window.location.reload();
    else alert("Failed to delete");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <input
          type="search"
          placeholder="Search title or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
        />
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | "draft" | "published")
          }
          className="rounded border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
        >
          <option value="all">All</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Sort:</span>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
          >
            <option value="created_at">Created</option>
            <option value="date_published">Published</option>
          </select>
          <button
            type="button"
            onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
            className="rounded border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
          >
            {sortDir === "asc" ? "↑ Asc" : "↓ Desc"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded border dark:border-zinc-800">
        <table className="w-full text-left">
          <thead className="bg-zinc-100 dark:bg-zinc-800">
            <tr>
              <th className="p-3 font-medium">Title</th>
              <th className="p-3 font-medium">Slug</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Created</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((post) => (
              <tr
                key={post.id}
                className="border-t border-zinc-200 dark:border-zinc-700"
              >
                <td className="p-3">{post.title || "—"}</td>
                <td className="p-3 font-mono text-sm">{post.slug || "—"}</td>
                <td className="p-3">
                  <span
                    className={
                      post.status === "published"
                        ? "rounded bg-green-100 px-2 py-0.5 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        : "rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                    }
                  >
                    {post.status}
                  </span>
                </td>
                <td className="p-3 text-sm text-zinc-500">
                  {post.created_at
                    ? new Date(post.created_at).toLocaleDateString()
                    : "—"}
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <Link
                      href={`/edit/${post.id}`}
                      className="text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => post.id && handleDelete(post.id)}
                      className="text-red-600 hover:underline dark:text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <p className="text-center text-zinc-500">No posts match.</p>
      )}
    </div>
  );
}
