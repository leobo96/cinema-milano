# Film view ("Per film") design

Date: 2026-10-18. Status: approved by the owner, 2026-10-18.

## Intent

A visitor who wants a specific film, or who wants to see what is on across all cinemas, should get there in one screen. Today the page is organised only by cinema. The film view adds a second door onto the same data: a poster gallery of every film showing today, where tapping a poster shows which cinemas screen it, at what times, with a booking link.

Why: PRODUCT.md persona 2 ("where is X showing?"). The owner also uses today's programme as a proxy for what the cinemas are running this week, so "all the films, and where" is the minimum useful answer.

## Goals

- A "Per film" view beside the existing "Per cinema" view, switchable at the top of the page.
- A gallery of all films with at least one showing today, one tile per film.
- Tapping a tile opens a drawer (phone) or side panel (desktop) with the film's cinemas, neighbourhoods, times and booking links.
- Title search that filters the gallery.
- Films screened at several cinemas appear once, even when the cinemas spell the title differently.

## Non-goals

- Searching by director or actor (no source publishes them).
- Other days, a week view, or a map or distance.
- Synopsis, ratings, trailers, prices.
- A checkout (decided against in PRODUCT.md).
- Feature flags or rollout toggles.

## Anti-goals

- The expanded content must not shift the gallery (the owner rejected inline expansion).
- A booking link must never imply a film-level page when it is the cinema's page.
- No fuzzy title matching. A wrong merge (for example `Rider` and `Digger`) is worse than a missed one.

## Decisions (the owner's, as made)

- Layout: poster gallery, two columns on a phone.
- Detail: a bottom drawer on phones, a right-hand side panel (about 420 px) on desktop. The gallery stays visible and does not move.
- Tile face: poster, title, and "N cinema" underneath.
- Ordering: films at the most cinemas first. This is the owner's confirmation of a guess, not a stated preference; ties keep a stable order (builder's call).
- Booking link text is just "Biglietti". No explanatory note.
- Arlecchino links to its real per-film page. Every other cinema links to its own booking page. Mexico and Eliseo have no booking page, so their rows show "Nessuna prenotazione online".
- "Per cinema" remains the default view. The switch remembers the visitor's last choice (browser storage, wrapped in try/catch).
- An open film has a shareable URL via a search param, such as `?film=<key>`.

- Controls sit within thumb reach on phones: a floating bar at the bottom holds the "Per cinema / Per film" switch (full width of the bar) with a round search button on its right. Tapping search turns the bar into the search field above the keyboard, the button becomes close, and the gallery filters as the visitor types. On desktop the same controls sit at the top.
- Wire-shape additions (`neighbourhood`, film `ticketUrl`) and the draft labels are approved.
- Desktop panel overlays the gallery; the gallery never reflows.
- The film view is today only. With `?date=` set to another day, the page stays on the cinema view and the "Per film" switch is hidden.

## Behaviour

**Gallery.** Built client-side from the programme snapshot already on the page, by grouping films across listings with a grouping key: lowercase, accents stripped, apostrophes and other punctuation removed, whitespace removed. `L'estranea`, `L’Estranea` and `L’estranea` become one film; `Primetime` and `Prime Time` become one. The displayed title is the most common spelling, falling back to the first. Version tags (V.O. and similar) stay on the cinema row, not in the key.

The cover comes from the first listing that has one.

**Drawer and panel.** Header: small poster, title, "N cinema oggi", close control. Body: a grouped list with one row per cinema: name, neighbourhood label, time chips, booking link (minimum 44 px tap target). The next upcoming showtime across all rows is highlighted in the accent colour; shows that have already started are muted and struck through, using the existing `showtime.ts` logic.

Close by dragging the handle (phone), tapping the dimmed area, the close control, or Esc. Focus moves into the surface on open and returns to the tapped poster on close. While open on a phone the page behind does not scroll.

**Search.** A text field above the gallery, matching titles with the same grouping key. Empty result shows "Nessun film trovato".

**Failed cinemas.** A cinema whose listing errored or carries a notice contributes no films. The film view must still say so plainly (PRODUCT.md principle 5), for example a line under the gallery naming cinemas with no data today. Exact wording is the builder's.

## Data and wire shape

The gallery needs no new data except two additions. Both change the wire shape (`ProgrammeSnapshot`, `ProgrammeRow`) and need the owner's sign-off per project rules:

1. `neighbourhood: string` on each listing, set by hand on each `CinemaSource`, the same path `ticketUrl` took.
2. `ticketUrl: string | null` on each film, so Arlecchino can supply its per-film URL. Other sources leave it null and the UI falls back to the cinema's `ticketUrl`.

Neighbourhood labels (the author's draft, to be confirmed): Stella, Niguarda; Asteria, Loreto; Cinemino, Isola; Orfeo, Città Studi; Mexico, Navigli; Ducale, Sempione; Eliseo, Porta Romana; Arlecchino, Duomo; Centrale, Centro.

Stored programmes are cached up to 45 minutes, so a deploy shows no neighbourhoods or film links until the next refresh. The builder must handle rows lacking the new fields without crashing.

## Constraints

- Copy goes through Paraglide (`messages/it.json` and `en.json`), never inline.
- Follow `.claude/rules/codestyle.md`, including no comments by default and no `as` casts.
- Reuse shadcn/ui primitives in `src/components/ui/` where they fit, such as a drawer or sheet; add via `pnpm dlx shadcn@latest add`.
- Visual language comes from DESIGN.md: iOS grouped list, system type, "Arancio tram" accent. No new palette.
- Analytics: PostHog events for opening a film and for clicking a booking link, with the film key and cinema id, typed in `src/lib/analytics.ts`.
- Verify before done: `pnpm exec tsc --noEmit`, `pnpm check`, `pnpm check-messages`, and exercise the UI in a browser at phone and desktop widths. There is no test suite. The grouping key is pure logic and is the one place a small test or a `try-cinema`-style script is worth adding.

## Calls made after review (author's, change if wrong)

- The grouping key is computed client-side from the snapshot's already-cleaned titles. Display title is the most common spelling. Ties in ordering sort alphabetically by key. Empty or all-punctuation titles never merge.
- The neighbourhood label also appears in each cinema's header in the cinema view, as muted footnote text, as PRODUCT.md already promises.
- The cinema view keeps omitting the booking link where a cinema has none. Only the film drawer shows "Nessuna prenotazione online".
- An unknown or stale `?film=` key is ignored and removed from the URL.
- Arlecchino's per-film URL: the builder verifies with `pnpm try-cinema arlecchino` whether the card links are per-film and stable. If they are not, ship with the cinema fallback and drop the claim.

## Left to the builder

- Where the grouping key lives (likely `film-title.ts` or a sibling) and its tie-breaking rules.
- Whether the film view is a route search param, a component state, or both, as long as `?film=` deep links work.
- The exact drawer and panel implementation and breakpoint.
- Loading, empty, and all-cinemas-failed states.
- Wording for Italian copy, to be reviewed by the owner.
