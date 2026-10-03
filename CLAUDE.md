# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

"Cinema Milano oggi": one page listing today's showtimes for a curated set of Milan cinemas, scraped server-side from each cinema's public website. Product scope, audience and undecided questions live in `PRODUCT.md` — read it before UI or scope changes. UI copy is Italian.

## Commands

```bash
pnpm dev                          # dev server on :3000
pnpm build                        # production build (Nitro, deployed to Vercel)
pnpm check                        # Biome lint + format check (tabs, double quotes)
pnpm exec tsc --noEmit            # type-check (no script for it)
pnpm try-cinema <module> [date]   # run one adapter, print its films as JSON
                                  #   e.g. pnpm try-cinema eliseo 2026-10-04
pnpm dlx shadcn@latest add <name> # add a shadcn/ui component (src/components/ui/)
```

There is no test suite. `try-cinema` against the live site is how an adapter is verified.

## Architecture

Data flow: `src/routes/index.tsx` loader → `getShowtimes` server fn (`src/server/showtimes.ts`: validate, cache, clock) → `scrapeProgramme` (`#/lib/cinemas`) runs every adapter in `cinemas` (`internal/cinemas.ts`) in parallel → `buildProgramme` (`internal/programme.ts`, pure) normalises into `CinemaResult[]` → rendered.

`src/lib/cinemas/` follows `.claude/rules/modules.md`: outside code imports only `#/lib/cinemas` (`index.ts`); everything else lives in `internal/`.

- **Adapters** (`src/lib/cinemas/internal/adapters/<id>.ts`): one per cinema, each exporting a `Cinema` (`internal/cinema.types.ts`) whose `scrape(date)` returns raw `Film[]` (title, cover, times) for a `YYYY-MM-DD` date in Europe/Rome. They parse HTML with regexes over `fetchHtml` output — no DOM parser. Shared helpers (`fetchHtml` with UA + 20s timeout, `decodeEntities`, `meta`, `mapLimit`, Italian `monthNames`) are in `internal/html.ts`. The JSDoc above each adapter documents the source site's markup; keep it current when a parser changes.
- **Adding a cinema**: new adapter file in `internal/adapters/`, register it in `cinemas` (`internal/cinemas.ts`), verify with `try-cinema`.
- **Errors vs. limits**: throw a plain `Error` for real failures (logged; the cinema shows an error card, the rest of the page still loads via `Promise.allSettled`). Throw `SourceLimit` with an **Italian, visitor-facing** message for known source limitations (e.g. a site that only publishes today); it is shown as a notice, not an error.
- **Title normalisation** (`internal/title.ts`) happens centrally in `buildProgramme`, not in adapters: strips year brackets, pulls version markers (V.O., original version…) into `tags`, and re-cases ALL-CAPS titles using a normal-case spelling seen at another cinema that day, falling back to Italian-aware title case. Adapters should return titles as the site writes them.
- **Caching**: in-memory per date in the server fn; the TTL (`PROGRAMME_TTL_MS`) is owned by the module. `now` is computed per request (not cached) because it drives the "already started" styling.
- **Time**: always go through `src/lib/time.ts` (`todayInRome`, `timeInRome`, `prettyDate`, `isIsoDate`) — never the server's local timezone. Whether a show has started and film ordering live in `internal/schedule.ts` (shows before 05:00 count as the end of the night).
- **Routing**: TanStack Start file-based routes in `src/routes/`; `src/routeTree.gen.ts` is generated (`pnpm generate-routes`, also done by the Vite plugin) — don't edit it. Only route is `/` with optional `?date=YYYY-MM-DD`.
- **Imports**: use the `#/*` alias for `src/*`.

## Design

`.impeccable/` holds design-tool state. Inter is an intentional, user-confirmed typeface — don't flag or replace it.
