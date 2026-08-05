# Lifting Diary Course

A workout tracking app built with [Next.js 16](https://nextjs.org) and [Clerk](https://clerk.com) authentication.

---

## What is this?

**Lifting Diary** is a course project that demonstrates how to build a full-stack Next.js 16 app with Clerk auth from scratch. Users can sign up, sign in, and (eventually) log their lifts.

---

## Getting Started

### 1. Get your Clerk API keys

1. Go to [https://dashboard.clerk.com](https://dashboard.clerk.com) and sign in (or create a free account).
2. Create a new application (choose any name, e.g. `lifting-diary`).
3. In your app dashboard, click **API Keys** in the left sidebar.
4. Copy the **Publishable key** and the **Secret key**.

### 2. Fill in `.env.local`

Open `.env.local` at the project root and replace the placeholders:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> ⚠️ Never commit real keys to source control — `.env.local` is already in `.gitignore`.

### 3. Install dependencies

```bash
npm install
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Sign up as the first user

1. Click the **Sign Up** button in the top-right nav bar.
2. Complete the Clerk sign-up flow (email + password, or social login).
3. Once signed in, the `<UserButton>` avatar will appear in the nav — click it to manage your account or sign out.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx        # Root layout — ClerkProvider wraps the entire app
│   └── page.tsx          # Home page
├── components/
│   └── nav.tsx           # Nav bar with Clerk auth buttons (client component)
└── proxy.ts              # Next.js 16 auth proxy (replaces middleware.ts)
```

## Key Tech

| Package | Version | Purpose |
|---------|---------|---------|
| `next` | ^16.3.0 | App framework |
| `@clerk/nextjs` | 7.6.4 | Auth (provider, hooks, UI components) |
| `react` | ^19 | UI |
| `tailwindcss` | ^4 | Styling |

---

## Notes for Next.js 16

- **`proxy.ts` replaces `middleware.ts`** — Next.js 16 renamed the middleware file and requires the exported function to be named `proxy` (not `middleware`).
- `ClerkProvider` is imported from `@clerk/nextjs` and is safe to use in Server Components.
- `useAuth`, `UserButton`, `SignInButton`, `SignUpButton` are client-side — components using them must include `"use client"`.
- Server-side auth helpers (`auth`, `currentUser`) are imported from `@clerk/nextjs/server`.
