@AGENTS.md

# CLAUDE.md — oscar.portal

> Online-only super-admin platform tool for the Oscar platform.
> Cross-org: super admins see ALL organizations and switch between them with an org-context cookie.
> Replaces the Flutter `oscar.backoffice` app.

## ⚠️ This is Next.js 16

The Next.js installed here has breaking changes from earlier major versions. Before writing routing/middleware/server code, check `node_modules/next/dist/docs/` for the canonical reference. Notable differences from your training data:

- `middleware.ts` is renamed to **`proxy.ts`** (same functionality, exported as `proxy` instead of `middleware`). Lives at `src/proxy.ts`.
- `cookies()` from `next/headers` is **async** — always `await cookies()`.
- Page props `params` and `searchParams` are **Promises** in App Router. Always `await` them.
- React 19 is in use.

## Stack

- Next.js 16 (App Router, `src/` layout, route groups)
- React 19, TypeScript 5
- Tailwind CSS v4 + `tw-animate-css`
- shadcn/ui (on `@base-ui/react`)
- `@tanstack/react-table` for tables
- `react-hook-form` + `zod` for forms
- `sonner` for toasts
- `lucide-react` for icons

## Distinguishing this from oscar.admin

| | oscar.admin | oscar.portal |
|---|---|---|
| Audience | Org admins | Platform super admins |
| Scope | Single org (their own) | All orgs, switchable |
| Brand color | sky-600/700 | indigo-600/700 |
| Session cookie | `oscar_admin_session` | `oscar_portal_session` |
| Org cookie | n/a | `oscar_portal_org` (the active org) |
| Login | Any org user | Super-admin role required |

The org-switcher in the topbar writes the chosen org ID into `oscar_portal_org`. Every server-side API call in `src/lib/api.ts` automatically attaches it as the `X-Organization-Id` header — that's how a single tenant-scoped backend serves a multi-tenant admin UI.

## Architecture

### Routing & layout

```
src/
  proxy.ts                 — auth guard (redirects to /login when no session cookie)
  app/
    layout.tsx             — root layout (fonts, toaster)
    login/                 — public; reads session and redirects if already in
    api/
      auth/login/          — POST email+password → sets httpOnly session cookie; enforces super-admin role
      auth/logout/         — POST clears session + org cookies
      org-context/         — POST { organizationId } → sets oscar_portal_org cookie
      organizations/, leads/, licenses/, features/      — Platform proxies
      compliance/retention/, compliance/retention/[id]/, ...  — Compliance proxies
      telehealth/rooms/, webhooks/, api-keys/           — Integration proxies
      cache/, rate-limits/, counters/, user-expirations/ — Operations proxies
      fhir/patient/                                      — FHIR lookup proxy
    (app)/                 — authenticated route group; layout calls requireSuperAdmin()
      layout.tsx           — fetches /organizations for the switcher and renders AppShell
      page.tsx             — redirects to /organizations
      organizations/       — list, new, [id], [id]/edit
      leads/                — list, [id] (status workflow + comments + audit)
      licenses/             — list with issue-dialog
      features/             — per-org feature toggle matrix
      compliance/           — HIPAA dashboard (encryption, BAAs, score)
      compliance/audit/     — paginated/filterable audit log with CSV export
      compliance/retention/ — retention policies CRUD + purge
      telehealth/           — list, new, [id] (join link)
      webhooks/             — list, new, [id]/deliveries
      api-keys/             — list with one-time-secret create dialog
      cache/                — stats + flush + invalidate by prefix
      rate-limits/          — per-org overrides CRUD
      counters/             — agency counters CRUD + increment/decrement
      user-expirations/     — expiring accounts with extend actions
      org-hierarchy/        — interactive tree view
      fhir-viewer/          — FHIR Patient lookup with raw JSON tab
      agencies/             — org-scoped reference page (shows agencies for the active org)
```

### Auth & super-admin gate

- Login: client form posts to `/api/auth/login` → server calls oscar.apii `POST /accounts/token` → result is JSON-encoded into an httpOnly cookie (`oscar_portal_session`).
- The login route **rejects non-super-admins with HTTP 403**: portal access requires one of `superadmin`, `super_admin`, `super-admin`, `platform_admin`, or `oscar_admin` in `roles`.
- `src/proxy.ts` checks for the cookie on every non-public path and redirects to `/login?from=…`.
- `src/lib/auth.ts` exposes `getSession()`, `requireSession()`, `requireSuperAdmin()`, `setSession()`, `clearSession()`, and `isSuperAdmin()`.
- The `(app)/layout.tsx` calls `requireSuperAdmin()`, so even if a non-super-admin somehow ends up with a session cookie, they bounce to `/login?error=forbidden`.

### Org context

- `src/lib/org-context.ts` reads/writes the `oscar_portal_org` cookie.
- The org-switcher (`src/components/layout/org-switcher.tsx`) POSTs `/api/org-context` to set it and then calls `router.refresh()` so server components re-render with the new org.
- `src/lib/api.ts` automatically attaches `X-Organization-Id` from the cookie on every outbound request.

### API access

- `src/lib/api.ts` — server-only fetch wrapper. Throws `ApiError(status, body)` on non-2xx.
- `API_BASE_URL` is read from `process.env.API_BASE_URL` (server-only).
- For mutations from client components, POST to a Next.js Route Handler under `/api/*` which then calls `api.post(...)` server-side. Keeps the bearer token off the client.

### Pages pattern

Each resource follows this shape (see `organizations/` for the reference):

1. **List page** (`page.tsx`) — server component. Fetches via `api.get(...)` in a try/catch that logs `ApiError` and falls back to `[]`. Renders a client `*-Table` component.
2. **Table** (`*-table.tsx`) — `"use client"`. Uses `DataTable` (from `src/components/data-table.tsx`) with TanStack columns. Filters and row actions live here.
3. **New page** (`new/page.tsx`) — wraps a shared `*-form.tsx`.
4. **Form** (`*-form.tsx`) — `"use client"`. React Hook Form + Zod, posts to a Route Handler.
5. **Detail page** (`[id]/page.tsx`) — server component, `params: Promise<{ id: string }>`, calls `notFound()` on 404.

When stubbing a new resource, copy `organizations/` as the template.

### Styling

- Brand color is **indigo-600/700** (distinguishes the portal from oscar.admin's sky blue).
- Sidebar uses the shadcn `bg-sidebar` / `text-sidebar-foreground` tokens; active item is `bg-indigo-600 text-white`.
- Navigation is grouped (Platform / Compliance / Integration / Operations / Tools) — see `src/components/layout/nav-items.ts`.
- Mobile: sidebar collapses to a `Sheet` triggered from the topbar `Menu` button.

## Feature inventory

All 20 features migrated from `oscar.backoffice` (Flutter):

**Platform:** Organizations, Leads, Licenses, Features
**Compliance:** HIPAA Dashboard, Audit Logs, Retention Policies
**Integration:** Telehealth, Webhooks, API Keys
**Operations:** Cache, Rate Limits, Counters, User Expirations
**Tools:** Org Hierarchy, FHIR Viewer

The Agencies page is intentionally org-scoped — it demonstrates the active-org pattern by switching its dataset based on the topbar org-switcher selection.

## Commands

```bash
npm run dev           # http://localhost:3000
npm run build
npm run start
npm run lint
```

## Environment

Copy `.env.local.example` → `.env.local`:

```
API_BASE_URL=https://cpc-oscar-api-staging.azurewebsites.net
NEXT_PUBLIC_APP_NAME=Oscar Portal
```

## Related projects

- `../oscar.apii` — .NET API (source of truth for endpoints, DTOs)
- `../oscar.admin` — Org-admin Next.js portal (sister project, same patterns)
- `../oscar.cloud` — Angular admin/participant apps (existing frontend)
- `../oscar.backoffice` — Flutter super-admin app being retired in favor of this project
