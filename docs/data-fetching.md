# Data Fetching Guide

> **This document defines the strict, non-negotiable data-fetching conventions for this project.**
> All contributors must read and follow these rules before writing any data-fetching code.

---

## Overview

All data fetching in this application happens **exclusively in Server Components**. There are no API
route handlers for reading data, no client-side `fetch` calls, no SWR, and no React Query. Server
Components have direct, secure access to the database and to the authenticated user's identity via
Clerk — so there is no reason to add an extra network hop. Every database query is encapsulated in a
typed helper function that lives in `src/data/`, uses Drizzle ORM, and is always scoped to the
currently authenticated user's `userId`. Deviating from this pattern is a bug **and** a potential
security vulnerability.

---

## ⚡ The Golden Rules

> 🚨 **These rules are absolute. No exceptions without explicit architectural review.**

1. ✅ **Data MUST be fetched in Server Components.**
2. ❌ **Data MUST NOT be fetched in Route Handlers** (`app/api/*/route.ts`).
3. ❌ **Data MUST NOT be fetched in Client Components** — no `useEffect` + `fetch`, no SWR, no
   React Query, no third-party data-fetching library of any kind.
4. ❌ **Data MUST NOT be fetched via any other mechanism** (middleware, edge functions, etc.).
5. ✅ **All DB queries MUST go through helper functions in `src/data/`** — never query the database
   directly from a component or a server action.
6. ❌ **Raw SQL is NEVER allowed** — always use Drizzle ORM operators and the typed schema.
7. ✅ **Every helper function MUST scope queries to the authenticated user's `userId`.**
8. ❌ **A logged-in user MUST NOT be able to access another user's data** — missing a `userId`
   filter is a security vulnerability, not a minor oversight.

---

## Why Server Components?

Next.js 15 Server Components run exclusively on the server and are never sent to the browser as
JavaScript. This gives us three important properties:

| Property | Benefit |
|---|---|
| **No client bundle** | Database credentials, Drizzle queries, and schema definitions never ship to the browser. |
| **Direct DB access** | Queries run inside the same Node.js process — no HTTP round-trip to an API layer. |
| **Co-located auth** | `auth()` from `@clerk/nextjs/server` is available at the top of every server call, making it trivial to verify identity before touching the database. |
| **Type safety end-to-end** | Data returned from a helper is a fully-typed TypeScript value consumed directly by the component — no `JSON.parse`, no `as unknown as Foo`. |

There is simply no benefit to adding a Route Handler in the middle of this flow. Doing so would add
latency, require re-serialising data to JSON, and introduce a new surface area for auth bugs.

---

## The `src/data/` Layer

### Structure

Create one file per domain entity. Each file owns all read (and, optionally, write) helpers for
that domain:

```
src/
└── data/
    ├── workouts.ts      # getWorkoutsForDate, getWorkoutById, …
    ├── exercises.ts     # getExercises, getExerciseById, …
    ├── sets.ts          # getSetsForWorkoutExercise, …
    └── stats.ts         # getWeeklyVolume, getPersonalBests, …
```

> 💡 **One file per domain keeps helpers discoverable and avoids a monolithic "database utils"
> file that grows without bounds.**

### Helper Function Rules

Every function in `src/data/` **must**:

- Be `async`.
- Call `await auth()` as the **first** thing it does.
- Return early (empty value, `null`, or `[]`) — or throw — if `!userId`.
- Use `db` from `@/db` (the Drizzle instance).
- Use Drizzle ORM operators from `drizzle-orm` (`eq`, `and`, `gte`, `desc`, etc.).
- Include `eq(table.userId, userId)` (or equivalent) in every `WHERE` clause that touches
  user-owned data.

### Complete Example

```typescript
// src/data/workouts.ts
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq, and, gte, lt, desc } from 'drizzle-orm';

/**
 * Returns all workouts for the authenticated user on a given calendar date.
 * Returns an empty array if the user is not authenticated.
 *
 * @param dateStr - ISO date string, e.g. "2024-11-03"
 */
export async function getWorkoutsForDate(dateStr: string) {
  // 1. Verify identity — ALWAYS the first step.
  const { userId } = await auth();
  if (!userId) return [];

  // 2. Build date range for the requested day.
  const start = new Date(dateStr);
  const end = new Date(dateStr);
  end.setDate(end.getDate() + 1);

  // 3. Query via Drizzle ORM — NO raw SQL, ALWAYS filter by userId.
  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),   // ← mandatory: scope to this user
        gte(workouts.date, start),
        lt(workouts.date, end),
      ),
    )
    .orderBy(desc(workouts.date));
}

/**
 * Returns a single workout by ID, only if it belongs to the authenticated user.
 * Returns null if not found or if the user is not authenticated.
 */
export async function getWorkoutById(workoutId: number) {
  const { userId } = await auth();
  if (!userId) return null;

  const [workout] = await db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId),   // ← mandatory: prevents IDOR
      ),
    )
    .limit(1);

  return workout ?? null;
}
```

> ⚠️ **Notice that `eq(workouts.userId, userId)` appears in every query.** This is not optional.
> Omitting it would allow any authenticated user to read every other user's workouts.

---

## Using Helpers in Server Components

Import a helper directly into a Server Component and `await` it. No API call, no Route Handler, no
`useEffect`.

```typescript
// app/dashboard/[date]/page.tsx
import { getWorkoutsForDate } from '@/data/workouts';

interface Props {
  params: Promise<{ date: string }>;
}

// This component runs on the server — no "use client" directive.
export default async function DayPage({ params }: Props) {
  const { date } = await params;

  // Direct call to the data layer — no fetch(), no HTTP round-trip.
  const workouts = await getWorkoutsForDate(date);

  return (
    <main>
      <h1>Workouts for {date}</h1>
      {workouts.length === 0 ? (
        <p>No workouts logged for this day.</p>
      ) : (
        <ul>
          {workouts.map((w) => (
            <li key={w.id}>{w.name}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
```

**Key points:**

- No `'use client'` directive → this is a Server Component.
- `getWorkoutsForDate` is called like any async function — no `fetch('/api/...')`.
- The component receives fully-typed data directly from Drizzle.

---

## ❌ Anti-Patterns

The following patterns are **forbidden**. If you see them in a code review, request changes.

---

### ❌ Anti-pattern 1: Fetching data via a Route Handler

```typescript
// ❌ WRONG — app/api/workouts/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/db';
import { workouts } from '@/db/schema';

export async function GET() {
  // This is unnecessary. Server Components can call the DB directly.
  const data = await db.select().from(workouts);
  return NextResponse.json(data);
}
```

```typescript
// ❌ WRONG — fetching that route handler from a Server Component
const res = await fetch('/api/workouts');
const workouts = await res.json();
```

> **Why it's wrong:** Adds a pointless HTTP round-trip, requires JSON serialisation, duplicates auth
> logic, and creates a public endpoint that must be independently secured.

---

### ❌ Anti-pattern 2: Fetching data in a Client Component with `useEffect`

```typescript
// ❌ WRONG — 'use client' + useEffect for data fetching
'use client';
import { useEffect, useState } from 'react';

export function WorkoutList({ date }: { date: string }) {
  const [workouts, setWorkouts] = useState([]);

  useEffect(() => {
    fetch(`/api/workouts?date=${date}`)
      .then((r) => r.json())
      .then(setWorkouts);
  }, [date]);

  return <ul>{workouts.map(/* … */)}</ul>;
}
```

> **Why it's wrong:** Ships data-fetching logic to the browser, requires an API route, delays
> rendering, and complicates auth. Use a Server Component instead.

---

### ❌ Anti-pattern 3: Querying the database directly from a component

```typescript
// ❌ WRONG — bypassing src/data/ and querying inline
import { db } from '@/db';
import { workouts } from '@/db/schema';

export default async function Page() {
  // Direct DB query with no userId filter — SECURITY VULNERABILITY.
  const data = await db.select().from(workouts);
  return <div>{/* … */}</div>;
}
```

> **Why it's wrong:** Bypasses the `src/data/` layer (no auth check, no `userId` filter), leaks
> all users' data, and scatters query logic across the codebase.

---

### ❌ Anti-pattern 4: Raw SQL

```typescript
// ❌ WRONG — raw SQL query
import { sql } from 'drizzle-orm';

const data = await db.execute(
  sql`SELECT * FROM workouts WHERE user_id = ${userId}`,
);
```

> **Why it's wrong:** Bypasses Drizzle's type system, risks SQL injection if interpolated
> carelessly, and is harder to refactor when the schema changes. Always use the typed Drizzle query
> builder.

---

### ❌ Anti-pattern 5: Missing `userId` filter

```typescript
// ❌ WRONG — userId filter is absent
export async function getAllWorkouts() {
  const { userId } = await auth();
  if (!userId) return [];

  // BUG + SECURITY VULNERABILITY: returns every user's workouts.
  return db.select().from(workouts);
}
```

> **Why it's wrong:** Any authenticated user can read every other user's data. This is an
> Insecure Direct Object Reference (IDOR) vulnerability. See the Security section below.

---

## 🔒 Security Note

> 🚨 **Omitting the `userId` filter is a security vulnerability, not a minor bug.**

Every table that stores user-owned data has a `userId` column that holds the Clerk user ID. Failing
to include `eq(table.userId, userId)` in a query's `WHERE` clause means:

- Any authenticated user can **read** another user's data.
- Any authenticated user can **modify or delete** another user's data (for write operations).

This class of vulnerability is called an **Insecure Direct Object Reference (IDOR)**. It is listed
in the [OWASP Top 10](https://owasp.org/Top10/A01_2021-Broken_Access_Control/) under Broken Access
Control.

**The fix is always the same — filter by `userId`:**

```typescript
// ✅ CORRECT
.where(
  and(
    eq(workouts.id, workoutId),
    eq(workouts.userId, userId),  // ← always required
  )
)
```

**Rule of thumb:** If the table has a `userId` column and you are not filtering by it, you have a
security bug.

---

## ✅ Pre-PR Summary Checklist

Use this checklist before opening a pull request that touches any data-fetching code.

- [ ] All data fetching happens inside Server Components (no `'use client'` on fetching components).
- [ ] No new Route Handlers (`app/api/*/route.ts`) were created for reading data.
- [ ] No `useEffect` + `fetch` patterns were introduced.
- [ ] No SWR, React Query, or other client-side data-fetching libraries were added.
- [ ] All new database queries are encapsulated in `src/data/*.ts` helper functions.
- [ ] No raw SQL (`db.execute(sql\`…\`)`) was used — all queries use the Drizzle query builder.
- [ ] Every helper function calls `await auth()` as its first statement.
- [ ] Every helper function returns early / returns an empty value if `!userId`.
- [ ] Every `WHERE` clause on a user-owned table includes `eq(table.userId, userId)`.
- [ ] No component imports `db` directly — only `src/data/` helpers are imported in components.
- [ ] TypeScript compiles without errors (`tsc --noEmit`).

---

*Last updated: see git log. Maintained by the core team — open a discussion before proposing changes
to these conventions.*