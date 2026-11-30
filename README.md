# 🕸️ Node Editor

Build, connect and manage graphs of **blocks, connectors and terminals** — a visual editor for modelling systems, with every node and edge persisted behind a typed API.

> Originally a 2024 university project (React + Vite + .NET 8). Rebuilt in 2026 onto a Turborepo monorepo with Next.js, end-to-end typed RPC and server-side rendering — the .NET backend kept and modernised rather than replaced.

## 📖 Overview

A [Turborepo](https://turbo.build/repo) monorepo on [Bun](https://bun.sh/) workspaces. Apps live in `apps/`, and every task runs through Turbo from the repo root:

| App                    | What it is                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [`apps/web`](apps/web) | `@node-editor/web` — the Next.js 16 app: the React Flow canvas, the user dashboard, and the mrpc layer that wraps the API. |
| [`apps/api`](apps/api) | `@node-editor/api` — the ASP.NET Core 8 API: nodes, edges and JWT auth over EF Core + SQLite.                              |

The browser never talks to the API directly. Server components `await` through **[`@mrpc/core`](https://github.com/MathiasCK/mrpc)**, whose handlers call the .NET API with `ofetch` — so the client stays end-to-end typed and the backend origin never reaches the bundle.

## 📁 Project Structure

```
node-editor/
├── apps/
│   ├── web/                       # ▲ @node-editor/web — Next.js 16 (App Router)
│   │   └── src/
│   │       ├── app/               #    route tree — page.tsx files are re-exports only
│   │       ├── components/        #    🧩 pages/ · ui/ (shadcn primitives) · navbar/
│   │       ├── features/          #    🎛️ one folder per slice
│   │       │   ├── graph/         #       canvas, nodes, edges, sidebar, actions, utils
│   │       │   ├── users/         #       user management table + register form
│   │       │   └── auth/          #       the sign-in form
│   │       ├── data/              #    🔌 mrpc — the only code that knows the API exists
│   │       ├── hooks/ lib/        #    cross-feature hooks · env, seo, session, store
│   │       └── proxy.ts           #    🚦 cookie gate in front of every route
│   │
│   └── api/                       # 🖥️ @node-editor/api — ASP.NET Core 8
│       ├── Controllers/           #    Auth · Nodes · Edges (+ xUnit tests)
│       ├── Models/ DAL/           #    EF Core entities · DB, JWT, hashing, seeding
│       └── appsettings*.json      #    ⚠️ no secrets — see Getting started
│
├── .github/workflows/ci.yml       # ✅ lint · typecheck · build · dotnet test
├── turbo.json                     # ⚙️ task pipeline
├── biome.json                     # 🧹 formatter + linter
├── tsconfig.base.json             # 🧬 shared TS config
└── package.json                   # 🧰 workspaces + Turbo scripts
```

## 📋 Prerequisites

|                                                   | Version  | Check                |
| ------------------------------------------------- | -------- | -------------------- |
| [Bun](https://bun.sh/)                            | ≥ 1.2.16 | `bun --version`      |
| [.NET SDK](https://dotnet.microsoft.com/download) | 8.0.x    | `dotnet --list-sdks` |

## 🚀 Getting started

1. **Install dependencies**

   ```bash
   bun install
   ```

2. **Generate the API's JWT signing key** (stored in [user secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets), never in the repo)

   ```bash
   bun run --filter=@node-editor/api secrets:init
   ```

3. **Trust the local HTTPS certificates** — both apps serve HTTPS in development

   ```bash
   bun run --filter=@node-editor/api certs:trust
   ```

4. **Point the web app at the API** — create `apps/web/.env.local`:

   ```bash
   API_URL=https://localhost:7017
   ```

   Every variable is declared and documented in [`apps/web/src/lib/env.ts`](apps/web/src/lib/env.ts).

5. **Run both apps**

   ```bash
   bun run dev
   ```

   |     |                                                     |
   | --- | --------------------------------------------------- |
   | Web | https://localhost:3000                              |
   | API | https://localhost:7017 (also http://localhost:5000) |

### 🔑 Signing in

The API **seeds an `admin` / `admin` user** the first time the SQLite database is created. Change that password from the dashboard after your first sign-in — everyone else is invited from there too, since registration is admin-only.

Need a clean slate? `bun run --filter=@node-editor/api db:reset` deletes the database; it reseeds on the next start.

## 🧰 Scripts

Run from the repo root.

| Command                             | What it does                        |
| ----------------------------------- | ----------------------------------- |
| `bun run dev`                       | Both apps, in parallel              |
| `bun run web` · `bun run api`       | One app on its own                  |
| `bun run build`                     | Production build of every workspace |
| `bun run typecheck`                 | `tsc --noEmit` across the monorepo  |
| `bun run lint` · `bun run format`   | Biome, check-only / write           |
| `bun run test` · `bun run api:test` | The xUnit suite                     |

## 🛠️ Stack

**Web** — [Next.js 16](https://nextjs.org/) (App Router, server-first) · [React 19](https://react.dev/) · [React Flow](https://reactflow.dev/) for the canvas · [Jotai](https://jotai.org/) for client state · [TanStack Query](https://tanstack.com/query) for mutations · [Tailwind v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) · [`@mrpc/core`](https://github.com/MathiasCK/mrpc) + [`ofetch`](https://github.com/unjs/ofetch) for data · [`@mckio/utils`](https://github.com/MathiasCK/mcko-utils) · [`@mckio/next/seo`](https://github.com/MathiasCK/mcko-next) · [zod](https://zod.dev/)

**API** — [ASP.NET Core 8](https://dotnet.microsoft.com/) · [EF Core](https://learn.microsoft.com/ef/core/) + SQLite · JWT bearer auth · [xUnit](https://xunit.net/)

**Tooling** — [Turborepo](https://turbo.build/repo) · [Bun](https://bun.sh/) workspaces · [Biome](https://biomejs.dev/)

## 📄 License

[MIT](LICENSE)
