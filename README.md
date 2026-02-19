# Consumer Law Florida – Blog CMS (Repo B)

Standalone Next.js App Router CMS for managing Consumer Law Florida blog posts. Drafts are created, edited, and published here; the public website (Repo A) is read-only and consumes published posts via anon key and RLS.

## Tech stack

- Next.js 14+ App Router
- TypeScript
- Tailwind CSS
- Supabase (`public.posts`)

## Environment variables

Create `.env.local` in the project root with:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Use the value Supabase shows as "publishable"** in the UI (e.g. `sb_publishable_...`). The env name stays as `NEXT_PUBLIC_SUPABASE_ANON_KEY` for consistency. |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server-only; never expose to the browser). Use the JWT from Project Settings → API → `service_role` if the `sb_secret_...` key does not work with this client. |

Copy from `.env.local.example` and fill in your values.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Security

- All CREATE/UPDATE/DELETE go through server API routes using `SUPABASE_SERVICE_ROLE_KEY`.
- The service role key is never sent to the browser or imported in client components.
- No authentication in the current sprint; protection can be added later.

## Smoke tests

After setting up `.env.local` and ensuring the Supabase `public.posts` table exists (with columns matching the Post type and a unique constraint on `slug`):

1. **Dashboard**: Start dev server (`npm run dev`), visit `/` — stats and recent posts load.
2. **Create**: Visit `/new`, fill title and a section, click **Save Draft** — redirects to `/edit/[id]`.
3. **Structure**: In edit, add sections with H2/H3; raw HTML panel shows generated structure.
4. **H1 block**: If content contains `<h1>`, Save/Publish is blocked (client and server return error).
5. **Publish**: Fix any errors, confirm warnings in the modal, click **Publish** — status becomes published, `date_published` set.
6. **Delete**: On edit screen, click **Delete** — post is removed and you are redirected to `/`.

## Troubleshooting

**Posts don’t show in Dashboard or Manage (Repo B)**  
- The Dashboard and Manage pages now show a clear error if Supabase returns one. Check that `.env.local` has the correct `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for the same project where the data lives.  
- If you use the legacy JWT keys, set `SUPABASE_SERVICE_ROLE_KEY` to the **service_role** JWT from Supabase Dashboard → Project Settings → API (not the `sb_secret_...` value if that fails).  
- Pages use `dynamic = "force-dynamic"` so the list is not cached; refresh the page after adding a post.

**Post is in Supabase but doesn’t show on the public website (Repo A)**  
- Repo A is read-only and should only show **published** posts (anon key + RLS).  
- In Supabase, set the post’s `status` to `published` (and optionally `date_published`). In this CMS, use **Publish** instead of **Save Draft** so the post is stored as published.  
- Ensure Repo A’s RLS policy for `public.posts` allows `SELECT` for the anon role where `status = 'published'` (or your chosen rule).  
- The public site must be configured to fetch from this Supabase project and to display posts returned by that query.
