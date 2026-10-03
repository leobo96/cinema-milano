---
version: 1
slug: "src-routes-index-tsx"
primary_target: "src/routes/index.tsx"
related_targets: []
---

## Scope and mode
`/` (today's programme, optional `?date=`). Operate: a visitor on a phone, on the move, picks a film and a time for today.

## Direction contract (seed da2f08da, canon chosen by the user)
- THESIS: the category-standard cinema listing, executed at Apple / Citymapper / MUBI craft; it refuses the dark-theme-plus-gold-accent "cinema app" look.
- OWN-WORLD: iOS-style inset grouped lists on a grouped background, system UI type, posters as small rounded thumbnails, Arancio tram orange reserved for each cinema's next show (with "tra N min" when within an hour); light by default, dark when the phone is.
- STORY: see every cinema's remaining shows at a glance, notice which starts next ("tra 25 min"), tap through to the cinema.
- FIRST VIEWPORT: large title "Cinema Milano oggi" with date and live time, a sticky row of cinema chips, then the first cinema group with poster rows and time chips.
- FORM: canon (standing exit), staging: native grouped list, cinema-first.
- FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md.

## Constraints
Italian copy; cinema-first; data is title, poster, times only; past times struck through; honest error and notice states. Project rules in `.claude/rules/` bind the code (no long comments, domain logic outside JSX).

## Open
Ticket links, other-day navigation, cross-cinema film comparison.
