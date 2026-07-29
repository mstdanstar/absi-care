# FIXIFOOT

A finance tracker built with Next.js + Supabase. Admins manage users and record incomes/expenses; regular users have no access to the transactions ledger — enforced by Postgres Row Level Security (RLS), not just hidden in the UI.

## Stack

- Next.js 15 (App Router, TypeScript, Tailwind)
- Supabase (Auth + Postgres + RLS)
- `@supabase/ssr` for cookie-based sessions in server components and middleware

## Setup

### 1. Create a Supabase project

1. Go to <https://supabase.com>, sign in, and click **New project**.
2. Pick a name (e.g. `fixifoot`) and a strong database password.
3. Choose a region close to you and create the project. Wait ~1 minute for provisioning.

### 2. Run the SQL schema

1. In the Supabase dashboard, open **SQL Editor** → **New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

This creates the `profiles` and `transactions` tables, a signup trigger that seeds each profile (auto-assigning `admin` to `mstdanstar@gmail.com`), and RLS policies so only admins can read/write transactions.

### 3. Auth settings

- Open **Authentication → Providers → Email** and make sure email/password is enabled.
- If you want to skip email confirmation while developing, disable **Confirm email** in **Authentication → Settings**. Otherwise new signups will need to verify their email before they can sign in.

### 4. Environment variables

Copy the example file and fill in the values from your Supabase project (**Project Settings → API**):

```bash
cp .env.local.example .env.local
```

- `NEXT_PUBLIC_SUPABASE_URL` — the "Project URL"
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the "anon public" key

### 5. Run the app

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## How access is enforced

- The **middleware** redirects any unauthenticated request to `/login`.
- The `(app)` route group's server layout calls `requireUser()`; the `transactions` and `admin/users` pages additionally call `requireAdmin()` and redirect non-admins to `/`.
- Even if someone bypasses the UI and hits Supabase directly with a user token, **RLS blocks reads and writes on `transactions` for non-admins**. Non-admins receive an empty result set and cannot insert/update/delete.

## Bootstrapping the first admin

The founding admin is seeded automatically at signup: when a user registers with `mstdanstar@gmail.com`, the trigger assigns them the `admin` role. Any other user starts as `user` and can be promoted from **Users** (`/admin/users`).

## Project layout

```
src/
  app/
    (auth)/login, signup         # public
    (app)/                        # requires session
      page.tsx                    # dashboard
      transactions/               # admin only
      admin/users/                # admin only
  components/NavBar.tsx
  lib/
    auth.ts                       # getProfile, requireUser, requireAdmin
    supabase/{client,server,middleware,types}.ts
  middleware.ts
supabase/schema.sql               # run this in the Supabase SQL editor
```
