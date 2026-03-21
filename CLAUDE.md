# CMS Dashboard — CLAUDE.md

This file documents the tech stack, folder structure, component conventions, and key decisions made during the initial setup of the CMS Dashboard project.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) with App Router |
| Language | TypeScript (strict mode) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| UI Components | [shadcn/ui](https://ui.shadcn.com/) primitives (manually installed) |
| Icons | [Lucide React](https://lucide.dev/) |
| Utilities | `clsx`, `tailwind-merge`, `class-variance-authority` |
| Radix Primitives | `@radix-ui/react-slot`, `@radix-ui/react-separator` |

---

## Folder Structure

```
/
├── app/
│   ├── globals.css            # Global styles + CSS custom properties (dark theme)
│   ├── layout.tsx             # Root layout (fonts, html/body)
│   ├── page.tsx               # Root page → redirects to /instagram-manager
│   └── (dashboard)/           # Route group: all main dashboard routes
│       ├── layout.tsx         # Dashboard layout: sidebar + main content area
│       ├── instagram-manager/
│       │   └── page.tsx
│       ├── analytics/
│       │   └── page.tsx
│       ├── content-calendar/
│       │   └── page.tsx
│       ├── competitor-tracker/
│       │   └── page.tsx
│       └── news-consolidator/
│           └── page.tsx
├── components/
│   ├── sidebar.tsx            # Shared sidebar navigation (client component)
│   ├── placeholder-page.tsx   # Reusable placeholder layout for sections
│   └── ui/                    # shadcn/ui-style primitives
│       ├── button.tsx
│       ├── badge.tsx
│       └── separator.tsx
├── lib/
│   └── utils.ts               # `cn()` helper (clsx + tailwind-merge)
├── public/                    # Static assets
└── CLAUDE.md                  # This file
```

---

## Dashboard Sections

| Section | Route | Description |
|---|---|---|
| Instagram Manager | `/instagram-manager` | Post scheduling, DM inbox, engagement tools |
| Analytics | `/analytics` | Performance metrics, audience insights, reports |
| Content Calendar | `/content-calendar` | Visual content planning and scheduling |
| Competitor Tracker | `/competitor-tracker` | Competitor monitoring and benchmarking |
| News Consolidator | `/news-consolidator` | News aggregation and content inspiration |

---

## Theme & Styling Decisions

- **Dark-only theme**: The app enforces dark mode globally via `class="dark"` on `<html>` and CSS custom properties in `globals.css`. No light mode toggle is implemented.
- **CSS custom properties**: All semantic tokens (`--background`, `--foreground`, `--card`, `--primary`, `--sidebar-*`, etc.) are defined in `:root` in `globals.css` and exposed to Tailwind via `@theme inline`.
- **Primary color**: Purple (`#a855f7`) — used for active sidebar indicators, badges, and focus rings.
- **Sidebar background**: Slightly darker than the main background (`#0f0f12` vs `#09090b`) to create visual separation.
- **Tailwind v4**: Uses the `@import "tailwindcss"` and `@theme inline` syntax (no `tailwind.config.ts` file needed).

---

## Component Conventions

- **`"use client"` directive**: Added only when a component uses browser APIs or React hooks (e.g., `usePathname` in `sidebar.tsx`). Server components are the default.
- **`cn()` utility**: Always use `cn()` from `@/lib/utils` for conditional class merging.
- **shadcn/ui pattern**: UI primitives in `components/ui/` follow the shadcn/ui conventions using `cva` for variants and `forwardRef` for ref forwarding.
- **Icons**: Import directly from `lucide-react`. Keep icon sizes consistent: `h-4 w-4` for inline, `h-5 w-5` for headers.
- **Path aliases**: Use `@/` for all internal imports (maps to the project root).

---

## Key Architectural Decisions

1. **Route Groups**: The `(dashboard)` route group wraps all section pages so they share the sidebar layout without affecting the URL path.
2. **Redirect from root**: `app/page.tsx` redirects to `/instagram-manager` so there's no blank landing page.
3. **Placeholder component**: `PlaceholderPage` is a shared component that renders animated skeleton cards and a planned features list. Each section page composes it with section-specific content.
4. **Manual shadcn setup**: `shadcn init` was not available (requires network auth), so dependencies were installed manually and UI components were hand-crafted following shadcn conventions.
5. **No `tailwind.config.ts`**: Tailwind v4 uses the `@theme inline` CSS-first config approach instead of a JS config file.

---

## Running the Project

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```
