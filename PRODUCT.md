# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A public audience in Milan, mostly on a phone, deciding what to see at a curated set of independent and arthouse cinemas. One job: get from "I want to go" to a seat without opening nine websites.

1. **The today decider ("what do I see today?").** The default. Has the evening free or a film in mind and wants where and when, today. Chooses the film first and the room second. Needs: posters, where each film plays, the earliest time, one tap to the full list.
2. **The week planner ("when can I see X this week?").** Plans the next few evenings and puts a screening in a calendar. Needs: every day to the end of what the cinemas have published, grouped by day then film, and a one-tap calendar event.
3. **The open evening ("what's on at this cinema?").** A minor job since 2026-10-25 (owner decision; there is no usage data either way, 1–2 visitors a day). Served by Esplora cinema: each cinema, its neighbourhood and its week.

All end with a showtime and, where the cinema sells online, a booking link.

## Product Purpose

"Cinema Milano oggi" gathers the programme of a hand-picked list of Milan cinemas onto one page. Oggi shows today's films as a poster gallery; Settimana shows the coming days, day by day. Each film shows only its title, poster and showtimes. Success means a visitor can answer "where and when do I go?" in under a minute, and can put a showtime in their calendar in two taps.

**Bet: planning first, buying second** (owner, 2026-10-25). People mostly use the app to plan: adding a show to the calendar is the first action, buying a ticket on the cinema's site comes after it. We are wrong if `booking_link_opened` clearly outnumbers `calendar_added`.

## Positioning

One glance, all these cinemas. The value is the curated selection of mostly independent rooms on a single, noise-free page. A big aggregator lists every multiplex, and each cinema's own site shows only itself. This page shows exactly this set, today, side by side, and answers both "what's near me" and "where is this film".

## Information Architecture

One snapshot per date, three ways in. They stay views of the same data, not separate products.

- **Oggi (default).** A poster gallery of today's films, most cinemas first. Each poster says where it plays and from when ("19:25 · Eliseo +3"). Tapping a film opens its drawer (a side panel on desktop). Films are grouped by a matching key that ignores case, accents, apostrophes and spacing, never by fuzzy distance.
- **Settimana.** One scroll from today to the last published day (at most today + 6), a section per day, films by most cinemas, each with its cinemas and time pills. The state line says where the sources stop ("Pubblicato fino a mercoledì 28"); a day on which fewer than half the cinemas that publish ahead have films is marked "Parziale".
- **Film drawer.** Today's cinemas and times, then the coming days.
- **Esplora cinema.** A secondary page, reached from the "Cinema" button in the bottom bar and a row at the end of Oggi: each cinema with its neighbourhood and today's films, and a cinema drawer with its week.
- **Switch and bar.** A bottom bar holds the `Settimana · Oggi` switch (Oggi on the right), the "Cinema" button and a round search button (title search over Oggi and Settimana). The page opens on the view used last, Oggi on a first visit.
- **Add to calendar.** Tap a time, then the orange "Aggiungi al calendario" button: an `.ics` file on Apple devices, Google Calendar elsewhere, a two-hour event. Started times are not tappable.
- **Booking** (labelled "Biglietti") is the secondary button beside the calendar button, shown only after a time is picked at a cinema that sells online: a link to the cinema's booking page, or to the film's page where the cinema has one per film (Arlecchino). A cinema without booking shows "Nessuna prenotazione online".
- **Search by title** does not search directors or actors (see Capabilities).

## Operating Context

- Visitors usually check on the day itself, mostly on a phone while on the move (street, tram), often in daylight or under streetlights, deciding quickly.
- The data is scraped server-side from each cinema's public website and kept in Redis per date for 7 days. A stored programme is shown at once; if it is over 45 minutes old it is re-scraped in the background for the next visitor, and the footer says when it was updated ("ieri alle …" for an earlier day). A scheduled job refreshes today and the next six days (nominally every 30 minutes between 07:00 and 22:00 UTC; GitHub runs it 2–6 times a day). Only a date with nothing stored waits for a scrape. Today's first visitor may see the previous evening's days-ahead scrape, thinner for cinemas that publish only today, such as Orfeo, until the background refresh lands (owner decision, 2026-10-25). Nothing is entered by hand.
- Cinemas currently covered: Cineteatro Stella, Centro Asteria, Noise Cinemino, Orfeo Multisala, Cinema Mexico, Cinema Ducale, Cinema Eliseo, Cineteca Milano Arlecchino, Multisala Centrale. Fondazione Prada was dropped because its site blocks automated access.
- Booking pages exist for seven of the nine. Cinema Mexico and Cinema Eliseo publish no online booking page. The booking systems in use are Webtic, 18tickets, Cinebot and cinemas' own pages.
- An optional `?date=YYYY-MM-DD` parameter shows the film gallery for another day. Many sources publish only today or a short window, so other days are often thin or empty (Orfeo publishes only today; most others publish a Thursday-to-Wednesday week, so coverage drops on Thursday until the next week is published; see Evidence on Hand). Cinema Ducale and Cinema Eliseo are slow and sometimes time out.
- Analytics: PostHog (pageviews, feedback, booking-link clicks) and Vercel Web Analytics. Under EU rules, avoid persistent identifiers or add consent.

## Capabilities and Constraints

- Per film, the data is deliberately minimal: title, cover image, times. No synopsis, ratings, trailers, prices, director or cast. No source publishes director or cast, so searching by them means a new metadata source and fuzzy title matching against Italian titles. Not worth it until users ask.
- One adapter per cinema (`src/lib/cinemas/`). If one cinema fails, that cinema shows an error card and the rest of the page still loads.
- Data quality follows each source. Titles come in mixed case (some sites are ALL CAPS) and the same film is spelled differently across sites (for example `L'estranea` / `L’Estranea`, `Primetime` / `Prime Time`). Some sources hide screenings that have already started (Arlecchino). Some publish free-text schedules (Centrale). Some serve slow posters (Eliseo, about 10s).
- No location data is scraped. Neighbourhood labels are written by hand, one per cinema.
- Stack: TanStack Start + TanStack Router, shadcn/ui, Tailwind v4, Paraglide (Italian base), Upstash Redis, deployed on Vercel.
- **Undecided:**
  - Neighbourhood labels, and whether distance or a map is ever worth it.
  - Whether the name "Cinema Milano oggi" still fits a product that also plans the week.
  - Earlier days of the cinema week (owner idea, 2026-10-25): show Thursday to yesterday, dimmed like screenings that have started. Needs a stored archive of past programmes first, and nothing shown can be booked, which works against "Today first". Revisit once an archive holds a full week.
  - A "most films in a week" challenge (owner idea, 2026-10-25): visitors mark films as watched. Needs per-visitor state (browser storage only, to avoid EU consent) and moves the product toward a film diary. Parked until traffic is real.
  - The criteria for adding cinemas.
  - Any permission or attribution arrangement with the cinemas for public use of their programme data.
  - A custom domain.
  - Monetization. Parked until traffic is real; the most plausible shape is a flat sponsor slot or a paid booking link, never a change to film order.
- **Decided against:** a checkout where this site buys tickets for visitors. No booking system offers a public reseller API, and it would put payment, refund and legal risk on the site for a few cents of margin. Link out to the cinema instead.

## Brand Commitments

- Name: "Cinema Milano oggi". The interface language is Italian.
- Typeface: open. Inter was confirmed earlier; the user reopened it for the redesign (2026-10-03).
- Visual direction (chosen 2026-10-03): the category-standard listing app, executed at full craft. Craft bar: Apple (TV / Weather), Citymapper, MUBI. No ironic or themed treatment.
- Accent: "Arancio tram", the orange of Milan's historic trams.
- Minimal, in both interface and scope (owner preference, 2026-10-18): the fewest elements and words that do the job. No explanatory notes, badges or extra controls unless a visitor needs them to decide today. Example: a booking link reads just "Biglietti".

## Evidence on Hand

- Real, live programme data from the cinemas' own sites, including their poster images.
- On 2026-10-18, PostHog showed one or two visitors a day over the previous 14 days, almost all on mobile and probably including the author. There are no testimonials, user numbers, press or partnerships. Do not fabricate them.
- On the same day, 24 distinct films ran across 35 listings. Six films screened at more than one cinema (Naza at four) and covered 17 of the 35 listings, so a film view is shorter than the cinema view. Matching missed three real duplicates, which the grouping key above fixes.
- On Sunday 2026-10-25, scraping all nine cinemas for seven days gave: today 8 of 9 cinemas (32 listings), Monday 6 (30), Tuesday 7 (29), Wednesday 7 (22), Thursday to Saturday 3–4 (3–5). Mexico, Eliseo and Centrale stopped exactly at Wednesday. One sample only; when the next week appears (Tuesday or Wednesday?) is unchecked.

## Product Principles

1. **Today first.** Every default serves "what can I see today, and when?"
2. **Today first, the week one tap away.** Oggi is the default. Settimana and Esplora cinema never hide today's answer and never pretend the sources publish more than they do.
3. **Minimal by design.** Title, poster, times, booking link. Add information only when it helps someone decide today.
4. **Curated, not exhaustive.** The selection of cinemas is the product. Adding more is a deliberate choice.
5. **Honest about sources.** When a cinema's data is missing or broken, say so plainly. Never hide it or guess, and never imply a booking link where a cinema has none.
