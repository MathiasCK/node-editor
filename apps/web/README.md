# ▲ @node-editor/web

The Next.js 16 front end — the React Flow canvas, the admin dashboard, and the typed RPC layer that fronts [`@node-editor/api`](../api).

Part of the [Node Editor monorepo](../../README.md); run it from the root with `bun run web`.

## 🧭 How it fits together

**Server-first.** Pages are server components that `await` their data and hand it to a client component as props — nothing fetches on mount. The React Flow canvas is a client component because it's drag, zoom and selection all the way down, but the graph it renders is loaded on the server.

```
app/page.tsx                  →  export { HomePage as default }
components/pages/home-page    →  await rpc.nodes.list() + rpc.edges.list()
features/graph/node-graph     →  "use client" — the canvas, seeded from props
```

Every page follows the same triple: a private `UnsuspendedXPage` that does the awaiting, an exported `XPage` wrapping it in `<Suspense>`, and an `XPageSkeleton` fallback shaped like the real content.

## 📁 Structure

```
src/
├── app/                      # 🚦 route tree — page.tsx files are re-exports, nothing else
│   ├── page.tsx              #    / — the graph
│   ├── login/ dashboard/     #    sign-in · user management
│   └── api/rpc/              #    the mrpc fetch handler
├── components/
│   ├── pages/                # 📄 the real page components
│   ├── ui/                   # 🧩 shadcn primitives only
│   ├── navbar/               #    app chrome
│   └── loader.tsx
├── features/                 # 🎛️ one folder per domain slice
│   ├── graph/
│   │   ├── components/       #    canvas · nodes/ · edges/ · sidebar/
│   │   ├── actions/          #    create/update/delete, built on rpc
│   │   ├── hooks/            #    Jotai atoms: graph, sidebar, connection
│   │   └── utils/            #    relations, validators, RDF export
│   ├── users/                #    table, register form, mutation hooks
│   └── auth/                 #    sign-in form
├── data/                     # 🔌 mrpc
│   ├── index.ts              #    public / authed / admin procedures
│   ├── routes/               #    nodes · edges · auth routers
│   └── rpc.client.ts .server.ts
├── hooks/ lib/               #    cross-feature hooks · env, seo, session, api, store
└── proxy.ts                  # 🍪 cookie gate — redirects signed-out visitors to /login
```

## 🔌 The data layer

[`lib/api.ts`](src/lib/api.ts) is the **only** file that knows the .NET API exists — one `ofetch` instance plus `authedApi(token)`. Above it, the routers in [`data/routes`](src/data/routes) expose typed procedures built on three bases, mirroring the API's own attributes:

| Procedure         | Mirrors                        |
| ----------------- | ------------------------------ |
| `publicProcedure` | only `POST /api/auth/login`    |
| `authedProcedure` | `[Authorize]`                  |
| `adminProcedure`  | `[Authorize(Roles = "admin")]` |

Every upstream call goes through `tryCatch` from `@mckio/utils`, and failures become typed `RPCError`s rather than leaking a .NET stack trace.

Import the client through the `#rpc` subpath — it resolves to the in-process caller in server components and the HTTP client in the browser:

```ts
import { rpc } from "#rpc";

const nodes = await rpc.nodes.list();
```

## 🍪 Auth

The JWT lives in an **httpOnly cookie**, not `localStorage` — that's what lets a server component call the API on the user's behalf. [`lib/session.ts`](src/lib/session.ts) reads the claims with zod _without_ verifying the signature: nothing there is a security decision, and the API re-validates the token on every request.

`proxy.ts` gates routes on the cookie's presence only. The real authorisation is the procedure middleware and the API itself.

## ⚙️ Environment

Declared and documented in [`src/lib/env.ts`](src/lib/env.ts) — there is no `.env.example`, the schema is the documentation.

| Variable               | Required | What it's for                                                          |
| ---------------------- | -------- | ---------------------------------------------------------------------- |
| `API_URL`              | ✅       | Origin of `@node-editor/api`, read server-side only                    |
| `NEXT_PUBLIC_SITE_URL` | —        | Public origin for canonical URLs (defaults to `http://localhost:3000`) |

Anything new must also be added to the `env` allowlist in [`turbo.json`](../../turbo.json), or Turbo caches a build without it.

## 🧰 Scripts

| Command                           | What it does                                              |
| --------------------------------- | --------------------------------------------------------- |
| `bun run dev`                     | `next dev --experimental-https` on https://localhost:3000 |
| `bun run build` · `bun run start` | Production build · serve it                               |
| `bun run typecheck`               | `tsc --noEmit`                                            |

> Running `bun run start` against the local API needs `API_URL=http://localhost:8080` with the API started on its `http` profile (`dotnet run --launch-profile http`), since production mode won't accept the self-signed development certificate.

## 🎨 Styling

Tailwind **v4**, configured entirely in CSS — there is no `tailwind.config.ts`. Tokens live in the `@theme` blocks of [`src/app/globals.css`](src/app/globals.css); the shadcn colours sit in `@theme inline` so the `.dark` overrides resolve at the point of use.

⚠️ The node components build class names at runtime (`` `bg-${aspect}-light` ``), which v4 can't see. They're kept alive by the `@source inline(...)` declarations at the top of `globals.css` — **if you add an aspect colour, add it there too**, or the class silently won't generate.

React Flow's own chrome is themed in [`features/graph/components/canvas.css`](src/features/graph/components/canvas.css) via CSS variables that flip under `.dark`.
