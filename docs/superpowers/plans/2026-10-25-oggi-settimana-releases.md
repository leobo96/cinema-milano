# Oggi · Settimana: release plan

**Spec:** `docs/superpowers/specs/2026-10-25-oggi-settimana-design.md` · **Canvas:** https://claude.ai/artifact/UaH8VCYERHrgvc3uZJ82Hc

Five releases, one PR each, in this order. Each one is useful on its own, gets its own release note, and leaves the site coherent if the next one never ships. Each release gets its own detailed task plan (`2026-10-25-release-N-<name>.md`), written when that release starts, against `origin/master` as it stands then.

| # | Release | What a visitor notices | Depends on | Size |
|---|---|---|---|---|
| 0 | Docs (not a release) | nothing | — | ~1 h |
| 1 | Oggi, più chiaro | Where each film plays, at a glance | — | ~1 day |
| 2 | I prossimi giorni di ogni film | A film's whole week in its drawer | — | ~1.5 days |
| 3 | Aggiungi al calendario | Tap a time, add it to the calendar | 2 | ~1 day |
| 4 | Esplora cinema | A page per cinema with its week | 2, 3 | ~1 day |
| 5 | Settimana | The week, day by day, one tap away | 2, 3, 4 | ~2 days |

Sizes assume one agent working through a detailed plan, browser checks included.

## Rules for every release PR

- Branch from `origin/master` in a worktree (`../cinema-milano.worktrees/<name>`), one release per branch, PR into `master`.
- Before calling it done: `pnpm exec tsc --noEmit`, `pnpm check`, `pnpm check-messages`, `pnpm test`, the UI exercised in the browser at 390px and desktop, then `/simplify` on the branch diff.
- Pure helpers get `node:test` tests beside the code, red before green.
- Copy lives in `messages/it.json` + `messages/en.json`; no inline strings.
- No wire-shape change to `programme.model.ts` in any release.
- The PR description opens with the release note (Italian, as visitors read it) and keeps it true if scope moves.

---

## 0 · Docs: record the decisions

Not a release. Its own docs PR, first, so the rules are in place before code follows them.

- `PRODUCT.md`: personas (today decider, week planner; "open evening" via Esplora cinema), Information Architecture (`Oggi · Settimana`, Esplora cinema), principle 2 rewritten, "Navigation to other days" moved to decided, the planning-first bet, whether the name still fits under Undecided.
- `DESIGN.md`: right-hand button bias; orange = selection plus the one primary action; navigation goes under drawers; the empty-state pattern; Oggi's compact display (200px + time); flat time pills. Then refresh `.impeccable/design.json` (`/impeccable document`).

## 1 · Oggi, più chiaro

> **Oggi, più chiaro.** Ogni film ora dice subito dove lo danno: "19:25 · Eliseo +3". E se un cinema non risponde, il resto della pagina c'è lo stesso.

Oggi gets the new layout and copy. No new data.

- Compact display (200px on 844px, Settimana uses it too in release 5): large title + "Domenica 25 ottobre · 18:48"; the list collapses under a compact title bar past half the display (sticky header, instant under reduced motion).
- Poster meta "HH:MM · <first cinema> +N" (single cinema: just its name), muted, never a started time; titles clamp at two lines; V.O. tag after the title.
- Cards: "Aggiungi alla Home" full width after the first poster row; the feature-idea card before the last row; "Manca qualcosa?" then the source note last. Right-hand bias on card buttons.
- Empty states use the one pattern: load error + "Riprova"; "Gli spettacoli di oggi sono finiti." (no link yet; "Apri Settimana" arrives in release 5); "Nessun film trovato".
- Copy: "programma", not "programmazione" (`page_load_error`, Orfeo's `SourceLimit`); the "orari barrati" legend leaves the film view.
- **Code:** `src/routes/index.tsx`, `film-gallery.tsx`, `poster.tsx`, `install-prompt.tsx`, `newsletter-interest.tsx`, `orfeo.source.ts`, a pure `posterPlace(film)` helper beside `film-group.ts` (+ test), `messages/*.json`.
- **Done when:** at 390px the first poster row and the install card are above the fold; a film at four cinemas reads "19:25 · Eliseo +3"; the per-cinema view still works unchanged.

## 2 · I prossimi giorni di ogni film

> **Tutta la settimana di un film.** Apri un film: sotto gli orari di oggi trovi i prossimi giorni, cinema per cinema, fin dove i cinema hanno pubblicato.

The week's data arrives, first inside the film drawer.

- Data: `REFRESH_DAYS_AHEAD` 2 → 6 (`PROGRAMME_KEEP_MS` follows it); a week read that returns up to 7 existing `ProgrammeSnapshot`s through `getProgramme` (stale-while-revalidate included), loaded after hydration so today never waits. Check the refresh run time after deploy (last runs 17–27 s; limit 300 s).
- Pure helpers + tests: a film's coming days across the week, the last published day ("Pubblicato fino a mercoledì 28"), future-day times never "started".
- Film drawer: header in the display zone (cover, title, state line "Pubblicato fino a …", close top right); list starts at the 38% line; coming days as grouped sections ("Lunedì 26"), cinema rows with 32px avatars, neighbourhood and time pills; "Nessuna prenotazione online" on a cinema's first row only; skeleton rows with fixed height until the week arrives.
- Drawer behaviour: opens over the bottom bar (navigation under the dim), `role="dialog"` + `aria-modal`, focus trap and restore, closes on drag-down, Escape and X. Desktop keeps the side panel.
- `?film=<key>` also opens films that are in the week but not today.
- **Code:** `programme.constants.ts`, `src/server/` (week server fn), `src/lib/showtimes-query.ts` (week query), domain helper beside `film-group.ts` (+ tests), `film-detail.tsx`, `show-time.tsx`, `src/routes/index.tsx`, `messages/*.json`.
- **Done when:** a film playing Monday shows a "Lunedì 26" section; today renders before the week loads, with no jump when it lands; Orfeo is absent from later days.

## 3 · Aggiungi al calendario

> **Aggiungi al calendario.** Tocca un orario e poi "Aggiungi al calendario": su iPhone e Mac si apre Calendario, altrove Google Calendar. Se il cinema vende online, accanto c'è "Biglietti".

The bet: planning first, buying second.

- Time pills select (orange fill, `aria-pressed`, accessible name "HH:MM, <cinema>, <film>, <day>"); same pill again clears, another moves it; started times not tappable, with a hidden "(già iniziato)"; 44px hit area on a 32px pill.
- Hint "Tocca un orario per aggiungerlo al calendario" below the first card, 24px blocks.
- Bottom bar: orange "Aggiungi al calendario" over "<film> · <day>, HH:MM"; when the cinema books online, a white secondary "Biglietti ›" to its left (calendar button then without icon). Pinned to the drawer's bottom. The second line truncates only the film title, never day and time. After adding: "Aperto nel calendario" with a check, still tappable to reopen, a check on the pill; announced via an always-present hidden `role="status"` line.
- Pure helpers + tests: `.ics` file and Google Calendar link (title, start, end = +2 h, `ctz=Europe/Rome`, location "<cinema>, <neighbourhood>, Milano", booking link in the description); a time before 05:00 starts on the next calendar date; platform pick (Apple devices → `.ics`, else Google).
- Analytics: `calendar_added` (new), `ticket_link_opened` kept, so the bet can be checked.
- **Code:** new `src/lib/calendar.ts` (+ `src/lib/__tests__/calendar.test.ts`), `show-time.tsx`, `film-detail.tsx`, `src/lib/analytics.ts`, `messages/*.json`.
- **Done when:** on iPhone Safari the button downloads an `.ics` that opens Calendar with the right local time; on Android Chrome it opens Google with the same event; a 00:30 show lands on the next date.

## 4 · Esplora cinema

> **Esplora cinema.** Dal menu, tutti i cinema con il programma di oggi. Tocca un cinema per vedere la sua settimana e aggiungere un orario al calendario.

The cinema page moves out of the main switch, before the switch changes.

- "Cinema" text button (left of the switch, direct link, `aria-label="Esplora cinema"`); no menu. "Scrivici" stays in the "Manca qualcosa?" card.
- New route (e.g. `/cinema`): display "Esplora cinema" + "9 cinema, programma di oggi", back chevron top left; one card per cinema (40px avatar, neighbourhood, today's films with poster avatars and pills, error cards and `SourceLimit` notices as today), each card one link.
- Cinema drawer (same drawer as release 2): 64px avatar header, the cinema's week per day, pills that select with the release 3 bottom bar; a today-only cinema shows its notice in place of later days.
- Oggi: an "Esplora cinema" row ("9 cinema, programma di oggi", chevron) before "Manca qualcosa?". One name everywhere (row, button label, title).
- The main page's "Per cinema" switch stays for now; release 5 removes it.
- **Code:** new `src/routes/cinema.tsx`, `view-bar.tsx` ("Cinema" button), a cinema drawer built from `film-detail.tsx`'s drawer shell, `cinema-section.tsx` reused for cards, `messages/*.json`.
- **Done when:** menu → Esplora cinema → a cinema → Monday 21:15 → calendar works end to end; back returns to Oggi.

## 5 · Settimana

> **Settimana.** Accanto a Oggi c'è Settimana: tutti i film dei prossimi giorni, giorno per giorno. Cerca un titolo, scegli un orario, mettilo in calendario. L'app si riapre dove l'hai lasciata.

The new switch and the week view.

- Switch `Settimana · Oggi` (Oggi on the right, active segment orange, `nav` with `aria-current`), replacing `Per film · Per cinema`; the per-cinema view leaves the main page (Esplora covers it).
- Settimana: display "Settimana" + "Pubblicato fino a <last non-partial day>" with the (i) popover (opens by itself on the first visit); a section per day with the `LUN / 26` label; films by most cinemas with 32×48 poster avatars and V.O.; per cinema a fit-content row (20px avatar + short name, ellipsis at 120px) with wrapping pills; partial-day line; empty in-between day "Nessun film pubblicato"; trailing empty days hidden. Title opens the film drawer, pills select.
- Search becomes a round button right of the switch; the bar turns into "Cerca un film" + X, filtering Oggi and Settimana, dropping empty days. Searching collapses the display to the compact title bar so results fit above the keyboard.
- Opens on the last-used view (`view` key now `"oggi" | "settimana"`, stale values → Oggi, applied before first paint).
- End of evening: "Apri Settimana" link under "Gli spettacoli di oggi sono finiti.", then tomorrow's posters under "Domani, <day>". Settimana list ends with the "Manca qualcosa?" card.
- `?date=` lands on the film gallery for that date.
- Cinema short names: a client-side lookup keyed by cinema id (`satisfies Record<…>`), so the snapshot shape does not change.
- Pure helpers + tests: week grouping by day then film, the partial-day rule (films × 2 < cinemas with films or empty; errors and `SourceLimit` excluded), which days show.
- **Code:** `view-bar.tsx`, `use-view-preference.ts`, `src/routes/index.tsx`, new Settimana view component, domain helpers beside `film-group.ts` (+ tests), `messages/*.json`.
- **Done when:** Settimana shows today to the last published day with the partial line from Thursday; reopening the site after using Settimana opens Settimana with no flash of Oggi; search "fath" leaves only Fatherland's days.

---

## Open before release 1 starts

- The critique running now may add fixes; each slots into the release that owns the screen it touches.
- The spec is approved (Leo, 2026-10-25).
