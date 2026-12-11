# 🖥️ @node-editor/api

The ASP.NET Core 8 API behind [Node Editor](../../README.md) — nodes, edges and JWT authentication over EF Core + SQLite.

A thin `package.json` wraps the `dotnet` CLI so Turbo can drive it alongside the web app. Run it from the repo root with `bun run api`.

## 📁 Structure

```
apps/api/
├── Controllers/
│   ├── AuthController.cs      # 🔑 login, register, user management
│   ├── NodesController.cs     # 🔷 blocks, connectors, terminals
│   ├── EdgesController.cs     # 🔗 the relationships between them
│   └── Tests/                 # ✅ xUnit — 28 tests over Auth + Edges
├── Models/                    # 📦 Node · Edge · User · Token (+ DTOs)
├── DAL/
│   ├── DB.cs                  #    EF Core context
│   ├── DbInit.cs              # 🌱 seeds the admin user on first run
│   ├── JWT.cs                 #    token generation + validation
│   ├── PasswordHasher.cs      #    salted hashing
│   └── JsonConverters.cs      #    enum ⇄ lowercase string
├── Program.cs                 # ⚙️ auth, CORS, pipeline
└── appsettings*.json          # ⚠️ no secrets — see below
```

## 🔑 Authentication

JWT bearer tokens, signed with HMAC-SHA256 and valid for **7 days**. The claims are `id`, `username` and `role`.

Every controller carries `[Authorize]` except `POST /api/auth/login`; user management additionally requires `[Authorize(Roles = "admin")]`. An unauthorised request gets a JSON body rather than ASP.NET's default empty 401.

**The signing key is never committed.** It lives in [user secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets):

```bash
bun run --filter=@node-editor/api secrets:init
```

In a deployed environment, set it as the `JwtSettings__SecretKey` environment variable instead. The app refuses to start without it, and tells you which command to run.

### 🌱 The first user

[`DbInit.Seed`](DAL/DbInit.cs) creates an **`admin` / `admin`** account when the SQLite database is first created. Change the password after signing in — there is no public registration, so every other account is created by an admin from the dashboard.

## 🔌 Endpoints

All paths are relative to the API origin.

| Method | Path | Role |
| --- | --- | --- |
| `POST` | `/api/auth/login` | — |
| `POST` | `/api/auth/register` | admin |
| `GET` | `/api/auth/users` | admin |
| `DELETE` | `/api/auth/users/{id}` | admin |
| `PUT` | `/api/auth/users/{id}/password` · `/role` | admin |
| `GET` | `/api/nodes/{userId}/all` · `/api/nodes/{id}` | authed |
| `POST` | `/api/nodes` · `/api/nodes/upload` | authed |
| `PUT` | `/api/nodes` | authed |
| `DELETE` | `/api/nodes/{id}` · `/api/nodes/{userId}/all` | authed |
| `GET` `POST` `PUT` `DELETE` | `/api/edges…` | authed |

> Nodes and edges are **scoped to their creator** — `GET /api/nodes/{userId}/all` filters on `data.createdBy`, so a node saved with the wrong id simply won't come back.

## 🗄️ Database

SQLite via EF Core, created and migrated on startup (`Database.Migrate()`), stored as `NodeDatabase.db` next to the project and git-ignored.

```bash
bun run --filter=@node-editor/api db:reset   # delete it; it reseeds on next start
```

## 🧰 Scripts

| Command | What it does |
| --- | --- |
| `bun run dev` | `dotnet watch run` on the **https** profile — https://localhost:8080 |
| `bun run build` · `bun run start` | Build · publish Release and run it |
| `bun run test` | The xUnit suite |
| `bun run restore` | `dotnet restore` |
| `bun run secrets:init` | Generate and store a JWT signing key |
| `bun run certs:trust` | Trust the .NET development certificate |
| `bun run db:reset` | Delete the SQLite database |

## ⚙️ Configuration

| Key | Where | What it's for |
| --- | --- | --- |
| `JwtSettings:SecretKey` | user secrets / env | Signs and validates tokens — **required** |
| `ClientUrl` | `appsettings*.json` | The single origin allowed by the `AllowNextApp` CORS policy |
| `ConnectionStrings:DbConnection` | `appsettings*.json` | SQLite file path |
| `applicationUrl` | [`Properties/launchSettings.json`](Properties/launchSettings.json) | The URL `dotnet run`/`dotnet watch` binds — port **8080** on both profiles, `https` or `http` depending on which one you launch |
| `ASPNETCORE_URLS` | env | Overrides the above outside development (containers, deploys) |

HTTPS redirection and HSTS are enabled **outside development only**, so plain http stays usable locally via the `http` profile.
