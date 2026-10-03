---
target: src/routes/index.tsx
total_score: 18
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
timestamp: 2026-10-03T16-35-47Z
slug: src-routes-index-tsx
---
Method: dual-agent (A: design review · B: detector + browser evidence)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Past showtimes look identical to upcoming ones; no "aggiornato alle"; slow Eliseo posters render as blank boxes |
| 2 | Match System / Real World | 2 | Organised by scrape source, not by "what can I see tonight"; "oggi" hard-coded on non-today dates; raw ALL CAPS / bracketed titles |
| 3 | User Control and Freedom | 1 | No day switch, filter, or jump-to-cinema; `?date=` is a hidden URL hack |
| 4 | Consistency and Standards | 2 | Same film spelled 3–4 ways (NAZA/Naza, DIGGER [2026] / DIGGER (ov. sott. ita)); mixed casing |
| 5 | Error Prevention | 1 | Nothing stops planning around a screening that already started |
| 6 | Recognition Rather Than Recall | 2 | Comparing NAZA across 5 rooms means remembering times across ~4,800px of scroll |
| 7 | Flexibility and Efficiency | 1 | One linear scroll, no accelerators (jump nav, "da adesso", by-film view) |
| 8 | Aesthetic and Minimalist Design | 3 | Content minimal as briefed; repeated FILM/ORARI header bars and 90px posters add height without decision value |
| 9 | Error Recovery | 2 | Per-cinema failure isolation is good, but Orfeo's known limitation shows as red English technical text |
| 10 | Help and Documentation | 2 | No source attribution, freshness, or "why these cinemas" |
| **Total** | | **18/40** | **Poor (12–19)**: solid foundation, but the core "pick a time today" task is unsupported |

## Design Specificity Verdict

**LLM assessment:** Mostly category-interchangeable. A shadcn Card, then a Table with FILM/ORARI headers, then gold Badge pills. With the copy swapped it could list gyms or webinars. The product's promise ("one glance, all these cinemas, today, side by side") isn't expressed structurally. The page is a 4,800px stack read one cinema at a time. What is genuinely specific: the honest per-cinema error and empty cards, and the gold "oggi".

**Deterministic scan:**
- CLI `detect.mjs`: 0 findings across `src/routes/index.tsx`, `__root.tsx`, `src/components/ui`.
- Browser overlay: 6 hits. 4 are **false positives** from the dev-only TanStack devtools widget. They sit on goober `go…` classes, and goober is used only by `@tanstack/devtools`: `cramped-padding`, `gradient-text` (×2), `ai-color-palette`, and `layout-transition`.
- `overused-font` (Inter) is a confirmed brand commitment; the browser detector doesn't read `.impeccable/config.json`.
- **One real hit:** `nested-cards` on `?date=2026-10-07`. The destructive `Alert` sits inside the cinema `Card` (Orfeo's error state).

**Visual overlays:** injected successfully into the `[Human]` tab, but that tab has since moved to `?date=2026-10-07` and the live server is stopped. Treat the overlay as stale.

**Measured a11y facts (B):**
- `lang="it"` is set.
- There is 1 `h1` and 0 `h2`. Cinemas have no heading semantics because CardTitle renders a `div`.
- All 33 posters have `alt=""`, which is correct because the title is the adjacent text.
- The focus ring is visible: 2px, `#f8fafc`.

| Text | Background | Ratio |
|---|---|---|
| Muted text | Card | 6.57:1 |
| Muted text | Page | 7.36:1 |
| Badge text | Gold badge | 9.31:1 |

All pass AA.

**Cross-check:** A suspected the Eliseo and Centrale adapters ignore `date`. That is false. Both cinemas publish an identical weekly schedule (1–7 Oct), verified against the source pages during adapter work.

## Overall Impression

Technically honest and clean: good contrast, per-source failure isolation, and a calm dark tone. But it answers "what does each cinema list?" instead of the visitor's actual question, "what can I still catch tonight, and where?". The single biggest opportunity is **time-awareness**: knowing it's 18:33 and acting on it.

## What's Working

- **Honest per-source failure.** A broken cinema becomes a labelled card, never a broken page, and failures and empties sort last. This directly embodies the "Honest about sources" principle.
- **Contrast and token discipline.** Every text/background pair passes AA comfortably (6.6–9.3:1), `tabular-nums` keeps the times aligned, and gold is reserved for times.
- **Mobile reflow.** No horizontal scroll at 375px, and pills and long titles wrap cleanly.

## Priority Issues

**[P1] Past showtimes look bookable; the page doesn't know what time it is.**
- *Why:* At 18:33, half the gold pills are already dead, and the core task is "pick a time today". Arlecchino already hides started shows while others don't, so behaviour is inconsistent across cinemas.
- *Fix:* Compute "now" in Europe/Rome. Mute past pills (outline style, `aria-label` "già iniziato") and keep upcoming ones gold. Optionally highlight the next screening, and add "Aggiornato alle HH:MM" from the cache timestamp.
- *Command:* `/impeccable clarify`

**[P1] Non-today dates are mislabelled.**
- *Why:* `?date=2026-10-07` still says "Cinema Milano **oggi**". Asteria says "Nessuna proiezione **oggi**" on any date. Orfeo's known limitation shows as a red destructive Alert with English technical text ("Orfeo publishes only today's programme…"), and that Alert is also the one real `nested-cards` hit.
- *Fix:* Show "oggi" only when date === today. Change the empty copy to "Nessuna proiezione in questa data". Turn known source limits into a neutral inline Italian note, not a destructive Alert inside a Card.
- *Command:* `/impeccable clarify`, then `/impeccable harden`

**[P1] Table-first structure fights "one glance".**
- *Why:* About 4,800px of scroll across 9 cards and 33 rows. FILM/ORARI headers repeat 9 times with no information. 90px posters dominate yet carry the least decision value, and Eliseo's slow ones show as blank boxes that look broken.
- *Fix:* Drop the visible table headers (sr-only or list semantics). Use denser rows with a smaller poster (about 40×60) and a skeleton or shimmer placeholder. Add a compact jump-to-cinema nav or sticky cinema label.
- *Command:* `/impeccable layout`, then `/impeccable distill`

**[P2] Flat hierarchy and un-normalised titles.**
- *Why:* The cinema name and the film title are both 16px/600, so the nesting doesn't read. "NAZA" / "Naza" / "NAZA", and "DIGGER [2026] | ORIGINAL VERSION" vs "DIGGER (ov. sott. ita)", look like different films, and the ALL CAPS rows shout.
- *Fix:* Add a display helper that sentence-cases ALL CAPS titles and pulls version tags (V.O., sott. ita, [2026]) into a muted chip. Promote cinema names to `h2` with a clear size step. Fix Italian date casing ("sabato 3 ottobre", not Title Case).
- *Command:* `/impeccable typeset`

**[P3] Screen-reader and touch gaps.**
- *Why:* 0 `h2`s, so heading navigation can't jump between cinemas. "Film, Orari" is announced 9×. Cinema links are 128×19.5px, under the 44px touch target, and open new tabs unannounced.
- *Fix:* Cinema names as `h2`, a larger header tap area, sr-only "(si apre in una nuova scheda)", and a row `aria-label` ("Digger: 14:50, 17:10, 19:00").
- *Command:* `/impeccable harden`

## Persona Red Flags

**Casey (distracted mobile):**
- The first viewport shows only 2 cinemas (4 films).
- Cinema links are 19.5px tall.
- Past pills look bookable.
- About 8 screens of scroll, with no jump nav.

**Sam (screen reader / keyboard):**
- No `h2`s, so heading navigation skips every cinema.
- "Film, Orari" is announced 9×.
- Time pills have no row context.
- New-tab links are unannounced.

**Jordan (first-timer):**
- Red "Dati non disponibili" with English text on Orfeo for non-today dates.
- A dead-end "Nessuna proiezione oggi".
- No explanation of where the data comes from.
- Time pills look clickable but do nothing.

**Milan cinephile (project persona):**
- NAZA is on in 5 rooms and DIGGER in 3, under 4 spellings, with no cross-reference.
- The original-language (V.O.) screenings are only discoverable from raw title suffixes.

## Minor Observations

- Gold marks both "oggi" and every pill, so the accent carries no unique meaning.
- Card order follows result rank, not anything the user cares about.
- There's no footer, attribution or freshness line (the earlier Python version had "Aggiornato HH:MM").
- The dark-only theme is a legitimate cinema choice, but it is weaker for outdoor daylight phone use.
- The devtools palm-tree badge is dev-only, not app UI.

## Questions to Consider

- If the promise is "one glance", why is the unit the cinema and not the film? What would a film-first view look like, with rooms and times in one row?
- Should the page look the same at 11:00 and at 22:00?
- Do 90px posters earn their space on a decision page?
- Is this a today-page, or a day-page whose default is today? That decides whether day navigation is a feature or a hack.
