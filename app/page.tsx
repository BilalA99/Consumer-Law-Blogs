import Link from "next/link";
import { StatsCards } from "@/components/cms/StatsCards";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import type { Post } from "@/types/blog";

export const dynamic = "force-dynamic";

async function getPosts(): Promise<{ posts: Post[]; error: string | null }> {
  const { data, error } = await supabaseAdmin
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { posts: [], error: error.message };
  }

  const posts = (data ?? []).map((p: Post) => ({
    ...p,
    id: p.id != null ? String(p.id) : undefined,
  }));
  return { posts, error: null };
}

export default async function DashboardPage() {
  const { posts, error } = await getPosts();
  const published = posts.filter((p) => p.status === "published").length;
  const drafts = posts.filter((p) => p.status === "draft").length;
  const recent = posts.slice(0, 10);

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          <p className="font-medium">Could not load posts</p>
          <p className="mt-1 text-sm">{error}</p>
          <p className="mt-2 text-sm opacity-90">
            Check that .env.local has the correct NEXT_PUBLIC_SUPABASE_URL and
            SUPABASE_SERVICE_ROLE_KEY for this project.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <StatsCards total={posts.length} published={published} drafts={drafts} />
      <section>
        <h2 className="mb-3 text-lg font-semibold">Recent posts</h2>
        <ul className="space-y-2">
          {recent.length === 0 ? (
            <li className="text-zinc-500">No posts yet.</li>
          ) : (
            recent.map((post) => (
              <li key={post.id ?? post.slug} className="flex items-center gap-4">
                <Link
                  href={`/edit/${post.id}`}
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  {post.title || post.slug || "Untitled"}
                </Link>
                <span
                  className={
                    post.status === "published"
                      ? "rounded bg-green-100 px-2 py-0.5 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      : "rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                  }
                >
                  {post.status}
                </span>
                <span className="text-sm text-zinc-500">
                  {post.updated_at
                    ? new Date(post.updated_at).toLocaleDateString()
                    : post.created_at
                      ? new Date(post.created_at).toLocaleDateString()
                      : "—"}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
