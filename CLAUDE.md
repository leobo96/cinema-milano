# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

"Cinema Milano oggi": one page listing today's showtimes for a curated set of Milan cinemas, scraped server-side from each cinema's public website. Product scope, audience and undecided questions live in `PRODUCT.md` — read it before UI or scope changes. UI copy is Italian.

## Commands

```bash
pnpm dev                          # dev server on :3000
pnpm build                        # production build (Nitro, deployed to Vercel)
pnpm check                        # Biome lint + format check (tabs, double quotes)
pnpm exec tsc --noEmit            # type-check (no script for it)
pnpm test                         # node:test via tsx, src/**/__tests__/*.test.ts
pnpm try-cinema <module> [date]   # run one adapter, print its films as JSON
                                  #   e.g. pnpm try-cinema eliseo 2026-10-04
pnpm export-archive <from> [to]   # archived screenings as CSV (--json: rows; --files <dir>: one file per day)
pnpm dlx shadcn@latest add <name> # add a shadcn/ui component (src/components/ui/)
pnpm check-messages               # fail on unused message keys or keys missing from a locale
```

Tests cover the pure domain helpers and the serializer, in `__tests__/` beside the code. Adapters have none: `try-cinema` against the live site verifies them.

## Architecture

`src/lib/cinemas/` is a DDD module (Plannix Pattern B, read-only); the `leo-working-with-cinema-milano` skill (leo plugin, `references/modules.md`) has the rules. Paths below are under `src/lib/cinemas/internal/`.

Data flow: `src/routes/index.tsx` loader → `getShowtimes` server fn (`src/server/showtimes.ts`: validate, clock, format) → shared `cinemas` instance (`src/server/cinemas.ts`, built once via `#/lib/cinemas/server`) → `GetProgrammeQueryHandler` (`core/queries/get-programme/`): serve a fresh `Programme` from Redis, else `ProgrammeLoader` (`core/loaders/`) scrapes every source in parallel → serializer → `Programme.build` → save → return its snapshot.

The film drawer's coming days load after hydration: `getUpcoming` (`src/server/showtimes.ts`, `upcomingQuery`) reads today+1…today+`REFRESH_DAYS_AHEAD` through the same handler (`getUpcomingProgrammes`; a day whose read fails is left out). The pure week helpers (`filmDays`, `filmSections`, `publishedUntil`, `isPartialDay`) are in `core/domain/film-week.ts`.

Scheduled refresh: `.github/workflows/refresh-programme.yml` (every 30 min, 07–22 UTC; Vercel Hobby cron is daily-only) → `POST /api/refresh-programme` (`src/routes/api/`, `src/server/refresh-programme.ts`, bearer `CRON_SECRET`) → `RefreshProgrammeCommand` (`core/commands/refresh-programme/`) re-scrapes today + `REFRESH_DAYS_AHEAD` days. The page's scrape-on-miss and background refresh are the correctness path; the schedule only keeps data fresher and feeds the archive.

Archive backup: `.github/workflows/archive-programme.yml` (daily 04:00 UTC) runs `pnpm export-archive <today−30> <yesterday> --files` with the read-only Upstash token (GitHub secrets `KV_REST_API_URL`, `KV_REST_API_READ_ONLY_TOKEN`) and commits finished days to the orphan branch `archive` (`archive/<YYYY>/<date>.json`), the permanent copy.

- **Entry points**: `#/lib/cinemas` (`index.ts`) is client-safe: snapshot types, the pure showtime helpers and the `film-group` helpers (`groupFilms`, `matchesQuery`, `cinemaCount`, `filmGroupKey`) the page uses. `#/lib/cinemas/server` (`server.ts`) exports the module factory, and only `src/server/*` may import it, so scraper code never reaches the browser bundle.
- **Domain** (`core/domain/`): `Programme` aggregate (one date, all cinemas; ranks listings, owns cache freshness) → `Listing` entity (one cinema: films, notice or error) → `Film` entity. State is private, read via `.snapshot`; snapshot types in `programme.model.ts` are the wire shape. `film-title.ts`, `showtime.ts` and `film-group.ts` (groups listings into films by exact key, searches by title) are pure value logic. Snapshots carry the cinema's `neighbourhood` and each film's `ticketUrl` (null when the cinema has no per-film link; the cinema's own booking link is the fallback).
- **Sources** (`implementations/sources/<id>.source.ts`): one per cinema, each a `CinemaSource` (port in `core/repos/cinema-source.port.ts`) whose `scrape(date)` returns raw `FilmRow[]` (title, cover, times) for a `YYYY-MM-DD` date in Europe/Rome. They parse HTML with regexes over `fetchHtml` output — no DOM parser. Shared helpers (`fetchHtml` with UA + 20s timeout, `decodeEntities`, `meta`, `mapLimit`, Italian `monthNames`) are in `implementations/html.ts`. The JSDoc above each source documents the site's markup; keep it current when a parser changes.
- **Adding a cinema**: new source file, register it in `implementations/sources/cinema-sources.ts`, add its short name to `src/lib/cinema-names.ts` (shown on poster tiles), verify with `try-cinema` (see the `leo-add-cinema` skill).
- **Errors vs. limits**: throw a plain `Error` for real failures (logged by the query handler; the cinema shows an error card, the rest of the page still loads via `Promise.allSettled`). Throw `SourceLimit` with an **Italian, visitor-facing** message for known source limitations (e.g. a site that only publishes today); it is shown as a notice, not an error. `core/repos/programme.serializer.ts` turns each settled scrape into `ListingFacts`.
- **Title normalisation** (`core/domain/film-title.ts`) happens in `Programme.build`/`Film.create`, not in sources: strips year brackets, pulls version markers (V.O., original version…) into `tags`, and re-cases ALL-CAPS titles using a normal-case spelling seen at another cinema that day, falling back to Italian-aware title case. Sources return titles as the site writes them. Times likewise: `normaliseTimes` (`showtime.ts`) pads, dedupes and night-orders them in `Film.create`.
- **Persistence**: `ProgrammeRedisRepo` (`implementations/`, Upstash REST via `@upstash/redis`) stores a `ProgrammeRow` per date under `programme:<date>`, kept `PROGRAMME_KEEP_MS` (7 days) and fresh for `PROGRAMME_FRESH_MS` (45 min, `Programme.isFreshAt`). A stale stored programme is served at once while `GetProgrammeQueryHandler` re-scrapes it in the background: the server fn passes `runInBackground(getRequest())` (`src/server/run-in-background.ts`), which hands the task to the request's `waitUntil` (Vercel via Nitro/h3). Only a date with nothing stored waits for a scrape. `programme.serializer.ts` owns row ↔ entity conversion. `now` is computed per request (not stored) because it drives the "already started" styling.
- **Archive**: `ProgrammeLoader.load` also merges every scrape of today…today+`REFRESH_DAYS_AHEAD` into an `ArchivedDay` (`core/domain/archived-day.aggregate.ts`: raw titles, `times` seen on the day vs `announcedTimes` seen only ahead; nothing is ever removed) under `archive:<date>`, kept 30 days (`ARCHIVE_TTL_MS`). Production only (`archiveFor(VERCEL_ENV)`): laptops and previews share the prod store, so they never write it. Best effort: a failure logs `[archive] <date>: …` and never fails the page. Read it back with `pnpm export-archive`.
- **Env vars**: `KV_REST_API_URL` + `KV_REST_API_TOKEN` (from the Upstash store connected in Vercel; the server throws at startup without them, so `pnpm dev` needs them in `.env.local`), and `CRON_SECRET` (Vercel env + GitHub secret, plus `SITE_URL` as a GitHub repo variable). For a throwaway local store: `docker run` Redis plus `hiett/serverless-redis-http` (`SRH_MODE=env`, `SRH_TOKEN`, `SRH_CONNECTION_STRING`) and point `KV_REST_API_URL` at it.
- **Time**: always go through `src/lib/time.ts` (`todayInRome`, `timeInRome`, `prettyDate`, `isIsoDate`) — never the server's local timezone. Whether a show has started and film ordering live in `core/domain/showtime.ts` (shows before 05:00 count as the end of the night).
- **Routing**: TanStack Start file-based routes in `src/routes/`; `src/routeTree.gen.ts` is generated (`pnpm generate-routes`, also done by the Vite plugin) — don't edit it. Routes: `/` with optional `?date=YYYY-MM-DD` and `?film=<key>` (opens that film's detail; today only). `/cinema` is Esplora cinema (`src/routes/cinema.tsx`): today's cinemas as cards, each opening a cinema drawer with its week.
- **Views**: the page is Oggi (`FilmGallery`: a poster grid with the install and interest cards in it; once today's shows are over it shows tomorrow's films and an "Apri Settimana" link) or Settimana (`WeekView`: a card per day, from `weekFilms`). `FilmDetail` opens as a drawer (side panel from 640px) over either. `ViewBar` holds the `Settimana · Oggi` switch, the "Cinema" link and the title search; `useViewPreference` (`src/hooks/`) keeps the last view in localStorage (`"oggi" | "settimana"`, anything else reads as Oggi), written from the switch and from "Apri Settimana". Other days (`?date=`) always show Oggi's gallery without the bar. Events: `film_opened`, `booking_link_opened`, `calendar_added` (`src/lib/analytics.ts`).
- **Imports**: use the `#/*` alias for `src/*`.
- **Copy**: UI text lives in `messages/<locale>.json` (Paraglide, base locale `it`), never inline. Components call `m.<key>()` from `#/paraglide/messages`; `src/paraglide/` is generated (Vite plugin and `postinstall`) and gitignored. Add a key to every locale file, then run `pnpm check-messages`. Sentences with links, times or icons use `ParaglideMessage` (`@inlang/paraglide-js-react`) with `{#tag}…{/tag}` markup. Still Italian-only: `SourceLimit` notices, `prettyDate` and `public/manifest.webmanifest`.

## Gotchas

- **New snapshot fields lag a deploy.** Programmes are kept up to 7 days and served stale, so rows written before a deploy lack any new field for days on a date nobody visits. Read new fields as optional, and get the owner's sign-off before changing the wire shape (`programme.model.ts`).
- **Stale Paraglide output.** A new message key fails type-check until `pnpm exec paraglide-js compile --project ./project.inlang --outdir ./src/paraglide --strategy baseLocale --emit-ts-declarations` runs (the `postinstall` script). Add the key to every locale, then `pnpm check-messages`.
- **Paraglide needs jsdelivr.** `project.inlang` loads its plugin from cdn.jsdelivr.net at compile time; where that host is blocked (cloud sandbox) compile still says success but emits no messages, so `tsc` fails with "no exported member 'm'". Point a scratch copy of `project.inlang` at a local `npm pack` of the plugin to verify.
- **Scratch scripts** that scrape use `.mts` (top-level await) and run with `pnpm exec tsx`. Keep them out of the repo.
- **The schedule runs far less often than its cron says.** GitHub drops most scheduled runs: from 2026-10-16 to 10-25 the refresh ran 2–6 times a day, the first around 13:00 in Milan. Check `gh run list --workflow refresh-programme.yml` before designing anything that assumes a 30-minute refresh.
- **Upstash store limits.** `INFO` reports `maxmemory` 64 MB with `noeviction`, so a full store rejects writes and never evicts. The free tier has no backups. Reading prod from a laptop: `.env.local` points at the production store, so stay read-only. Vercel Preview also holds the read-write token (`vercel env ls`), so previews write the same store.
- **Previews are behind Vercel Authentication.** Plain curl gets a 302 and the Vercel MCP connector is not authorised for this project; `vercel curl <path> --deployment <preview-url> -- <curl args>` works.
- **Some sites block curl.** Cinema Mexico's host (IIS WAF) answers `curl` with 999, while `pnpm try-cinema mexico` works. Verify adapters with `try-cinema`, not curl. Ducale and Eliseo time out on some days.
- **Booking links.** Systems in use: Webtic (Asteria, Orfeo, Ducale, Centrale), 18tickets (Cinemino, Arlecchino), Cinebot, Stella's own `/biglietteria/`. Mexico and Eliseo have none. Arlecchino is the only source found with per-film booking URLs (`…18tickets.it/film/<id>`, the card's `dkrcma-ticket-link-cta` link, absent on event cards); its adapter reads them into `ticketUrl`.
- **Add to calendar.** `src/lib/calendar.ts` (pure, tested) builds a two-hour event from a show: Google gets Milan wall-clock times plus `ctz=Europe/Rome`, the `.ics` gets UTC; a show before 05:00 starts the next calendar date. `open-in-calendar.ts` downloads the `.ics` on Apple platforms (`navigator.platform`) and opens Google elsewhere. Unverified on a real iPhone: that Safari offers "Add to Calendar" for the downloaded blob.
- **Film grouping** across cinemas uses an exact key (case, accents, apostrophes, spacing). Never fuzzy distance: `Rider` and `Digger` are different films.
- **Design process.** Product changes go brainstorm, then a spec in `docs/superpowers/specs/` (local only, gitignored), then a plan in `docs/superpowers/plans/`, then code. The Oggi · Settimana canvas boards are committed in `design/canvas/oggi-settimana/` (republish with `root` there and `file_path` `project/canvas.json`); other mockups are throwaway. `.superpowers/` is gitignored. Design-system hook flags on mockups are expected noise.

## Session reflection

At the end of each substantial piece of work (a spec approved, a PR merged, a session wrapping up), reflect on the session and update the repo's notes. Keep it to a few lines. The `check-learnings` skill is the fuller version, run only when asked.

- **Look at, in order:** corrections, short or ambiguous messages from the developer, approaches they confirmed, surprises (a tool or site that misbehaved), and claims you stated without checking.
- **A short reply is usually a preference about the whole product or design,** not only your last output. If you guessed its scope, say so and record the real one.
- **Keep only what is repeatable and transferable:** it will come up again, and it applies beyond the exact file or task. State it as a general rule with this case as the example. Drop one-offs, anything the code or git already shows, and anything already written.
- **Route each item to one home:** project facts in **Gotchas** above, the developer's preferences in the `leo-working-with-cinema-milano` skill (`references/workflow-and-design-taste.md`), product decisions in `PRODUCT.md`. Update an existing entry instead of adding a duplicate.
- **Check for extractable components** in the code written this session: the same markup and classes in 2+ places with the same intent (the showtime item in the cinema section and the film detail). Extract it and replace every copy now, in the same PR. Leave it alone when the copies differ in intent (two links with different analytics events). Run `/impeccable extract` when unsure.
- **Include process slips** (a misread request, an unverified claim, work done in the wrong order) as a rule that prevents them.
- **Mark a claim you did not verify as unverified.** Fix or delete an entry that turns out wrong.
- **Apply:** edit these files and show the diff. Commit them as their own docs commit only when asked. Ask first before changing shared rules, hooks, settings or skills.

## Design

`.impeccable/` holds design-tool state. The visual direction (category-standard listing at Apple / Citymapper / MUBI craft, system UI type, "Arancio tram" accent) is recorded in `PRODUCT.md`; the design system itself is in `DESIGN.md`.
