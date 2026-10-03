# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A public audience in Milan looking for what is showing **today** at a curated set of cinemas, mostly independent and arthouse rooms. They arrive with one job: pick a film and a time for today, quickly, without opening nine different websites.

## Product Purpose

"Cinema Milano oggi" gathers today's programme from a hand-picked list of Milan cinemas onto one page. Each cinema lists its films, and each film shows only its title, poster, and showtimes. Success means a visitor can scan every room's programme at a glance and decide in under a minute.

## Positioning

One glance, all these cinemas. The value is the curated selection of mostly independent rooms on a single, noise-free page. A big aggregator lists every multiplex, and each cinema's own site shows only itself. This page shows exactly this set, today, side by side.

## Operating Context

- Visitors usually check on the day itself, mostly on a phone while on the move (street, tram), often in daylight or under streetlights, deciding quickly.
- The data is scraped server-side from each cinema's public website at request time and cached for 10 minutes per date. Nothing is entered by hand.
- Cinemas currently covered: Cineteatro Stella, Centro Asteria, Noise Cinemino, Orfeo Multisala, Cinema Mexico, Cinema Ducale, Cinema Eliseo, Cineteca Milano Arlecchino, Multisala Centrale. Fondazione Prada was dropped because its site blocks automated access.
- An optional `?date=YYYY-MM-DD` parameter shows another day. Some sources only publish today (Orfeo) or the current week or month.

## Capabilities and Constraints

- Per film, the data is deliberately minimal: title, cover image, times. No synopsis, ratings, trailers, or prices.
- One adapter per cinema (`src/lib/cinemas/`). If one cinema fails, that cinema shows an error card and the rest of the page still loads.
- Data quality follows each source. Titles come in mixed case (some sites are ALL CAPS). Some sources hide screenings that have already started (Arlecchino). Some publish free-text schedules (Centrale). Some serve slow posters (Eliseo, about 10s).
- Stack: TanStack Start + TanStack Router, shadcn/ui, Tailwind v4, deployed on Vercel.
- **Undecided:**
  - Linking to each cinema's ticketing.
  - Navigation to other days.
  - Grouping or comparing the same film across cinemas.
  - The criteria for adding cinemas.
  - Any permission or attribution arrangement with the cinemas for public use of their programme data.

## Brand Commitments

- Name: "Cinema Milano oggi". The interface language is Italian.
- Typeface: open. Inter was confirmed earlier; the user reopened it for the redesign (2026-10-03).
- Visual direction (chosen 2026-10-03): the category-standard listing app, executed at full craft. Craft bar: Apple (TV / Weather), Citymapper, MUBI. No ironic or themed treatment.
- Accent: "Arancio tram", the orange of Milan's historic trams.

## Evidence on Hand

- Real, live programme data from the cinemas' own sites, including their poster images.
- No testimonials, user numbers, press, or partnerships exist. Do not fabricate them.

## Product Principles

1. **Today first.** Every decision serves "what can I see today, and when?"
2. **Minimal by design.** Title, poster, times. Add information only when it helps someone decide today.
3. **Curated, not exhaustive.** The selection of cinemas is the product. Adding more is a deliberate choice.
4. **Honest about sources.** When a cinema's data is missing or broken, say so plainly. Never hide it or guess.
