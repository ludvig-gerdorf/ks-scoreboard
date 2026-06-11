# KS Scoreboard App — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fullscreen game-night scoreboard with animated real-time updates and an admin dashboard for team/point management, protected by Supabase auth.

**Architecture:** Next.js App Router with server components fetching initial data, client components subscribing to Supabase Realtime for live updates. Server Actions handle mutations. Framer Motion drives layout animations for position swaps.

**Tech Stack:** Next.js 15 (App Router), TypeScript, TailwindCSS v4, Supabase (Auth + Postgres + Storage + Realtime), Framer Motion.

---

## File Map

```
ks-scoreboard-app/
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx                  # Login page
│   │   ├── scoreboard/
│   │   │   └── page.tsx                  # Scoreboard (server, fetches initial data)
│   │   ├── dashboard/
│   │   │   └── page.tsx                  # Dashboard (server, fetches initial data)
│   │   ├── layout.tsx                    # Root layout
│   │   ├── page.tsx                      # Redirects to /scoreboard
│   │   └── globals.css                   # Global styles + Tailwind
│   ├── components/
│   │   ├── scoreboard/
│   │   │   ├── ScoreboardClient.tsx      # Client wrapper with realtime hook
│   │   │   ├── Podium.tsx                # Top-3 podium (2-1-3 layout)
│   │   │   ├── PodiumSlot.tsx            # Single podium position
│   │   │   ├── ScoreTable.tsx            # Animated rank table (positions 4+)
│   │   │   └── AnimatedScoreRow.tsx      # Single animated row
│   │   ├── dashboard/
│   │   │   ├── DashboardClient.tsx       # Client wrapper with realtime hook
│   │   │   ├── TeamCard.tsx              # Team card with edit + point controls
│   │   │   ├── PointControls.tsx         # +/- buttons
│   │   │   ├── CreateTeamForm.tsx        # Create team form with image upload
│   │   │   └── EditTeamModal.tsx         # Edit team modal
│   │   └── LoginForm.tsx                 # Login form (client component)
│   ├── hooks/
│   │   └── useRealtimeTeams.ts           # Supabase realtime subscription
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                 # Browser Supabase client
│   │   │   ├── server.ts                 # Server Supabase client
│   │   │   └── types.ts                  # DB types + Team interface
│   │   ├── actions/
│   │   │   ├── auth.ts                   # login, logout server actions
│   │   │   └── teams.ts                  # CRUD + adjustPoints server actions
│   │   └── utils.ts                      # sortByPoints, getImageUrl helpers
│   └── middleware.ts                     # Auth guard for all routes
├── public/
│   └── placeholder-avatar.svg            # Default team avatar
├── .env.local                            # Supabase credentials
├── next.config.ts                        # Image remote patterns
└── tailwind.config.ts                    # Custom color palette
```

---

## Task 1: Project Setup

**Files:**
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `.env.local`
- Create: `src/app/globals.css`

- [ ] **Step 1.1: Initialize Next.js in the existing directory**

```bash
cd /Users/ludvig/work/ks-scoreboard-app
npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*" --no-git
```

Choose: Yes to TypeScript, Yes to ESLint, Yes to Tailwind, Yes to src/, Yes to App Router, No to Turbopack (for stability), `@/*` for alias.

- [ ] **Step 1.2: Install dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr framer-motion
```

- [ ] **Step 1.3: Create `.env.local`**

```env
NEXT_PUBLIC_SUPABASE_URL=https://jwjeixeoadjbnixsesfi.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_aPKx_v82jhUCuURYgNrd0Q_4yV-mzVp
SUPABASE_SERVICE_ROLE_KEY=<SUPABASE_SECRET_KEY>
```

- [ ] **Step 1.4: Configure `next.config.ts` for Supabase images**

```ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'jwjeixeoadjbnixsesfi.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
}

export default config
```

- [ ] **Step 1.5: Configure `tailwind.config.ts` with custom colors**

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: {
            50:  '#f5f3ff',
            100: '#ede9fe',
            200: '#ddd6fe',
            300: '#c4b5fd',
            400: '#a78bfa',
            500: '#8b5cf6',
            600: '#7c3aed',
            700: '#6d28d9',
            800: '#5b21b6',
            900: '#4c1d95',
            950: '#2e1065',
          },
          orange: {
            400: '#fb923c',
            500: '#f97316',
            600: '#ea580c',
          },
        },
      },
      fontFamily: {
        display: ['var(--font-geist-sans)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 1.6: Replace `src/app/globals.css` with custom base styles**

```css
@import "tailwindcss";

:root {
  --background: #1a0533;
  --foreground: #ffffff;
}

body {
  background-color: var(--background);
  color: var(--foreground);
  font-family: var(--font-geist-sans), sans-serif;
}
```

- [ ] **Step 1.7: Verify the app starts**

```bash
npm run dev
```

Expected: App runs at `http://localhost:3000` with no errors.

- [ ] **Step 1.8: Commit**

```bash
git init
git add -A
git commit -m "chore: initialize Next.js project with Supabase and Framer Motion"
```

---

## Task 2: Supabase Database Schema

**Files:**
- No local files — run in Supabase SQL Editor

- [ ] **Step 2.1: Open Supabase SQL Editor**

Go to: `https://supabase.com/dashboard/project/jwjeixeoadjbnixsesfi/sql/new`

- [ ] **Step 2.2: Create the teams table**

```sql
create table teams (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  image_url  text,
  points     integer     not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger teams_updated_at
  before update on teams
  for each row execute function update_updated_at();
```

- [ ] **Step 2.3: Enable Row Level Security and add policies**

```sql
alter table teams enable row level security;

create policy "Authenticated users can read teams"
  on teams for select
  to authenticated
  using (true);

create policy "Authenticated users can insert teams"
  on teams for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update teams"
  on teams for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete teams"
  on teams for delete
  to authenticated
  using (true);
```

- [ ] **Step 2.4: Enable Realtime for the teams table**

```sql
alter publication supabase_realtime add table teams;
```

- [ ] **Step 2.5: Create the storage bucket for team images**

```sql
insert into storage.buckets (id, name, public)
values ('team-images', 'team-images', true)
on conflict do nothing;

create policy "Authenticated can upload team images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'team-images');

create policy "Public can view team images"
  on storage.objects for select
  using (bucket_id = 'team-images');

create policy "Authenticated can update team images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'team-images');

create policy "Authenticated can delete team images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'team-images');
```

- [ ] **Step 2.6: Verify schema**

In the Supabase Table Editor, confirm the `teams` table exists with columns: `id`, `name`, `image_url`, `points`, `created_at`, `updated_at`.

---

## Task 3: Supabase Auth User Setup

**Files:**
- No local files — done in Supabase dashboard

- [ ] **Step 3.1: Create the admin user in Supabase**

Go to: `https://supabase.com/dashboard/project/jwjeixeoadjbnixsesfi/auth/users`

Click "Add user" → "Create new user". Enter the email and password for the admin account. Note: this is the only user — no self-signup.

- [ ] **Step 3.2: Disable new user signups**

Go to: `https://supabase.com/dashboard/project/jwjeixeoadjbnixsesfi/auth/providers`

Under "Email" provider, disable "Allow new users to sign up". This prevents anyone from registering.

---

## Task 4: Supabase Client Libraries

**Files:**
- Create: `src/lib/supabase/types.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/utils.ts`

- [ ] **Step 4.1: Create `src/lib/supabase/types.ts`**

```ts
export interface Team {
  id: string
  name: string
  image_url: string | null
  points: number
  created_at: string
  updated_at: string
}
```

- [ ] **Step 4.2: Create `src/lib/utils.ts` with sortByPoints**

```ts
import type { Team } from '@/lib/supabase/types'

export function sortByPoints(teams: Team[]): Team[] {
  return [...teams].sort((a, b) => b.points - a.points)
}

export function getPublicImageUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/team-images/${path}`
}
```

- [ ] **Step 4.3: Write a unit test for `sortByPoints`**

Create `src/lib/__tests__/utils.test.ts`:

```ts
import { sortByPoints } from '../utils'
import type { Team } from '../supabase/types'

const makeTeam = (id: string, points: number): Team => ({
  id, points, name: `Team ${id}`, image_url: null,
  created_at: '', updated_at: ''
})

describe('sortByPoints', () => {
  it('sorts teams from highest to lowest points', () => {
    const teams = [makeTeam('a', 10), makeTeam('b', 30), makeTeam('c', 20)]
    const sorted = sortByPoints(teams)
    expect(sorted.map(t => t.id)).toEqual(['b', 'c', 'a'])
  })

  it('does not mutate the original array', () => {
    const teams = [makeTeam('a', 5), makeTeam('b', 10)]
    sortByPoints(teams)
    expect(teams[0].id).toBe('a')
  })

  it('returns empty array for empty input', () => {
    expect(sortByPoints([])).toEqual([])
  })
})
```

- [ ] **Step 4.4: Install test runner and run the test**

```bash
npm install --save-dev jest @types/jest ts-jest
```

Add to `package.json` scripts:
```json
"test": "jest"
```

Add `jest.config.ts`:
```ts
import type { Config } from 'jest'
const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
}
export default config
```

```bash
npm test -- src/lib/__tests__/utils.test.ts
```

Expected: 3 tests pass.

- [ ] **Step 4.5: Create `src/lib/supabase/client.ts`**

```ts
import { createBrowserClient } from '@supabase/ssr'
import type { Team } from './types'

export function createClient() {
  return createBrowserClient<{ public: { Tables: { teams: { Row: Team; Insert: Omit<Team, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Team, 'id' | 'created_at' | 'updated_at'>> } } } }>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 4.6: Create `src/lib/supabase/server.ts`**

```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Team } from './types'

type DB = { public: { Tables: { teams: { Row: Team; Insert: Omit<Team, 'id' | 'created_at' | 'updated_at'>; Update: Partial<Omit<Team, 'id' | 'created_at' | 'updated_at'>> } } } }

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<DB>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 4.7: Commit**

```bash
git add src/lib
git commit -m "feat: add Supabase client utilities and sortByPoints with tests"
```

---

## Task 5: Auth Middleware + Server Actions

**Files:**
- Create: `src/middleware.ts`
- Create: `src/lib/actions/auth.ts`
- Create: `src/app/page.tsx`

- [ ] **Step 5.1: Create `src/middleware.ts`**

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const isLoginPage = request.nextUrl.pathname === '/login'

  if (!user && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user && isLoginPage) {
    return NextResponse.redirect(new URL('/scoreboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|placeholder-avatar.svg).*)',
  ],
}
```

- [ ] **Step 5.2: Create `src/lib/actions/auth.ts`**

```ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function login(
  _prevState: { error: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })
  if (error) return { error: error.message }
  redirect('/scoreboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
```

- [ ] **Step 5.3: Create `src/app/page.tsx`**

```ts
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/scoreboard')
}
```

- [ ] **Step 5.4: Commit**

```bash
git add src/middleware.ts src/lib/actions/auth.ts src/app/page.tsx
git commit -m "feat: add auth middleware and login/logout server actions"
```

---

## Task 6: Login Page

**Files:**
- Create: `src/components/LoginForm.tsx`
- Create: `src/app/login/page.tsx`

- [ ] **Step 6.1: Create `src/components/LoginForm.tsx`**

```tsx
'use client'

import { useActionState } from 'react'
import { login } from '@/lib/actions/auth'

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null)

  return (
    <form action={action} className="flex flex-col gap-4 w-full max-w-sm">
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm text-purple-200">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="px-4 py-2 rounded-lg bg-purple-900/50 border border-purple-700 text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="admin@example.com"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm text-purple-200">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="px-4 py-2 rounded-lg bg-purple-900/50 border border-purple-700 text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="••••••••"
        />
      </div>

      {state?.error && (
        <p className="text-red-400 text-sm">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 py-2 px-6 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold transition-colors"
      >
        {pending ? 'Logger ind...' : 'Log ind'}
      </button>
    </form>
  )
}
```

- [ ] **Step 6.2: Create `src/app/login/page.tsx`**

```tsx
import { LoginForm } from '@/components/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-purple-950 to-purple-900">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">🎮 KS Scoreboard</h1>
        <p className="text-purple-300">Log ind for at fortsætte</p>
      </div>
      <div className="bg-purple-950/60 border border-purple-800 rounded-2xl p-8 shadow-2xl w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  )
}
```

- [ ] **Step 6.3: Manual test — Login flow**

```bash
npm run dev
```

1. Open `http://localhost:3000` — confirm redirect to `/login`
2. Enter wrong credentials — confirm error message appears
3. Enter correct credentials (from Task 3) — confirm redirect to `/scoreboard` (will show empty page for now)

- [ ] **Step 6.4: Commit**

```bash
git add src/components/LoginForm.tsx src/app/login/
git commit -m "feat: add login page with form validation and error feedback"
```

---

## Task 7: Team Server Actions

**Files:**
- Create: `src/lib/actions/teams.ts`

- [ ] **Step 7.1: Create `src/lib/actions/teams.ts`**

```ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTeam(formData: FormData): Promise<{ error?: string }> {
  const supabase = await createClient()
  const name = (formData.get('name') as string).trim()
  const imageFile = formData.get('image') as File | null

  if (!name) return { error: 'Team name is required' }

  let image_url: string | null = null

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const path = `${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('team-images')
      .upload(path, imageFile)
    if (uploadError) return { error: uploadError.message }
    image_url = path
  }

  const { error } = await supabase.from('teams').insert({ name, image_url, points: 0 })
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}

export async function updateTeam(
  id: string,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const name = (formData.get('name') as string).trim()
  const imageFile = formData.get('image') as File | null

  if (!name) return { error: 'Team name is required' }

  const updates: { name: string; image_url?: string } = { name }

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const path = `${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('team-images')
      .upload(path, imageFile)
    if (uploadError) return { error: uploadError.message }
    updates.image_url = path
  }

  const { error } = await supabase.from('teams').update(updates).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}

export async function deleteTeam(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('teams').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return {}
}

export async function adjustPoints(
  id: string,
  delta: number
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: team, error: fetchError } = await supabase
    .from('teams')
    .select('points')
    .eq('id', id)
    .single()
  if (fetchError) return { error: fetchError.message }

  const newPoints = Math.max(0, team.points + delta)
  const { error } = await supabase
    .from('teams')
    .update({ points: newPoints })
    .eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}
```

- [ ] **Step 7.2: Commit**

```bash
git add src/lib/actions/teams.ts
git commit -m "feat: add team CRUD and point adjustment server actions"
```

---

## Task 8: Realtime Teams Hook

**Files:**
- Create: `src/hooks/useRealtimeTeams.ts`

- [ ] **Step 8.1: Create `src/hooks/useRealtimeTeams.ts`**

```ts
'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { sortByPoints } from '@/lib/utils'
import type { Team } from '@/lib/supabase/types'

export function useRealtimeTeams(initialTeams: Team[]) {
  const [teams, setTeams] = useState<Team[]>(sortByPoints(initialTeams))
  const previousOrderRef = useRef<string[]>(sortByPoints(initialTeams).map(t => t.id))

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('teams-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams' },
        (payload) => {
          setTeams((prev) => {
            previousOrderRef.current = prev.map(t => t.id)
            let next: Team[]
            if (payload.eventType === 'INSERT') {
              next = sortByPoints([...prev, payload.new as Team])
            } else if (payload.eventType === 'UPDATE') {
              next = sortByPoints(
                prev.map(t => (t.id === (payload.new as Team).id ? (payload.new as Team) : t))
              )
            } else {
              next = prev.filter(t => t.id !== (payload.old as { id: string }).id)
            }
            return next
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { teams, previousOrder: previousOrderRef.current }
}
```

- [ ] **Step 8.2: Commit**

```bash
git add src/hooks/useRealtimeTeams.ts
git commit -m "feat: add useRealtimeTeams hook with sorted real-time updates"
```

---

## Task 9: Scoreboard — Animated Row + Score Table

**Files:**
- Create: `src/components/scoreboard/AnimatedScoreRow.tsx`
- Create: `src/components/scoreboard/ScoreTable.tsx`

- [ ] **Step 9.1: Create `src/components/scoreboard/AnimatedScoreRow.tsx`**

```tsx
'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  rank: number
  isRising: boolean
}

export function AnimatedScoreRow({ team, rank, isRising }: Props) {
  const imageUrl = team.image_url
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/team-images/${team.image_url}`
    : null

  return (
    <motion.div
      layout
      layoutId={team.id}
      style={{ zIndex: isRising ? 10 : 1, position: 'relative' }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="flex items-center gap-4 px-6 py-3 bg-purple-900/40 border border-purple-700/50 rounded-xl backdrop-blur-sm"
    >
      <span className="w-8 text-center font-bold text-orange-400 text-lg">
        {rank}
      </span>
      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-purple-800">
        {imageUrl ? (
          <Image src={imageUrl} alt={team.name} width={40} height={40} className="object-cover w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg">
            {team.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <span className="flex-1 font-semibold text-white text-lg truncate">{team.name}</span>
      <span className="font-bold text-orange-400 text-xl tabular-nums">{team.points}</span>
    </motion.div>
  )
}
```

- [ ] **Step 9.2: Create `src/components/scoreboard/ScoreTable.tsx`**

```tsx
'use client'

import { AnimatePresence } from 'framer-motion'
import { AnimatedScoreRow } from './AnimatedScoreRow'
import type { Team } from '@/lib/supabase/types'

interface Props {
  teams: Team[]
  previousOrder: string[]
}

export function ScoreTable({ teams, previousOrder }: Props) {
  const tableTeams = teams.slice(3)
  if (tableTeams.length === 0) return null

  return (
    <div className="w-full max-w-2xl mx-auto px-4 flex flex-col gap-2">
      <div className="flex items-center gap-4 px-6 py-1 text-purple-400 text-sm font-medium uppercase tracking-wide">
        <span className="w-8 text-center">#</span>
        <span className="w-10"></span>
        <span className="flex-1">Hold</span>
        <span>Point</span>
      </div>
      <AnimatePresence>
        {tableTeams.map((team, i) => {
          const prevIndex = previousOrder.indexOf(team.id)
          const currIndex = i + 3
          const isRising = prevIndex !== -1 && prevIndex > currIndex
          return (
            <AnimatedScoreRow
              key={team.id}
              team={team}
              rank={i + 4}
              isRising={isRising}
            />
          )
        })}
      </AnimatePresence>
    </div>
  )
}
```

- [ ] **Step 9.3: Commit**

```bash
git add src/components/scoreboard/
git commit -m "feat: add animated score table with Framer Motion layout transitions"
```

---

## Task 10: Scoreboard — Podium

**Files:**
- Create: `src/components/scoreboard/PodiumSlot.tsx`
- Create: `src/components/scoreboard/Podium.tsx`

- [ ] **Step 10.1: Create `src/components/scoreboard/PodiumSlot.tsx`**

```tsx
import Image from 'next/image'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  position: 1 | 2 | 3
}

const podiumConfig = {
  1: { height: 'h-36', medal: '👑', labelColor: 'text-yellow-400', border: 'border-yellow-400', bg: 'from-yellow-900/40 to-purple-900/40', numberBg: 'bg-yellow-400' },
  2: { height: 'h-24', medal: '🥈', labelColor: 'text-gray-300', border: 'border-gray-400', bg: 'from-gray-700/40 to-purple-900/40', numberBg: 'bg-gray-400' },
  3: { height: 'h-16', medal: '🥉', labelColor: 'text-amber-600', border: 'border-amber-700', bg: 'from-amber-900/40 to-purple-900/40', numberBg: 'bg-amber-700' },
}

export function PodiumSlot({ team, position }: Props) {
  const config = podiumConfig[position]
  const imageUrl = team.image_url
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/team-images/${team.image_url}`
    : null

  return (
    <div className="flex flex-col items-center gap-2 w-40">
      {/* Team info above podium */}
      <div className="flex flex-col items-center gap-1">
        <div className={`w-20 h-20 rounded-full overflow-hidden border-4 ${config.border} bg-purple-800 shadow-lg`}>
          {imageUrl ? (
            <Image src={imageUrl} alt={team.name} width={80} height={80} className="object-cover w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
              {team.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <span className="text-white font-semibold text-sm text-center leading-tight max-w-full truncate px-1">
          {team.name}
        </span>
        <span className={`font-bold text-xl ${config.labelColor} tabular-nums`}>
          {team.points}
        </span>
      </div>

      {/* Podium block */}
      <div
        className={`w-full ${config.height} rounded-t-xl bg-gradient-to-b ${config.bg} border-t-2 border-l border-r ${config.border} flex items-center justify-center shadow-lg`}
      >
        <span className={`text-white font-black text-3xl`}>{position}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 10.2: Create `src/components/scoreboard/Podium.tsx`**

```tsx
import { PodiumSlot } from './PodiumSlot'
import type { Team } from '@/lib/supabase/types'

interface Props {
  teams: Team[]
}

export function Podium({ teams }: Props) {
  const first = teams[0]
  const second = teams[1]
  const third = teams[2]

  return (
    <div className="flex items-end justify-center gap-4 px-8">
      {second ? (
        <PodiumSlot team={second} position={2} />
      ) : (
        <div className="w-40" />
      )}
      {first ? (
        <PodiumSlot team={first} position={1} />
      ) : (
        <div className="w-40" />
      )}
      {third ? (
        <PodiumSlot team={third} position={3} />
      ) : (
        <div className="w-40" />
      )}
    </div>
  )
}
```

- [ ] **Step 10.3: Commit**

```bash
git add src/components/scoreboard/PodiumSlot.tsx src/components/scoreboard/Podium.tsx
git commit -m "feat: add podium component with 2-1-3 layout and team images"
```

---

## Task 11: Scoreboard Page

**Files:**
- Create: `src/components/scoreboard/ScoreboardClient.tsx`
- Create: `src/app/scoreboard/page.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 11.1: Create `src/components/scoreboard/ScoreboardClient.tsx`**

```tsx
'use client'

import { Podium } from './Podium'
import { ScoreTable } from './ScoreTable'
import { useRealtimeTeams } from '@/hooks/useRealtimeTeams'
import type { Team } from '@/lib/supabase/types'

interface Props {
  initialTeams: Team[]
}

export function ScoreboardClient({ initialTeams }: Props) {
  const { teams, previousOrder } = useRealtimeTeams(initialTeams)

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-purple-950 via-purple-900 to-purple-950 overflow-hidden">
      {/* Background decorative orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center py-8 gap-10">
        <h1 className="text-4xl font-black text-white tracking-tight">
          🏆 <span className="text-orange-400">Scoreboard</span>
        </h1>

        {teams.length === 0 && (
          <p className="text-purple-400 text-lg">Ingen hold endnu</p>
        )}

        {teams.length > 0 && <Podium teams={teams} />}

        {teams.length > 3 && (
          <ScoreTable teams={teams} previousOrder={previousOrder} />
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 11.2: Create `src/app/scoreboard/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import { ScoreboardClient } from '@/components/scoreboard/ScoreboardClient'

export const dynamic = 'force-dynamic'

export default async function ScoreboardPage() {
  const supabase = await createClient()
  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false })

  return <ScoreboardClient initialTeams={teams ?? []} />
}
```

- [ ] **Step 11.3: Update `src/app/layout.tsx` to remove default padding and set dark background**

Replace the body className in `layout.tsx` with:
```tsx
<body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-purple-950`}>
```

Remove the default `className="..."` from `<main>` if present (it wraps in page.tsx, not layout.tsx by default).

- [ ] **Step 11.4: Manual test — Scoreboard page**

```bash
npm run dev
```

1. Log in and navigate to `http://localhost:3000/scoreboard`
2. Confirm the page loads with "Ingen hold endnu" if no teams exist
3. In Supabase, insert a test team via SQL:
   ```sql
   insert into teams (name, points) values ('Team Alpha', 150), ('Team Beta', 200), ('Team Gamma', 100), ('Team Delta', 80);
   ```
4. Refresh the page — confirm podium shows top 3 in 2-1-3 order
5. In Supabase, run `update teams set points = 250 where name = 'Team Gamma'` — confirm scoreboard updates in real-time without page refresh, and positions animate

- [ ] **Step 11.5: Commit**

```bash
git add src/components/scoreboard/ScoreboardClient.tsx src/app/scoreboard/ src/app/layout.tsx
git commit -m "feat: add scoreboard page with real-time podium and animated rank table"
```

---

## Task 12: Dashboard — Point Controls + Team Card

**Files:**
- Create: `src/components/dashboard/PointControls.tsx`
- Create: `src/components/dashboard/TeamCard.tsx`

- [ ] **Step 12.1: Create `src/components/dashboard/PointControls.tsx`**

```tsx
'use client'

import { useState, useTransition } from 'react'
import { adjustPoints } from '@/lib/actions/teams'

interface Props {
  teamId: string
  points: number
}

export function PointControls({ teamId, points }: Props) {
  const [isPending, startTransition] = useTransition()
  const [displayPoints, setDisplayPoints] = useState(points)

  function handleAdjust(delta: number) {
    const next = Math.max(0, displayPoints + delta)
    setDisplayPoints(next)
    startTransition(() => {
      adjustPoints(teamId, delta)
    })
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => handleAdjust(-1)}
        disabled={isPending || displayPoints === 0}
        className="w-9 h-9 rounded-full bg-purple-800 hover:bg-purple-700 disabled:opacity-40 text-white font-bold text-xl flex items-center justify-center transition-colors"
        aria-label="Remove point"
      >
        −
      </button>
      <span className="text-white font-bold text-xl tabular-nums w-10 text-center">
        {displayPoints}
      </span>
      <button
        onClick={() => handleAdjust(1)}
        disabled={isPending}
        className="w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-white font-bold text-xl flex items-center justify-center transition-colors"
        aria-label="Add point"
      >
        +
      </button>
    </div>
  )
}
```

- [ ] **Step 12.2: Create `src/components/dashboard/TeamCard.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { deleteTeam } from '@/lib/actions/teams'
import { PointControls } from './PointControls'
import { EditTeamModal } from './EditTeamModal'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
}

export function TeamCard({ team }: Props) {
  const [showEdit, setShowEdit] = useState(false)
  const imageUrl = team.image_url
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/team-images/${team.image_url}`
    : null

  return (
    <div className="flex items-center gap-4 p-4 bg-purple-900/50 border border-purple-700 rounded-xl">
      <div className="w-14 h-14 rounded-full overflow-hidden bg-purple-800 flex-shrink-0">
        {imageUrl ? (
          <Image src={imageUrl} alt={team.name} width={56} height={56} className="object-cover w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
            {team.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-white font-semibold truncate">{team.name}</h3>
      </div>

      <PointControls teamId={team.id} points={team.points} />

      <button
        onClick={() => setShowEdit(true)}
        className="p-2 text-purple-300 hover:text-white transition-colors"
        aria-label="Edit team"
      >
        ✏️
      </button>

      <button
        onClick={async () => {
          if (confirm(`Slet holdet "${team.name}"?`)) {
            await deleteTeam(team.id)
          }
        }}
        className="p-2 text-purple-300 hover:text-red-400 transition-colors"
        aria-label="Delete team"
      >
        🗑️
      </button>

      {showEdit && <EditTeamModal team={team} onClose={() => setShowEdit(false)} />}
    </div>
  )
}
```

- [ ] **Step 12.3: Commit**

```bash
git add src/components/dashboard/PointControls.tsx src/components/dashboard/TeamCard.tsx
git commit -m "feat: add PointControls and TeamCard dashboard components"
```

---

## Task 13: Dashboard — Create Team + Edit Team Modals

**Files:**
- Create: `src/components/dashboard/CreateTeamForm.tsx`
- Create: `src/components/dashboard/EditTeamModal.tsx`

- [ ] **Step 13.1: Create `src/components/dashboard/CreateTeamForm.tsx`**

```tsx
'use client'

import { useState, useTransition, useRef } from 'react'
import { createTeam } from '@/lib/actions/teams'

export function CreateTeamForm() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createTeam(formData)
      if (result.error) {
        setError(result.error)
      } else {
        formRef.current?.reset()
      }
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 bg-purple-900/50 border border-purple-700 rounded-xl">
      <h2 className="text-white font-bold text-lg">Opret nyt hold</h2>

      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm text-purple-300">Holdnavn</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          placeholder="Skriv holdets navn..."
          className="px-4 py-2 rounded-lg bg-purple-950/50 border border-purple-700 text-white placeholder-purple-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="image" className="text-sm text-purple-300">Billede (valgfrit)</label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          className="text-purple-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-500 file:text-white file:cursor-pointer"
        />
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="py-2 px-6 bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
      >
        {isPending ? 'Opretter...' : 'Opret hold'}
      </button>
    </form>
  )
}
```

- [ ] **Step 13.2: Create `src/components/dashboard/EditTeamModal.tsx`**

```tsx
'use client'

import { useState, useTransition } from 'react'
import { updateTeam } from '@/lib/actions/teams'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  onClose: () => void
}

export function EditTeamModal({ team, onClose }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateTeam(team.id, formData)
      if (result.error) {
        setError(result.error)
      } else {
        onClose()
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-purple-950 border border-purple-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-white font-bold text-lg mb-4">Rediger hold</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-name" className="text-sm text-purple-300">Holdnavn</label>
            <input
              id="edit-name"
              name="name"
              type="text"
              required
              defaultValue={team.name}
              className="px-4 py-2 rounded-lg bg-purple-900/50 border border-purple-700 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="edit-image" className="text-sm text-purple-300">Nyt billede (valgfrit)</label>
            <input
              id="edit-image"
              name="image"
              type="file"
              accept="image/*"
              className="text-purple-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-500 file:text-white file:cursor-pointer"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 justify-end mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg border border-purple-700 text-purple-300 hover:text-white transition-colors"
            >
              Annuller
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
            >
              {isPending ? 'Gemmer...' : 'Gem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 13.3: Commit**

```bash
git add src/components/dashboard/CreateTeamForm.tsx src/components/dashboard/EditTeamModal.tsx
git commit -m "feat: add CreateTeamForm and EditTeamModal with image upload"
```

---

## Task 14: Dashboard Client + Page

**Files:**
- Create: `src/components/dashboard/DashboardClient.tsx`
- Create: `src/app/dashboard/page.tsx`

- [ ] **Step 14.1: Create `src/components/dashboard/DashboardClient.tsx`**

```tsx
'use client'

import { useRealtimeTeams } from '@/hooks/useRealtimeTeams'
import { TeamCard } from './TeamCard'
import { CreateTeamForm } from './CreateTeamForm'
import { logout } from '@/lib/actions/auth'
import type { Team } from '@/lib/supabase/types'

interface Props {
  initialTeams: Team[]
}

export function DashboardClient({ initialTeams }: Props) {
  const { teams } = useRealtimeTeams(initialTeams)

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-950 to-purple-900">
      <header className="sticky top-0 z-10 border-b border-purple-800 bg-purple-950/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">🎮 Dashboard</h1>
          <div className="flex items-center gap-4">
            <a href="/scoreboard" className="text-purple-300 hover:text-orange-400 text-sm transition-colors">
              Vis scoreboard →
            </a>
            <form action={logout}>
              <button type="submit" className="text-sm text-purple-400 hover:text-white transition-colors">
                Log ud
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-8">
        <CreateTeamForm />

        <section>
          <h2 className="text-white font-bold text-lg mb-4">
            Hold ({teams.length})
          </h2>
          {teams.length === 0 ? (
            <p className="text-purple-400">Ingen hold endnu. Opret et hold ovenfor.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {teams.map((team) => (
                <TeamCard key={team.id} team={team} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
```

- [ ] **Step 14.2: Create `src/app/dashboard/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from '@/components/dashboard/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false })

  return <DashboardClient initialTeams={teams ?? []} />
}
```

- [ ] **Step 14.3: Manual test — Full dashboard flow**

```bash
npm run dev
```

1. Navigate to `http://localhost:3000/dashboard`
2. Create a new team with a name — confirm it appears in the list
3. Create a team with an image — confirm the image uploads and displays
4. Click ✏️ on a team — edit the name, confirm it saves
5. Click + several times on a team — confirm points increment
6. Click − to reduce points — confirm they decrease (stops at 0)
7. Open scoreboard in another tab — confirm points update in real-time
8. Delete a team — confirm it disappears

- [ ] **Step 14.4: Commit**

```bash
git add src/components/dashboard/DashboardClient.tsx src/app/dashboard/
git commit -m "feat: add dashboard page with team management and real-time sync"
```

---

## Task 15: Public Placeholder Avatar + Final Polish

**Files:**
- Create: `public/placeholder-avatar.svg`

- [ ] **Step 15.1: Create a placeholder SVG avatar**

Create `public/placeholder-avatar.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="50" fill="#4c1d95"/>
  <circle cx="50" cy="38" r="18" fill="#7c3aed"/>
  <ellipse cx="50" cy="85" rx="30" ry="20" fill="#7c3aed"/>
</svg>
```

- [ ] **Step 15.2: Full end-to-end test**

1. Open scoreboard in fullscreen: Press F11 or use browser fullscreen
2. In dashboard, create 5 teams with names and images
3. Give them points so the ranking is clear
4. Change points on a team so it jumps over another — confirm the animation shows rising team going above falling team
5. Verify the top 3 always show on the podium in 2-1-3 order
6. Log out — confirm redirect to `/login`
7. Try accessing `/dashboard` while logged out — confirm redirect to `/login`

- [ ] **Step 15.3: Final commit**

```bash
git add -A
git commit -m "feat: complete KS scoreboard app — podium, scoreboard, dashboard, auth"
```

---

## Self-Review

### Spec coverage check

| Requirement | Task |
|---|---|
| Scoreboard page | Task 11 |
| Top-3 podium (2-1-3) | Task 10 |
| Team image, name, points on podium | Task 10 |
| Traditional table below podium | Task 9 |
| Rows: position, image, name, points | Task 9 |
| Real-time updates | Task 8, 11 |
| Animated position swaps (rising over, falling under) | Task 9 |
| Dashboard: create team | Task 13 |
| Dashboard: upload image | Task 13 |
| Dashboard: edit team | Task 13 |
| Dashboard: +/- point controls | Task 12 |
| Colors: purple, orange, white | Task 1 + all components |
| Login system (no signup) | Task 3, 5, 6 |
| All pages protected | Task 5 |

All requirements covered.

### Placeholder scan

No TBDs, no "implement later", no missing code blocks.

### Type consistency

- `Team` interface defined in `types.ts` (Task 4), used consistently across all components
- `adjustPoints(id, delta)` signature defined in `teams.ts` (Task 7), called identically in `PointControls.tsx` (Task 12)
- `useRealtimeTeams` returns `{ teams, previousOrder }` (Task 8), destructured consistently in `ScoreboardClient` (Task 11) and `DashboardClient` (Task 14)
