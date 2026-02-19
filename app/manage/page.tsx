import { PostsTable } from "@/components/cms/PostsTable";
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

export default async function ManagePage() {
  const { posts, error } = await getPosts();

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Manage Posts</h1>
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
      <h1 className="text-2xl font-bold">Manage Posts</h1>
      <PostsTable posts={posts} />
    </div>
  );
}
