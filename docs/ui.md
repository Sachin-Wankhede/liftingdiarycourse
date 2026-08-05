# UI Coding Standards

> Authoritative standards for all UI work in this project. Every rule here is mandatory.

---

## Rules at a Glance

| # | Rule | Detail |
|---|------|--------|
| 1 | **shadcn/ui only** | No custom UI components. Install missing ones via CLI. |
| 2 | **No raw HTML primitives for UI** | Use shadcn components — `<Button>`, `<Card>`, `<Badge>`, etc. |
| 3 | **date-fns for all date formatting** | Format: `do MMM yyyy` → "1st Sep 2025" |
| 4 | **lucide-react for all icons** | No other icon libraries. |
| 5 | **Tailwind CSS v4 utilities only** | No inline styles, no CSS modules, no styled-components. |
| 6 | **TypeScript strict** | All components fully typed. No `any`. |
| 7 | **RSC-first** | Components are Server Components by default; add `"use client"` only when required. |

---

## 1. UI Components — shadcn/ui Exclusively

**ONLY shadcn/ui components may be used for UI elements. ABSOLUTELY NO custom UI components should be created.**

If a component is needed that does not already exist in `src/components/ui/`, install it using the shadcn CLI:

```bash
npx shadcn@latest add <component>
```

Do **not** hand-roll buttons, inputs, dialogs, badges, cards, dropdowns, or any other UI primitive. If shadcn provides it, use it.

Full component catalogue: **https://ui.shadcn.com/docs/components**

### Currently Installed Components

| Component | Import path | shadcn docs |
|-----------|-------------|-------------|
| `Badge` | `@/components/ui/badge` | https://ui.shadcn.com/docs/components/badge |
| `Button` | `@/components/ui/button` | https://ui.shadcn.com/docs/components/button |
| `Card`, `CardHeader`, `CardContent`, `CardFooter`, `CardTitle`, `CardDescription` | `@/components/ui/card` | https://ui.shadcn.com/docs/components/card |

### Adding a New Component

```bash
# Example: adding a dialog
npx shadcn@latest add dialog

# Example: adding a select
npx shadcn@latest add select
```

The CLI writes the component into `src/components/ui/` automatically. Commit the generated file as-is — do not modify shadcn-generated source.

### shadcn Configuration (`components.json`)

```json
{
  "style": "base-nova",
  "baseColor": "neutral",
  "cssVariables": true,
  "rsc": true,
  "tsx": true
}
```

- **Style:** `base-nova`
- **Base color:** `neutral`
- **Theming:** CSS variables (see [Theming](#5-styling--theming) below)
- **Component output:** `src/components/ui/`

---

## 2. Date Formatting — date-fns

**All date formatting MUST use `date-fns`.** Native `Date#toLocaleDateString`, `Intl.DateTimeFormat`, manual string manipulation, and any other date-formatting approach are prohibited in UI code.

### Installation

```bash
npm install date-fns
```

### Required Display Format

Dates shown to users must use ordinal day + abbreviated month + full year:

| Raw value | Displayed as |
|-----------|--------------|
| 2025-09-01 | 1st Sep 2025 |
| 2025-08-02 | 2nd Aug 2025 |
| 2026-01-03 | 3rd Jan 2026 |
| 2024-06-04 | 4th Jun 2024 |

### Format Token

Use the `do MMM yyyy` format string:

| Token | Output |
|-------|--------|
| `do` | Ordinal day — "1st", "2nd", "3rd", "4th" … |
| `MMM` | Abbreviated month — "Jan", "Feb", "Mar" … |
| `yyyy` | Full four-digit year |

### Usage

```ts
import { format } from 'date-fns';

format(new Date('2025-09-01'), 'do MMM yyyy'); // → "1st Sep 2025"
format(new Date('2025-08-02'), 'do MMM yyyy'); // → "2nd Aug 2025"
format(new Date('2026-01-03'), 'do MMM yyyy'); // → "3rd Jan 2026"
format(new Date('2024-06-04'), 'do MMM yyyy'); // → "4th Jun 2024"
```

### In a Component

```tsx
import { format } from 'date-fns';

interface EventCardProps {
  title: string;
  date: Date;
}

const EventCard: React.FC<EventCardProps> = ({ title, date }) => (
  <Card>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      <CardDescription>{format(date, 'do MMM yyyy')}</CardDescription>
    </CardHeader>
  </Card>
);
```

---

## 3. Icons — lucide-react

**Use lucide-react exclusively.** No other icon library (heroicons, react-icons, Font Awesome, etc.) is permitted.

```tsx
import { Calendar, ChevronRight, AlertCircle } from 'lucide-react';

// Size and color via Tailwind utilities
<Calendar className="h-4 w-4 text-muted-foreground" />
<ChevronRight className="h-5 w-5" />
<AlertCircle className="h-4 w-4 text-destructive" />
```

Always size icons with Tailwind (`h-4 w-4`, `h-5 w-5`, etc.) — never via inline `style` or the `size` prop unless shadcn's own component API calls for it.

Icon catalogue: **https://lucide.dev/icons**

---

## 4. TypeScript

All components must be fully typed. No `any`. No implicit `any` through untyped props.

### Prop Interfaces

```tsx
// Preferred: explicit interface
interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'pending';
  label: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const variantMap: Record<StatusBadgeProps['status'], 'default' | 'secondary' | 'destructive'> = {
    active: 'default',
    inactive: 'secondary',
    pending: 'destructive',
  };

  return <Badge variant={variantMap[status]}>{label}</Badge>;
};
```

### Server vs. Client Components

- **Default to Server Components (RSC).** No `"use client"` directive unless the component uses browser APIs, event handlers, or React hooks (`useState`, `useEffect`, etc.).
- When a client boundary is required, isolate it to the smallest possible subtree.

```tsx
// Server Component (default — no directive needed)
const ArticleList: React.FC<{ articles: Article[] }> = ({ articles }) => (
  <ul>
    {articles.map((a) => (
      <li key={a.id}>{a.title}</li>
    ))}
  </ul>
);
```

```tsx
'use client';

// Client Component — only because it uses useState
import { useState } from 'react';

const TogglePanel: React.FC<{ label: string }> = ({ label }) => {
  const [open, setOpen] = useState(false);
  return (
    <Button variant="outline" onClick={() => setOpen((v) => !v)}>
      {label}
    </Button>
  );
};
```

---

## 5. Styling & Theming

### Tailwind CSS v4 — Utilities Only

Apply styles exclusively via Tailwind utility classes. The following are **prohibited**:

- Inline `style` attributes
- CSS Modules (`.module.css`)
- Styled-components or Emotion
- Global custom CSS classes (except where Tailwind's `@apply` is already established)

```tsx
// ✅ Correct
<div className="flex items-center gap-2 rounded-md border p-4">

// ❌ Wrong
<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
```

### shadcn CSS Variables

Use the CSS variable-backed design tokens that shadcn exposes via Tailwind utilities. Do **not** hardcode colors.

| Token class | Purpose |
|-------------|---------|
| `bg-background` / `text-foreground` | Page background and primary text |
| `bg-card` / `text-card-foreground` | Card surfaces |
| `bg-primary` / `text-primary-foreground` | Primary action color |
| `bg-secondary` / `text-secondary-foreground` | Secondary / muted action |
| `bg-muted` / `text-muted-foreground` | Subtle backgrounds and helper text |
| `bg-destructive` / `text-destructive` | Error and danger states |
| `border` | Default border color |
| `ring` | Focus ring color |

```tsx
// ✅ Correct — uses design tokens
<p className="text-muted-foreground text-sm">Last updated 1st Sep 2025</p>

// ❌ Wrong — hardcodes a color
<p className="text-gray-500 text-sm">Last updated 1st Sep 2025</p>
```

---

## 6. Component Composition Pattern

When building a page section or feature UI, compose shadcn primitives — do not wrap them in unnecessary abstraction layers unless the wrapper adds genuine, reusable logic.

```tsx
// ✅ Correct — direct composition
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface JobCardProps {
  title: string;
  company: string;
  postedAt: Date;
  status: 'open' | 'closed';
}

const JobCard: React.FC<JobCardProps> = ({ title, company, postedAt, status }) => (
  <Card>
    <CardHeader>
      <div className="flex items-start justify-between gap-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <Badge variant={status === 'open' ? 'default' : 'secondary'}>
          {status}
        </Badge>
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-muted-foreground text-sm">{company}</p>
      <p className="text-muted-foreground text-xs mt-1">
        {format(postedAt, 'do MMM yyyy')}
      </p>
    </CardContent>
  </Card>
);
```

---

## Quick-Reference Checklist

Before opening a PR that touches UI, verify:

- [ ] Every UI element uses a shadcn component — no hand-rolled primitives
- [ ] Any new shadcn component was added via `npx shadcn@latest add <component>`
- [ ] All dates rendered to the user are formatted with `date-fns` using `do MMM yyyy`
- [ ] All icons are from `lucide-react`
- [ ] No inline `style` attributes anywhere
- [ ] No hardcoded color classes (`gray-*`, `blue-*`, etc.) — only shadcn token utilities
- [ ] All components are typed; no `any`
- [ ] `"use client"` is present only where strictly necessary