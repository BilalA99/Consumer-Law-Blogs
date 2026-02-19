interface StatsCardsProps {
  total: number;
  published: number;
  drafts: number;
}

export function StatsCards({ total, published, drafts }: StatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-lg border bg-white p-4 dark:bg-zinc-900 dark:border-zinc-800">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Total posts</p>
        <p className="text-2xl font-semibold">{total}</p>
      </div>
      <div className="rounded-lg border bg-white p-4 dark:bg-zinc-900 dark:border-zinc-800">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Published</p>
        <p className="text-2xl font-semibold text-green-600 dark:text-green-400">
          {published}
        </p>
      </div>
      <div className="rounded-lg border bg-white p-4 dark:bg-zinc-900 dark:border-zinc-800">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Drafts</p>
        <p className="text-2xl font-semibold text-amber-600 dark:text-amber-400">
          {drafts}
        </p>
      </div>
    </div>
  );
}
