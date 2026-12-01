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

Full description: `docs/architecture.md` (data flow, module layout, sources, persistence, archive, scheduling, env vars, time, routing, views, copy). Read it before changing `src/lib/cinemas/`, `src/server/` or the workflows. The rules that bite most often:

- `src/lib/cinemas/` is a DDD module (Plannix Pattern B, read-only); outside code imports only `#/lib/cinemas` (client-safe) and `src/server/*` alone imports `#/lib/cinemas/server`.
- Sources return raw rows as the site writes them; title and time normalisation happen in the domain. A real failure throws a plain `Error`, a known source limit throws `SourceLimit` with an Italian visitor-facing message.
- Time always goes through `src/lib/time.ts` (Europe/Rome), never the server's local timezone.
- UI text lives in `messages/<locale>.json` (Paraglide, base locale `it`), never inline; add a key to every locale, then `pnpm check-messages`.
- A new cinema: the `add-cinema` skill.

## Gotchas

- **New snapshot fields lag a deploy.** Programmes are kept up to 7 days and served stale, so rows written before a deploy lack any new field for days on a date nobody visits. Read new fields as optional, and get the owner's sign-off before changing the wire shape (`programme.model.ts`).
- **Stale Paraglide output.** A new message key fails type-check until `pnpm exec paraglide-js compile --project ./project.inlang --outdir ./src/paraglide --strategy baseLocale --emit-ts-declarations` runs (the `postinstall` script). Add the key to every locale, then `pnpm check-messages`.
- **Paraglide needs jsdelivr.** `project.inlang` loads its plugin from cdn.jsdelivr.net at compile time; where that host is blocked (cloud sandbox) compile still says success but emits no messages, so `tsc` fails with "no exported member 'm'". Point a scratch copy of `project.inlang` at a local `npm pack` of the plugin to verify.
- **Scratch scripts** that scrape use `.mts` (top-level await) and run with `pnpm exec tsx`. Keep them out of the repo.
- **The schedule runs far less often than its cron says** (general rule: `leo-nextjs` → `references/hosting-and-scheduling-gotchas.md`). From 2026-10-16 to 10-25 the refresh ran 2–6 times a day, the first around 13:00 in Milan. Check `gh run list --workflow refresh-programme.yml` before assuming a 30-minute refresh.
- **Upstash store here:** `maxmemory` 64 MB with `noeviction` (general limits in the same reference). `.env.local` points at the production store, so stay read-only from a laptop; Vercel Preview also holds the read-write token (`vercel env ls`), so previews write the same store.
- **Previews are behind Vercel Authentication** (use `vercel curl`, see the same reference); the Vercel MCP connector is not authorised for this project.
- **Cinema Mexico's host answers `curl` with 999** while `pnpm try-cinema mexico` works: verify adapters with `try-cinema`. Ducale and Eliseo time out on some days.
- **Booking links.** Systems in use: Webtic (Asteria, Orfeo, Ducale, Centrale), 18tickets (Cinemino, Arlecchino), Cinebot, Stella's own `/biglietteria/`. Mexico and Eliseo have none. Arlecchino is the only source found with per-film booking URLs (`…18tickets.it/film/<id>`, the card's `dkrcma-ticket-link-cta` link, absent on event cards); its adapter reads them into `ticketUrl`.
- **Add to calendar.** `src/lib/calendar.ts` (pure, tested) builds a two-hour event from a show: Google gets Milan wall-clock times plus `ctz=Europe/Rome`, the `.ics` gets UTC; a show before 05:00 starts the next calendar date. `open-in-calendar.ts` downloads the `.ics` on Apple platforms (`navigator.platform`) and opens Google elsewhere. Unverified on a real iPhone: that Safari offers "Add to Calendar" for the downloaded blob.
- **Film grouping** across cinemas uses an exact key (case, accents, apostrophes, spacing). Never fuzzy distance: `Rider` and `Digger` are different films.
- **Design process.** Product changes go brainstorm, then a spec in `docs/superpowers/specs/` (local only, gitignored), then a plan in `docs/superpowers/plans/`, then code. The Oggi · Settimana canvas boards are committed in `design/canvas/oggi-settimana/` (republish with `root` there and `file_path` `project/canvas.json`); other mockups are throwaway. `.superpowers/` is gitignored. Design-system hook flags on mockups are expected noise.

## Session reflection

At the end of each substantial piece of work (a spec approved, a PR merged, a session wrapping up) run the `leo-check-learnings` skill's short form and update the repo's notes in a few lines. Repo routing for each item:

- **Project facts** go in **Gotchas** above, the developer's preferences in the `leo-working-with-cinema-milano` skill (`references/workflow-and-design-taste.md`), product decisions in `PRODUCT.md`. Update an existing entry instead of adding a duplicate.
- **Check for extractable components** in the code written this session: the same markup and classes in 2+ places with the same intent (the showtime item in the cinema section and the film detail). Extract it and replace every copy now, in the same PR. Leave it alone when the copies differ in intent (two links with different analytics events). Run `/impeccable extract` when unsure.
- **Apply:** edit these files and show the diff. Commit them as their own docs commit only when asked. Ask first before changing shared rules, hooks, settings or skills.

## Design

The visual direction (category-standard listing at Apple / Citymapper / MUBI craft, system UI type, "Arancio tram" accent) is recorded in `PRODUCT.md`; the design system itself is in `DESIGN.md`.
