---
name: Cinema Milano oggi
description: A poster-and-grouped-list cinema listing in the iOS register, system type, tram orange only for selection and the one primary action.
colors:
  primary: "#f28b00"
  primary-foreground: "#1f1300"
  primary-ink: "#a65300"
  primary-display: "#cc6d00"
  background: "#f2f2f7"
  card: "#ffffff"
  foreground: "#111114"
  muted-foreground: "#6e6e73"
  secondary: "#ececf1"
  border: "#e3e3e8"
  destructive: "#c4251c"
  primary-dark: "#ff9f1a"
  primary-ink-dark: "#ffad42"
  primary-display-dark: "#ff9f1a"
  background-dark: "#000000"
  card-dark: "#1c1c1e"
  foreground-dark: "#f5f5f7"
  muted-foreground-dark: "#98989f"
  secondary-dark: "#2c2c2e"
  border-dark: "#2c2c2e"
  destructive-dark: "#ff6b5e"
typography:
  large-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: "41px"
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
    letterSpacing: "-0.025em"
  row-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "22px"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: "1.5"
  time:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    fontFeature: "tabular-nums"
  footnote:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  tag:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
rounded:
  tag: "5px"
  poster: "10px"
  group: "16px"
  pill: "9999px"
spacing:
  row-inset: "16px"
  row-gap: "14px"
  poster-margin: "12px"
  page-gutter: "20px"
  section-gap: "28px"
  column: "672px"
components:
  bar-button:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    height: "48px"
    padding: "0 16px"
  primary-action:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.row-title}"
    rounded: "{rounded.pill}"
    height: "56px"
  time-pill:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    typography: "{typography.time}"
    rounded: "{rounded.pill}"
    height: "32px"
    padding: "6px 11px"
  time-pill-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
  started-time:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.time}"
    height: "32px"
  tag-vo:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    typography: "{typography.tag}"
    rounded: "{rounded.tag}"
    padding: "0 6px"
  grouped-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.group}"
  poster:
    backgroundColor: "{colors.secondary}"
    rounded: "{rounded.poster}"
    width: "64px"
    height: "96px"
  section-header:
    textColor: "{colors.foreground}"
    typography: "{typography.section-title}"
    height: "44px"
---

# Design System: Cinema Milano oggi

## Overview

**Creative North Star: "The Departure Board in Your Pocket"**

The build is a native-feeling poster gallery and grouped list: a pale grouped background, a grid of posters on Oggi, one white inset card per day on Settimana, rows of small rounded posters with film titles and showtimes. It reads like Apple's Weather or TV app with Citymapper's sense of "what leaves when". Times are departures, cinemas are platforms, and tram orange marks only what you have picked and the one thing to do next. Everything else stays quiet.

The system is deliberately category-standard. Type is the platform's own UI font, geometry is rounded and soft, depth is tonal, and the page follows the phone's light or dark setting rather than choosing a mood. Craft shows in measured contrast, 44px tap targets, tabular numerals, and the discipline of a single accent.

**Key Characteristics:**
- A poster gallery (Oggi) and inset grouped lists on a grouped background (Settimana, drawers, Esplora cinema).
- System UI font stack only; hierarchy by size and weight, never by a second family.
- One accent (Arancio tram orange), restricted to a selection and the one primary action.
- Flat: tonal layering, no shadows, no card borders. The glass bottom bar and drawers are the only floating surfaces.
- Light by default, dark when the device is (`prefers-color-scheme`), with `theme-color` matched to the background.

## Colors

A cool-neutral grouped palette (iOS system grays) with a single warm orange; the accent appears in three roles whose values differ so each passes contrast for its size. Dark mode lifts and brightens the orange and swaps surfaces to true black and #1c1c1e.

### Primary
- **Arancio Tram** (`primary`; dark `primary-dark`): the fill of a selected time pill, the active segment of the `Settimana · Oggi` switch and the one primary action of a screen (the calendar button). Nothing else. Always paired with `primary-foreground` (Burnt Ink, #1f1300) text, 7.35:1 on the fill.
- **Tram Ink** (`primary-ink`; dark `primary-ink-dark`): small orange text and interactive accent: "Riprova", "Apri Settimana" and "Controlla sul sito" links, dismissals such as "Non ora", and the focus ring colour. 5.44:1 on white.
- **Tram Display** (`primary-display`; dark `primary-display-dark`): large accent text only, reserved for the page title accent. About 3.27:1 on the grouped background, which is legal for large text and nowhere else.

### Neutral
- **Grouped Ground** (`background`; dark `background-dark`): page background and the solid backing of sticky headers.
- **Inset Card** (`card`; dark `card-dark`): the grouped list surface and bar buttons.
- **Ink** (`foreground`; dark `foreground-dark`): titles and primary text.
- **Quiet Gray** (`muted-foreground`; dark `muted-foreground-dark`): state line, counts, footnote, notices, started times. 5.07:1 on white; at least 5.9:1 in dark.
- **Wash** (`secondary`, also muted/accent/input in the theme; dark `secondary-dark`): time pills, avatar placeholders, poster placeholder, V.O. tag fill.
- **Hairline** (`border`; dark `border-dark`): row dividers only.
- **Signal Red** (`destructive`; dark `destructive-dark`): the error icon in a failed cinema's row, nothing more.

### Named Rules
**Orange Means Selection.** Orange fills three things: a selected time pill, the active segment of the `Settimana · Oggi` switch, and the one primary action of a screen, the bottom-bar "Aggiungi al calendario" button. No time is highlighted as "next" and there is no countdown. Today's day label is Ink. A second primary action on a screen is a bug; "Biglietti" is white and secondary.

**The Ink-Not-Fill Rule.** Orange text uses `primary-ink` (small) or `primary-display` (large only). The fill `primary` is never used as text colour, and ink is never used as a background.

## Typography

**Display, Body and Label Font:** the system UI stack (`-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`), a single family.

**Character:** native and unbranded; it renders as SF on iOS and the platform UI face elsewhere, so the page feels installed rather than designed. Weight does the work: bold for titles, semibold for the things you act on (film titles, times), regular for the rest.

### Hierarchy
- **Large title** (700, 34px, 41px line, -0.025em): the screen title in the display zone (Oggi, Settimana, Esplora cinema) and the error-state heading.
- **Section title** (700, 22px, 28px, -0.025em): the day number, drawer titles.
- **Row title** (600, 17px, 22px, pretty wrap): film titles in Settimana; the primary action label; also the 17px muted state line beneath the large title.
- **Body / button** (500, 15px): poster titles, bar buttons, card text; notice and error rows at 15px regular.
- **Time** (600, 15px, tabular-nums): showtimes and the time in a poster's meta line; started times drop to 400 weight.
- **Footnote** (400, 13px, 18px): poster meta, source and update line, the calendar hint.
- **Tag** (600, 12px): V.O. badge.

### Named Rules
**The Tabular Time Rule.** Every clock value (showtimes, the time in the state line, update stamp, poster meta) is `tabular-nums` so columns of times align and the live clock does not jitter.

## Layout

On a phone, Oggi is a two-column poster grid (16px gutters, 12px column gap), Settimana is one column of inset cards, and a floating glass bar sits at the bottom. On desktop the page is a centred column, `max-w-2xl` (672px), and the film drawer becomes a side panel; the split below does not apply from 640px up. Interactive targets are at least 44px tall; time pills are 32px with a 44px hit area.

### Named Rules
**The Display–Interaction Split.** On a phone, every top-level screen has two zones, after One UI. The top is display: the large title and one line of state (the date and time on Oggi, how far the programme reaches on Settimana), centred in the zone. Oggi and Settimana use a compact 200px display on an 844px screen; Esplora cinema and the drawers use ~38% (320px, a drawer's header included). Its only controls are back (top left) and close (top right), after One UI; they never go in the bottom bar. The rest is interaction: the list and the floating bottom bar, within thumb reach. Scrolling the list past half the display's height expands it to full height under a compact title bar; scrolling back to the top restores the split. The move uses the house ease-out curve (`cubic-bezier(0.22, 1, 0.36, 1)`, 350ms) and is instant under reduced motion. The collapsed display fades out but stays in the accessibility tree.

**Right-Hand Bias.** Every button group is aligned right and its primary action is rightmost ("Non ora" · "Installa"); a lone action sits right ("Mi interessa", "Scrivici"). Full-width buttons (calendar, "Invia") are exempt. The `Settimana · Oggi` switch puts Oggi, the default, on the right.

**Drawers Cover the Bar.** A film, cinema or Scrivici drawer opens over the bottom bar: the navigation sits under the drawer and its dim, and returns on close. The drawer's own bottom button takes the bar's place. Never stack a drawer on a drawer; a short choice made inside one is a centred dialog.

**One Empty-State Pattern.** No card and no bold title: one centred 15px `muted-foreground` sentence 40px below the display, then at most one tertiary `primary-ink` link (15px/600, 44px tall). "Riprova", "Apri Settimana" and "Nessun film trovato" all follow it. A notice about one cinema inside a list (not answering, publishes only today) is not an empty state and keeps its own row.

**The Interaction Hint.** When a list hides an interaction a visitor would not guess (tapping a showtime to add it to a calendar), teach it in place, never with a banner or a tooltip. The list reads as three blocks: the first item, then one muted line (13px, `--muted-foreground`, with a 14px icon for the action) that names the interaction, then the rest of the list. The three blocks are separated by 24px, more than the gap between the list's own items, and the line aligns with the section headers. One line per list, no container, no dismiss.

**The Avatar Rule.** Every listed film or cinema leads with its avatar. A film shows its cover as a small poster (32×48px, the `tag` radius, 5px); a cinema shows a circle with its logo, or its initial on `--secondary` until a logo exists: 40px as a list's own item, 32px as a row inside another item's list (cinemas in a film drawer), 20px inline beside showtimes. Drawer headers use the larger form (64px poster or circle). The avatar sits left of the name, vertically centred, 12px apart.

## Elevation & Depth

Flat, with two floating surfaces: the glass bottom bar (`0 8px 24px rgba(0,0,0,0.12)`) and the calendar bar (`0 8px 24px rgba(0,0,0,0.16)`). Everything else is tonal layering only: Grouped Ground behind Inset Card, with a 1px inset outline at 5% black (10% white in dark) on posters to keep pale artwork from bleeding into white. The shadcn Card primitive ships with a border and `shadow-sm`; the page overrides both (`border-0 shadow-none`). The only blur anywhere is `backdrop-blur-xl` with saturation on the glass bottom bar and drawers.

### Named Rules
**The Flat Group Rule.** Grouped cards carry no border and no shadow; separation comes from the background step and from inset hairline dividers between rows.

## Shapes

Soft and nested. Grouped cards are 16px (`rounded-2xl`, from `--radius: 1rem`), posters 10px (a smaller radius nested inside the group), V.O. tags 5px, and anything pressable or status-like is a full pill (time pills, bar buttons, the primary action). The hairline between rows is inset: it starts at the text column, past the poster, and the first row has none. Posters are 2:3 and covered/cropped; a film glyph on a Wash tile stands in when there is no image.

## Components

### Bottom bar
A floating glass bar (`rgba(255,255,255,0.72)`, blur, 24px soft shadow) 28px above the bottom: a "Cinema" pill button (48px, 15px/600) linking to Esplora cinema, the `Settimana · Oggi` switch (a `nav` with `aria-current`, 44px segments, active segment orange), and a round 48px search button. Search turns the bar into a field ("Cerca un film") with an X; results filter Oggi and Settimana, and the display collapses to the compact title bar while searching.

### Calendar bar
After a time is picked, a 56px full-width orange pill "Aggiungi al calendario" over "<film> · <day>, HH:MM" sits above the bar (or at the drawer's bottom). When the cinema sells online, a white secondary "Biglietti ›" pill sits to its left and the calendar button drops its icon to fit. After a tap the label reads "Aperto nel calendario" with a check and stays tappable (the app cannot know whether the event was saved); the pill gets a check after its time. A visually hidden `role="status"` line announces it.

### Info popover
A muted (i) button (44px hit area) ends the state line "Pubblicato fino a …" on Settimana and opens a small white 16px-radius popover below it with an arrow to the icon. It opens by itself on the first visit and closes on a tap anywhere.

### Poster tile, grouped card and film row
Oggi's tile is a 2:3 poster (10px radius) with the title (15px/600, two-line clamp, inline V.O. tag) and a 13px Quiet Gray meta line "19:25 · Eliseo +3". Settimana's card is `overflow-hidden`, 16px radius, Inset Card fill, no border or shadow: per film, a 32×48 poster avatar and title, then one grid line per cinema (20px avatar and short name, then wrapping time pills).

### Showtimes
- **Pill:** 32px high, full radius, Wash fill, Ink 15px/600 tabular-nums text, 44px hit area. Flat: no border, shadow or gradient. Tapping selects it (`aria-pressed`); the same pill again clears it; one selection per screen.
- **Selected:** Arancio Tram fill, Burnt Ink text.
- **Started:** Quiet Gray, normal weight, struck through, visually hidden "(già iniziato)", not tappable. Future days never show started times.

### V.O. tag
Wash fill, Ink 12px semibold text, 5px radius, 6px horizontal padding, with a visually hidden "(versione originale)".

### Notice, error and empty rows
Inside the same grouped card: 15px text, 16px/14px padding. Notice and empty are Quiet Gray (notice with an info icon); error uses the destructive icon, ink-coloured text and an underlined Tram Ink link to the cinema's site. The error route is a bare large title and one 17px line with the same link style.

### Add-to-Home card
A full-width grouped card after the first poster row, shown only on a phone that can add the page and isn't already running it standalone: the 56px app icon (13px radius, poster outline), a 17px semibold "Aggiungi alla Home" title and a 15px Quiet Gray line, with a 44px close button that remembers the dismissal in `localStorage`. Where the browser offers an install prompt (Chrome, Android), an Ink-filled pill "Installa" opens it; it is Ink, not orange, because orange is only for selection and the screen's one primary action. On iOS, which has no prompt, the line spells out Condividi → Aggiungi alla schermata Home with the system's share and add glyphs.

### App icon
A Burnt Ink cinema ticket, tilted, with an orange play mark and stub on an Arancio Tram ground (`public/icon.svg`, rounded, is the favicon; the 180, 192 and 512 PNGs are the same artwork full-bleed). The artwork sits inside the maskable safe zone, so the 512 PNG serves as both `any` and `maskable`.

## Do's and Don'ts

### Do:
- **Do** spend orange only on a selected time, the active switch segment and the screen's one primary action.
- **Do** use `primary-ink` for any orange text under 24px.
- **Do** rely on tokens through the Tailwind theme names (`bg-card`, `text-muted-foreground`, `text-primary-ink`) so dark mode follows automatically.
- **Do** keep controls at least 44px tall and right-align button groups with the primary rightmost.
- **Do** use tabular numerals for every time.
- **Do** keep the page in the system font and let weight carry hierarchy.

### Don't:
- **Don't** put the `primary` fill on text, borders or icons, and don't spend orange on decoration, tags, counts or a "next show" highlight.
- **Don't** add borders or shadows to grouped cards; override the Card primitive's defaults every time it is used.
- **Don't** give time pills depth (shadow, border, gradient); it was tried and rejected.
- **Don't** put an icon in a time pill, or an icon alone on a bar control that names a destination ("Cinema" is a word).
- **Don't** dim anything except posters and titles of fully started films, and don't hide started times (they are struck through, not removed).
- **Don't** introduce a second typeface or a gold-on-black cinema theme; dark mode is the system's, not a mood.
- **Don't** use blur outside the glass bottom bar and drawers.
