<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Tankas Web

Next.js App Router frontend for Tankas, the environmental-cleanup platform. It talks to the Tankas API at `NEXT_PUBLIC_API_URL` (defaults to `https://tankas-server.onrender.com`).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn-style components built on Radix UI
- TanStack Query for server state
- axios client in `lib/api.ts`
- Leaflet / react-leaflet for maps

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

There is no test suite configured. Do not claim tests pass; state what you actually ran.

## Layout

- `app/` — routes (App Router), one folder per page
- `components/` — shared UI; `components/ui/` holds primitives
- `lib/api.ts` — the single HTTP client and endpoint wrappers
- `lib/auth-context.tsx` — session state; tokens live in the `tankas_token` / `tankas_refresh` cookies
- `lib/design.ts`, `app/globals.css` — design tokens
- `DESIGN-SPEC.md` — visual and interaction spec; follow it for UI work

## Conventions

- Make HTTP calls through `lib/api.ts`; do not scatter `fetch`/axios calls through components.
- Server state goes through TanStack Query; keep auth/session state in `AuthProvider`.
- Use the existing design tokens and `components/ui` primitives before inventing new ones.
- Client components need `"use client"`; prefer server components where interactivity is not needed.
- Deployment configuration (`next.config.ts`, Vercel settings) is production configuration: leave it alone unless the task is explicitly about deployment.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues (`kofimuad/tankas-web`), managed with `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical roles map to the default label names. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` plus `docs/adr/` at the repo root. See `docs/agents/domain.md`.
