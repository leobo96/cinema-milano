---
name: add-cinema
description: Add a new Milan cinema to the page, or fix a broken cinema adapter (scraper). Use when asked to add/cover a cinema, or when a cinema shows an error card or wrong showtimes.
---

# Add or fix a cinema adapter

Adapters live in `src/lib/cinemas/internal/implementations/sources/<id>.source.ts`. Architecture and the error/limit rules are in `docs/architecture.md` and `CLAUDE.md`. This is the workflow.

## 1. Inspect the source first

Fetch the programme page (`curl -sA 'Mozilla/5.0' <url>`) and find where the showtimes actually are before writing a parser:

- Server-rendered HTML with all days on one page → one fetch, regex over blocks. Example: `eliseo.source.ts`.
- List page + one page per film → collect film URLs, then fetch them with `mapLimit(items, 6, …)` from `#/lib/cinemas/internal/implementations/html`. Examples: `stella.source.ts`, `ducale.source.ts`.
- Site only publishes some days → throw `SourceLimit` with an Italian visitor-facing message for the others. Example: `orfeo.source.ts`.
- If the site blocks automated access (403s, bot walls, JS-only rendering with no data endpoint), stop and report — don't add workarounds. Fondazione Prada was dropped for this reason.

## 2. Write the adapter

- Export a `CinemaSource` (port in `core/repos/cinema-source.port.ts`; `id`, `name`, `url`, `scrape(date)`). `date` is `YYYY-MM-DD` in Europe/Rome.
- Use `fetchHtml`, `decodeEntities`, `meta`, `monthNames` from `#/lib/cinemas/internal/implementations/html`; no DOM parser dependency.
- Return times and titles exactly as the site writes them (`9.30` is fine; padding, dedupe and night ordering happen in `core/domain/showtime.ts`, title cleaning in `core/domain/film-title.ts`), `cover` as an absolute URL or `null`.
- Throw a plain `Error` when the expected markup is missing, so a site redesign shows up as an error card instead of a silently empty cinema.
- Put a JSDoc above the export describing the source markup the regexes rely on.

## 3. Register and verify

1. Add it to `cinemaSources` in `src/lib/cinemas/internal/implementations/sources/cinema-sources.ts`.
2. `pnpm try-cinema <id>` — today.
3. `pnpm try-cinema <id> <a date 1–3 days out>` — confirm other days work or throw `SourceLimit`.
4. Compare a few titles and times against the live site by hand.
5. `pnpm check` and `pnpm exec tsc --noEmit`.
6. Update the cinema list in `PRODUCT.md` (Operating Context) when adding or dropping one.
