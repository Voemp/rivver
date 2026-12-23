# AGENTS.md

Guidance for AI agents working in the **Rivver** repository. Read this before making changes. It captures the project's actual architecture, conventions, and non-obvious facts so you don't have to re-derive them.

## What Rivver is

A full-stack **RSS aggregator with a personalized recommendation system**. It keeps RSS's open, user-controlled content sourcing while adding the recommendation, search, and behavior modeling found in modern content platforms. Core idea: content comes from user RSS subscriptions; the homepage is a personalized recommendation feed (not a plain timeline) that supports `article`, `image`, and `video` content types; recommendations derive from real read behavior.

It is a Turborepo + Bun monorepo with two apps:

- `apps/server` — Bun + Elysia API server (PostgreSQL via Drizzle, Better Auth, RSS fetching, embeddings, recommendation pipeline)
- `apps/web` — Solid 2 + Vite SPA client (`@solidjs/router`, `@ui-sdk/solid`, Tailwind CSS v4)

The UI is in Chinese; server error messages and commit messages are also in Chinese.

## Repo layout

```text
apps/
  server/                      # Bun + Elysia API
    src/
      index.ts                 # Elysia app bootstrap: plugins, cron, error handling, mounts modules
      db/                      # schema.ts (all tables), relations, model.ts (TypeBox models), utils
      modules/                 # Elysia route modules: article, auth, feed, profile, subscription
      repos/                   # DB access layer, one file per table/domain (articleRepo, feedRepo, ...)
      worker/                  # standalone background jobs: rss (fetch), embedding (generate)
      types/, utils/           # response helpers, error, cors
    drizzle.config.ts          # drizzle-kit config (casing: snake_case)
  web/
    src/
      api/                     # Eden treaty client (client.ts) + Solid Router query definitions (queries.ts)
      components/              # feature components + components/ui/** (local ui-sdk wrappers)
      config/env.ts            # VITE_* env handling
      hooks/                   # use-auth, use-infinite-scroll, use-reading-progress
      routes/                  # Solid file-system routes (index.tsx, [id].tsx, [...404].tsx)
      app.tsx, router.tsx      # root shell + createRouter(fileRoutes(pageRoutes))
      file-routes.d.ts         # generated virtual:file-routes manifest types
      types/                   # shared domain types (ContentType, icon)
      lib/, utils/
oxlint.config.ts               # lint rules
oxfmt.config.ts                # formatter config (no semicolons, single quotes)
turbo.json
bun.lock                       # Bun lockfile
```

## Toolchain & commands

Package manager is **Bun** (`bun@1.4.2`), workspace scripts live in the root `package.json` as Turborepo tasks. Linting and formatting use the **Oxc toolchain** (`oxlint`, `oxfmt`), not ESLint/Prettier.

From the repo root:

```bash
bun install          # install all workspace deps
bun run dev          # turbo dev — starts both server and web
bun run build        # turbo build
bun run lint         # oxlint (type-aware)
bun run lint:fix     # oxlint --fix
bun run fmt          # oxfmt (formats)
bun run fmt:check    # oxfmt --check
```

Per-app:

```bash
# server
cd apps/server && bun run dev            # bun run --watch src/index.ts  (port 3000)
# workers
bun run worker:rss                       # fetch RSS content
bun run worker:embedding                 # generate article embeddings
# db
bun run db:push / db:pull / db:studio    # drizzle-kit
# web
cd apps/web && bun run dev               # vite
```

Type checking is covered by `oxlint` with `typeAware`/`typeCheck` (backed by `tsrs-lint`), which already catches most type issues across the workspace. Full-project checks can run `bun x tsrs -p <tsconfig> --noEmit` (or `bun x tsrs -b apps/web/tsconfig.json --noEmit`).

OpenAPI/Swagger UI is served at `/openapi` when the server runs.

## Code style (oxfmt + oxlint enforced)

- **No semicolons** and **single quotes** (see `oxfmt.config.ts`).
- Imports: use `import type` for type-only imports (`@typescript-eslint/consistent-type-imports` is `error`).
- Solid components use `function` declarations (not arrow consts) in this codebase.
- Path aliases: server uses `@server/*` → `apps/server/src/*`; web uses `@/*` → `apps/web/src/*`. Inline `../` imports are used sparingly within modules/repos.
- `no-explicit-any` is at `warn`, but is used in `db/utils.ts` type plumbing deliberately.
- `apps/web/src/components/ui/**` is ignored by both oxlint and oxfmt (local ui-sdk wrappers — keep edits deliberate).
- Install anything new with `bun add`, and prefer keeping both apps' dependency lists tidy.

## Lint conventions (oxlint)

`bun run lint` runs oxlint with `typeAware`/`typeCheck` (`tsrs-lint`), so most TypeScript errors surface as lint diagnostics. The codebase is lint-clean — a passing run is exit 0 with **zero warnings**; treat a new warning as a failure and fix it, don't leave it behind.

### Suppressing rules

- Use line-level suppressions with a short Chinese root cause after `--`:

  ```tsx
  // oxlint-disable-next-line typescript/no-non-null-assertion -- 已在上方校验非空
  const node = element!
  ```

- React 插件与规则在迁移 Solid 后已从 `oxlint.config.ts` 移除；不要重新加入 React/React Perf 插件。

### Gotchas (all hit in practice — read before touching the flagged areas)

- **Solid 2, not React (and not Solid 1.x)**: read `node_modules/solid-js/skills/solid-2.0/SKILL.md` before writing reactive code. Props are read as `props.x` and never destructured; pass values at the call site (`value={count()}`), not accessors. `createEffect(compute, apply)` takes two functions; use `onSettled` for component lifecycle; `class` accepts strings/arrays/objects (no `className`/`classList`); lists use `<For>`/`<Repeat>`; conditionals use `<Show>`/`<Switch>`; async UI uses `<Loading>` + `<Errored>`.
- **UI SDK**: import each component from its own entry (`@ui-sdk/solid/dialog`, `@ui-sdk/solid/menu`, ...), never from a package root. Components are unstyled; local wrappers in `components/ui/**` add Tailwind classes. `render` is a function `(props, state) => JSX.Element`, not an element. Dialog/Toast need `DialogBackdrop`/`ToastRegion`; the behavior CSS (`@ui-sdk/core/layer.css`) comes first in `style.css`, and `@ui-sdk/core/web.css` is imported after Tailwind in `layer(components)`.
- **File routes & data**: pages live in `src/routes` (`index.tsx`, `feed/[id].tsx`, `article/[id].tsx`, `[...404].tsx`); `filesystem-routing/vite` generates `virtual:file-routes` and `src/file-routes.d.ts` (generated, ignored by oxlint/oxfmt), and `@solidjs/router/fs` converts `pageRoutes` into route definitions. Use `defineFileRoute` in each route file for `matchFilters`, `search` schemas, and `preload` functions that warm `query(fn, name)` reads. Components read queries inside `createMemo` under `<Loading>`/`<Errored>`; mutations use Solid `action(function* ...)` with `createOptimistic`/`createOptimisticStore` and revalidate/refresh after the yield. Parse `location.search` via `URLSearchParams` rather than reading the lazy `location.query` proxy; use plain `<a href>` (router auto-claims links) or `useNavigate`.
- **`exactOptionalPropertyTypes` is on**: `prop: undefined` is not assignable to `prop?: T`. Build objects with conditional spread: `...(x ? { prop: x } : {})`.
- **`noUncheckedIndexedAccess` (server)**: `const [row] = await ….returning()` types as `T | undefined` — guard with `if (!row) throw …` instead of `row!`.
- **`unicorn/no-array-sort`**: use `toSorted()`; it returns a new array, so assign the result (don't call it and discard).
- **`unicorn/no-useless-undefined`**: no `.catch(() => undefined)` (use an empty catch with a comment) and no bare `return undefined`.
- **`no-floating-promises`**: intentionally-unawaited promises need `void` or a `.catch`.
- **Solid 2 types**: JSX types come from `@solidjs/web` — `import type { JSX } from '@solidjs/web'`. DOM attributes are lowercase (`tabindex`, `referrerpolicy`, `playsinline`); Solid `style` objects use CSS property names (`'padding-left'`); use `innerHTML` only with sanitized HTML (see `src/lib/markdown.ts`).
- **better-auth client types**: use `better-auth/client` (not `better-auth/react` / `better-auth/solid`, the latter targets Solid 1). `use-auth.tsx` declares an explicit `AuthUser` and manages the session signal. Update `AuthUser` when the server `user` table changes.
- **better-auth OpenAPI**: `auth.api.generateOpenAPISchema()` paths are structurally `OpenAPIV3.PathItemObject` but typed separately — convert once at the boundary (`modules/auth/index.ts`, re-typed as `OpenAPIV3_1` for `@elysia/openapi` 2.0). `openapi-types` and `@scalar/types` are direct `apps/server` dependencies (peers of `@elysia/openapi`).
- **drizzle-kit rc.4**: the kit's `Config` type lacks a top-level `casing` field, but the runtime does read it (verified in `cli.js`); `drizzle.config.ts` keeps the option via a type intersection. Don't delete it to satisfy the type checker.
- **rss-parser custom fields** (`content:encoded`, `content:encodedSnippet`) are declared through the `Parser<T, U>` generics in `worker/rss/fetcher.ts` — don't fall back to index signatures or `any`.

### Repo state notes

- Working-tree files use CRLF; git's "LF will be replaced by CRLF" warnings are harmless. When scripting edits, don't silently convert line endings.
- `bun run fmt:check` currently fails on a pre-existing baseline (~85 files predate oxfmt adoption). Do not run a repo-wide `bun run fmt` to "fix" it — that buries real changes in a mass reformat.

## Server architecture (`apps/server`)

- **Elysia** app assembled in `src/index.ts`. It `use()`s modules per domain: `profile`, `subscription`, `article`, `feed`, plus `auth` (Better Auth, mounted via `.mount(auth.handler)`).
- Background jobs are standalone workers: `worker/rss` and `worker/embedding`. Run once with `bun run worker:rss` / `bun run worker:embedding`, or keep running with `bun run worker:rss:cron` / `bun run worker:embedding:cron` (daily via `Bun.cron`). The API server binary no longer bundles cron jobs or embedding dependencies. In Elysia 2.0 the plugin scope is `@elysia/*` (not the 1.x `@elysiajs/*`).
- **Layering pattern:** `modules/*` = routes/controllers that call `repos/*` for data. `repos/*` are the only place that touches `db` directly — keep repo access there.
- Each module exports an `Elysia` instance; routes use Elysia inline handlers with `query`/`params`/`body`/`response` schema declarations (TypeBox 1.x via the `typebox` package / `elysia`'s `t`), plus `detail` for OpenAPI tags/security. Route options come **before** the handler (`app.get(path, { opts }, handler)`); unlike 1.x (handler first).
- Some routes also declare `auth: true` in options (see the `macro` in `modules/auth/service.ts`), which injects `user`/`session` and returns 401 for unauthenticated requests. Not every authenticated route relies on it — check the handler signature.

### Error handling — the `res` / `AppError` pattern

- `AppError(status, message, code)` — `apps/server/src/utils/error.ts`. Throw it in routes for domain errors, e.g. `throw new AppError(404, '文章不存在', 'ARTICLE_NOT_FOUND')`.
- `res.success(data)` returns `{ success: true, data, error: null }`; `res.error(message, code)` returns `{ code, message }` (`types/response.ts`).
- Elysia 2.0's `.error(ErrorClass, handler)` chain in `index.ts` converts `AppError` → its response and `ValidationError` → 422 (`{ code: 'VALIDATION' }`). There is no `onError`/error-code switch anymore. Most happy-path handlers return `status(200, payload)` rather than wrapping — match the pattern of the module you're editing.

### DB layer (Drizzle) — read this before touching schema

- Schema lives in `apps/server/src/db/schema.ts`; relations in `db/relations.ts`; the connected drizzle instance in `db/index.ts` (using `postgres-js`).
- Drizzle is pinned to **`drizzle-orm`/`drizzle-kit` `rc.4`**. In this version, **runtime `drizzle({ casing })` is ignored** — casing must be set at schema-definition time. This is why `schema.ts` uses `const pgTable = pgTableCreator((name) => name, 'snake_case')` and `drizzle.config.ts` sets `casing: 'snake_case'`. **Always use `pgTable` (the creator), never the raw `pgTable` from `drizzle-orm/pg-core`, so new tables stay snake_case.** Do not "fix" this by passing casing to `drizzle()`.
- All tables are created with `.withRLS(...)` and reference each other by snake-cased FK names.
- `pgvector` is used: `article.embedding` is `vector({ dimensions: 384 })` with an HNSW `vector_cosine_ops` index; `userInterest.interestVector` is the per-user profile vector. Search/NLP relies on `article.contentSnippet` (plain-text content).
- `db/model.ts` + `db/utils.ts` generate TypeBox insert/select schemas from the table (`createModel`), letting Elysia validate against the actual schema. Refinements per table are passed to `createModel` (e.g. uri formats, `Date`, nullable fields).
- Better Auth tables (`user`, `session`, `account`, `verification`) are defined here and are managed by Better Auth — don't re-shape them casually.
- Schema changes are applied to the DB via `db:push` (no migration files in repo; `drizzle/` is gitignored).

### Recommendation pipeline

Follows `README.md`; key facts an agent should know:

- Inputs: RSS content → 384-dim embeddings via `@huggingface/transformers` (`TaylorAI/gte-tiny`), generated from title + first ~200 chars of summary. Content type is classified as `article`/`image`/`video`.
- Behavior signals recorded in `user_behavior`: `click`(1), `read`(scaled by progress, 1–4), `favorite`(6), `share`(8), with time decay. Favorites also make a row in `user_favorite`.
- `refreshRecommendations(userId)` = `refreshUserInterest` + `seedUserRecommendations`, written into `user_recommendation`. The `/article/recommendation` route re-seeds on `offset === 0` and falls back to popular when personalized data is thin. Many behavior routes fire `void refreshRecommendations(user.id)` (fire-and-forget) after recording.

## Web architecture (`apps/web`)

- **Solid 2** (`solid-js` 2.x + `@solidjs/web`) + **Vite 8** (Rolldown-powered) with `@solidjs/vite-plugin`. `vite.config.ts` excludes `@ui-sdk/core` from dependency pre-bundling; `tsconfig.app.json` sets `jsxImportSource: "@solidjs/web"`. TypeScript project refs (`tsconfig.app.json` / `tsconfig.node.json`).
- **Routing:** file-system routes via the `filesystem-routing/vite` plugin (`virtual:file-routes`) and `@solidjs/router/fs` (`fileRoutes(pageRoutes)` in `src/router.tsx`, with `intentPreload()`). Nested conventions map `feed/[id].tsx` → `/feed/:id`, `article/[id].tsx` → `/article/:id`, `[...404].tsx` → catch-all; route modules default-export the page and can export `route = defineFileRoute(...)` for filters, search schemas, and preloads. Navigate with programmatic `useNavigate` or plain `<a href>` links (the router claims anchors automatically).
- **Data fetching:** `query(fn, name)` definitions live in `src/api/queries.ts`. Route `preload` functions start the reads before render; components consume them through `createMemo` under `<Loading>`/`<Errored>` boundaries. Solid 2 primitives drive list/pagination and mutations: `createMemo(async previous => ...)` accumulates homepage pages (with `use-infinite-scroll`), and `action(function* ...)` + `createOptimistic`/`createOptimisticStore` + `revalidate` keep writes optimistic and reconciled with fresh query results.
- **API client** is **Eden treaty** (`@elysia/eden`, 2.0 — the 1.x package was `@elysiajs/eden`), typed end-to-end against the server's `App` type: `appClient = treaty<App>(env.apiBaseUrl, { fetch: { credentials: 'include' } })`. Response unwrapping goes through `unwrapResponse(...)` which throws `ApiError`. Cookies carry the session (`credentials: 'include'`). Auth-specific calls go through `better-auth/client` `authClient`.
- **UI kit:** components under `components/ui/**` wrap `@ui-sdk/solid/*` headless components with Tailwind classes. Icons come from `@lucide/solid` (brand marks in `components/brand-icons.tsx`); toasts use `@ui-sdk/solid/toast` via `components/ui/toast.tsx`. When adding a UI primitive, extend this wrappers layer. Feature components live under `components/<feature>/`. Markdown rendering uses `marked` + `DOMPurify` (`src/lib/markdown.ts`), and avatar cropping uses `@ui-sdk/solid/image-cropper` + `cropImage`.
- **Styling:** Tailwind **v4** via `@tailwindcss/vite` (CSS-first config in `src/style.css`); `tw-animate-css`. `style.css` imports `@ui-sdk/core/layer.css` first and `@ui-sdk/core/web.css` after Tailwind in `layer(components)`; `:root` maps `--ui-*` tokens to the app's theme variables.
- **Env/config:** all `VITE_*` vars are read once in `src/config/env.ts` (`VITE_API_BASE_URL` default `http://localhost:3000`, `VITE_APP_NAME`, `VITE_RECOMMENDATION_PAGE_SIZE` default `12`), not scattered through the app.
- Server env vars live in `apps/server/.env` (gitignored): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, optional `TRUSTED_ORIGINS`/`PORT`/`NODE_ENV`, and optional AI-summary vars (`AI_SUMMARY_API_KEY`, `AI_SUMMARY_MODEL`, `AI_SUMMARY_BASE_URL`). There is no committed `.env.example`.

## Development workflow notes

- Working tree is usually on `master` and commits are small, scoped, conventional (`feat(scope): …`, `refactor(scope): …`, `fix(scope): …`), with Chinese descriptions.
- Solid 2 dev builds print `[CODE]` diagnostics in the browser console; fix the cause rather than suppressing it (see `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md`).
- When changing DB fields, keep `schema.ts`, `relations.ts`, `db/model.ts` refinements, and any `contentType` unions (`content_kind`) consistent. The `ContentType` union is mirrored in web's `src/types/content.ts` and `types/response.ts`-style models.
- Prefer small, surgical diffs. Run `bun run lint` before finishing — it must pass with zero errors **and zero warnings** (see "Lint conventions"). `bun run fmt:check` is expected to fail on the pre-existing baseline; only keep formatting clean in the files you touched.
