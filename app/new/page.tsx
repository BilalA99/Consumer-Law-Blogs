import { BlogEditor } from "@/components/editor/BlogEditor";

export default function NewPostPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">New Post</h1>
      <BlogEditor initialPost={null} mode="create" />
    </div>
  );
}
