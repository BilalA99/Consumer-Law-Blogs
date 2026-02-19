"use client";

import Link from "next/link";

export function NavBar() {
  return (
    <nav className="border-b bg-white dark:bg-zinc-900 dark:border-zinc-800">
      <div className="container mx-auto px-4">
        <div className="flex h-14 items-center gap-6">
          <Link
            href="/"
            className="font-semibold text-zinc-900 dark:text-white hover:underline"
          >
            Dashboard
          </Link>
          <Link
            href="/manage"
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          >
            Manage
          </Link>
          <Link
            href="/new"
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          >
            New Post
          </Link>
        </div>
      </div>
    </nav>
  );
}
