---
paths:
  - "src/lib/**"
  - "src/server/**"
  - "scripts/**"
---

# Module structure (DDD)

A module is a folder under `src/lib/` that owns one domain. Module folders are plural (`cinemas/`); what they hold is singular (`Programme`, `cinema.entity.ts`). Single-file utilities (`src/lib/time.ts`, `src/lib/utils.ts`) are not modules and stay flat.

## Layout

```
src/lib/<module>/
├── index.ts                         ← client-safe exports: snapshot types, pure domain helpers
├── server.ts                        ← server-only exports: the module factory and interface
└── internal/
    ├── <module>.module.ts           ← the <Module>Module interface (the public surface)
    ├── <module>.module.impl.ts      ← create<Module>Module factory: wires repos, sources, handlers
    ├── core/
    │   ├── domain/                  ← aggregate, entities, value objects, *.model.ts snapshot types
    │   ├── commands/<name>/         ← <name>.ch.ts command handler (writes; returns void)
    │   ├── queries/<name>/          ← <name>.qh.ts query handler
    │   ├── loaders/                 ← IO shells shared by commands and queries (e.g. scrape → aggregate)
    │   ├── repos/                   ← *.repo.ts / *.port.ts interfaces, *.serializer.ts
    │   └── constants/               ← server-owned config (TTLs, limits); data only, no functions
    └── implementations/             ← IO: *.redisRepo.ts / *.inMemoryRepo.ts, sources/<id>.source.ts, fetch helpers
```

- Only create the subfolders the module needs. Nothing at the module root besides the entry files (`index.ts`, `server.ts`) and `internal/`.
- **Dependencies point inward.** `core/domain/` imports nothing outside itself except `core/constants/`. `core/` never imports `implementations/`. Only `*.module.impl.ts` names concrete implementations.
- Tests (when added) sit in `__tests__/` next to the code they cover.

## Public surface

- **Outside code imports only the module root** (`#/lib/cinemas`), never `internal/`. A consumer that needs another symbol gets it added to `index.ts`. Exemption: `scripts/` tooling that must reach one internal file by name (`try-cinema` loads a single source).
- **One public interface per module**, `<Module>Module`. A consumer needing part of it types its dependency as `Pick<XModule, "a">`. No second `*Port`/`*Reads` alias.
- **The module returns snapshots, never domain objects.** Server fn results are serialised to the client, so anything crossing `index.ts` at runtime is plain data typed by a `*.model.ts` snapshot type.
- **The client bundle must not reach IO.** `index.ts` exports pure domain helpers the page needs and types. The factory is exported from `#/lib/<module>/server`, a second entry point imported only by `src/server/*`. After changing exports, `pnpm build` and grep `.output/public` for a source URL. A hit means scraper code leaked into the browser bundle.
- **Never re-export an imported symbol** outside a module's entry files (`index.ts`, `server.ts`).
- Prefer `import type` when a consumer only needs the shape.
- Imports within one folder use `./x`. Across folders, use the `#/` alias.

## Domain (`core/domain/`)

- **The aggregate is the consistency boundary**: ask "what must be computed together?" A day's `Programme` is one aggregate, because title re-casing reads every cinema's films and ranking compares cinemas. Entities inside it (`Listing`, `Film`) are reached only through the aggregate.
- **Entities own their state privately and expose it through `.snapshot` only.** No getter that re-exposes a state field (`get title() { return this.state.title }`). A getter earns its place only when it derives something the snapshot doesn't hold (`get rank()`, `isFreshAt(now)`), and it reads through `this.snapshot`.
- Constructor input is one `private readonly state: XState` parameter property. No declare-then-assign.
- **Value objects are pure functions over primitives** when the wire needs the primitive anyway (`HH:MM` showtimes, title cleaning). Wrap them in a class only when the value has behaviour and never crosses the wire raw.
- Domain code is pure: no `fetch`, no `Date.now()`, no `console`. Time comes in as an argument.
- Snapshot types live in `<name>.model.ts` and are the wire shape. Rename a field there and the change applies everywhere: types, serializer, page.

## Repositories and sources (`core/repos/`, `implementations/`)

- **A repository interface lives in `core/repos/<name>.repo.ts`**, with `findById`/`save` at minimum. Implementations sit in `implementations/` (`<name>.inMemoryRepo.ts`). An in-memory repo is a legitimate production implementation. Swapping to a KV store or DB later changes one line in the module factory.
- **An external data source is a port** (`core/repos/<name>.port.ts`). Each implementation returns raw rows exactly as parsed. It never builds domain objects.
- **The serializer is the only raw↔domain converter** (`core/repos/<name>.serializer.ts`). No `fromRaw`/`hydrate` methods on entities or repos. It names every field on both sides, with no spread and no `return entity.snapshot`, so a shape change is a compile error in one place.
- An optional field uses a conditional spread, never `?? undefined`.

## Queries (`core/queries/`)

- **A query handler is a class**: `export class GetXQueryHandler { constructor(private readonly deps: GetXQueryHandlerDeps) {} async handle(input) {} }`, with `GetXQueryHandlerDeps` declared above the class. Deps are interfaces (repo, port), never concrete classes.
- The handler is the imperative shell: it loads from the repo, calls sources, asks the aggregate to build itself, saves it and returns its snapshot. Derivation lives on the aggregate/entities, never inline in the handler.
- Pure helpers with no dependencies stay functions beside the class.
- **A command handler is the same class shape with `execute(input): Promise<void>`.** Commands never return data; a caller that needs data afterwards runs a query.
- A step both a command and a query need (scrape every source → build the aggregate) is a loader class in `core/loaders/`, injected as `Pick<XLoader, "load">`. Never have a query call a command or vice versa.
- No events or command bus until something needs them.

## Module factory and server fns

- `create<Module>Module()` builds repos and handlers internally. Nothing user-specific or per-request binds at construction.
- **Build the module once per server process**, in `src/server/<module>.ts`, and import that instance from every server fn and API route. Per-request construction rebuilds clients on every call.
- **Persistence goes through the repo interface.** The concrete store (Upstash Redis) is chosen in `create<Module>Module` only. The repo reads its own env vars and throws a message naming them when they're missing; no fallback store.
- **Stored rows are rebuilt with entity constructors, never factories.** `fromRow` uses `new Film({...})`, not `Film.create`, which would re-run domain derivation (title cleaning) on already-derived data.
- **Scheduled writes are POST API routes** under `src/routes/api/`, guarded by `Authorization: Bearer $CRON_SECRET` (`timingSafeEqual`, length-checked). They take no parameters: the range is server-owned.
- **Server fns are thin glue.** `src/server/*` validates input, reads the clock, calls the module and returns. Smell: a server fn importing a domain helper, iterating over sources, or holding a cache.
- **Server-owned values never come from the client.** TTLs, limits and concurrency live in `core/constants/`. A request carries only what the user chose (`date`).
- **The module returns raw values; the server fn or page formats them.** Times stay `HH:MM`, dates stay `YYYY-MM-DD`, instants are epoch ms (`scrapedAt`).
- A `switch` over a union ends in an exhaustiveness guard (`default: { const unreachable: never = value; throw new Error(…) }`).
- Move files with `git mv`, then check `git show --stat HEAD` that each entry is a rename.
