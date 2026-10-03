---
paths:
  - "src/lib/**"
  - "src/server/**"
  - "scripts/**"
---

# Module structure

A module is a folder under `src/lib/` that owns one domain (`cinemas/`). Single-file utilities (`src/lib/time.ts`, `src/lib/utils.ts`) are not modules and stay flat.

## Layout

```
src/lib/<module>/
├── index.ts          ← the module's export list; the ONLY entry point from outside
└── internal/
    ├── <name>.types.ts    ← domain types
    ├── <name>.ts          ← pure derivation (no IO): normalising, ranking, grouping
    ├── <io-thing>.ts      ← IO shells: fetching, parsing a source
    └── <kind>/            ← a subfolder per family of siblings (e.g. adapters/<id>.ts)
```

- **Outside code imports only the module root** (`#/lib/cinemas`), never a path inside `internal/`. If a consumer needs another symbol, add it to `index.ts`. Exemption: `scripts/` tooling that must reach one internal file by name (`try-cinema` loads a single adapter).
- **Nothing at the module root besides `index.ts` and `internal/`.** Only create subfolders the module actually needs. An empty folder is noise.
- **Never re-export an imported symbol, except in a module's `index.ts`.** A file exports what it defines. A second barrel hides where code lives and creates two import paths for one symbol.
- Keep module-scope side effects out of anything reachable from `index.ts`. They fire in every consumer.
- Prefer `import type` when a consumer only needs the shape.
- Imports within one folder use `./x`. Across folders, use the `#/` alias, not `../`.
- Move files with `git mv`, then check `git show --stat HEAD` that each entry is a rename, not a delete plus an add.

`src/lib/cinemas/` predates this layout: its files sit at the module root and `src/server/showtimes.ts` imports `title`/`types` directly. Restructure it when it is next substantially touched. Don't copy its current shape for a new module.

## Layers

- **Functional core, imperative shell.** Derivation (title normalisation, ranking, grouping) is pure functions taking the minimum input they need: the slice, not the whole result. IO (fetch, cache, clock) lives in thin shells that call them.
- **Server fns are thin glue.** `src/server/*` validates input, reads the clock and cache, calls the module and returns. Domain logic (merging adapter results, ranking cinemas, cleaning titles) belongs in the module, where it is callable without the framework. Smell: a server fn importing a domain helper or iterating over adapters itself.
- **Readers stay faithful, mappers prune.** An adapter surfaces what the source has. Trimming to what the page shows happens in the module's mapping step, not by narrowing what the adapter reads.
- **Return raw values; format at the presentation boundary.** Times stay `HH:MM`, dates stay `YYYY-MM-DD`. Locale formatting (`prettyDate`) happens in the route or component.
- **Server-owned values never come from the client.** TTLs, limits and concurrency live as constants in the module. A request carries only what the user chose (`date`).
- A `switch` over a union ends in an exhaustiveness guard (`default: { const unreachable: never = value; throw new Error(…) }`), so a new member fails the build instead of silently falling through.

## Tests (when added)

- Tests sit in `__tests__/` next to the code they cover, so a moved file takes its test with it.
- Pure derivation files are the first thing to test. Adapters are verified against the live site with `pnpm try-cinema`.
