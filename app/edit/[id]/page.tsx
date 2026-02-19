import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { BlogEditor } from "@/components/editor/BlogEditor";
import type { Post } from "@/types/blog";

async function getPost(id: string): Promise<Post | null> {
  const { data, error } = await supabaseAdmin
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return {
    ...data,
    id: data.id != null ? String(data.id) : undefined,
  } as Post;
}

export default async function EditPostPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const post = await getPost(id);

  if (!post) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Post not found</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          The post with ID <code>{id}</code> could not be found.
        </p>
        <Link href="/" className="text-blue-600 hover:underline dark:text-blue-400">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Edit: {post.title || post.slug || "Untitled"}</h1>
      <BlogEditor initialPost={post} mode="edit" />
    </div>
  );
}
