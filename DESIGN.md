---
name: Cinema Milano oggi
description: A grouped-list cinema listing in the iOS register, system type, one tram-orange next show per cinema.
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
  countdown:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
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
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 16px"
  chip-hover:
    backgroundColor: "{colors.secondary}"
  next-time:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.time}"
    rounded: "{rounded.pill}"
    height: "32px"
    padding: "0 12px"
  later-time:
    textColor: "{colors.foreground}"
    typography: "{typography.time}"
    height: "32px"
  started-time:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.time}"
    height: "32px"
  countdown:
    textColor: "{colors.primary-ink}"
    typography: "{typography.countdown}"
  tag-vo:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.muted-foreground}"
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

The build is a native-feeling grouped list: a pale grouped background, one white (or near-black) inset card per cinema, rows of small rounded posters with film titles and showtimes. It reads like Apple's Weather or TV app with Citymapper's sense of "what leaves next". The metaphor is a departure board for films: every cinema is a platform, the times are departures, and exactly one departure per platform is lit in tram orange. Everything else stays quiet so that one lit time is found at a glance.

The system is deliberately category-standard. Type is the platform's own UI font, geometry is rounded and soft, depth is tonal, and the page follows the phone's light or dark setting rather than choosing a mood. Craft shows in measured contrast, 44px tap targets, tabular numerals, and the discipline of a single accent.

**Key Characteristics:**
- Inset grouped lists on a grouped background; cinema-first sections.
- System UI font stack only; hierarchy by size and weight, never by a second family.
- One accent (Arancio tram orange), restricted to the next show per cinema and its countdown.
- Flat: tonal layering, no shadows, no card borders.
- Light by default, dark when the device is (`prefers-color-scheme`), with `theme-color` matched to the background.

## Colors

A cool-neutral grouped palette (iOS system grays) with a single warm orange; the accent appears in three roles whose values differ so each passes contrast for its size. Dark mode lifts and brightens the orange and swaps surfaces to true black and #1c1c1e.

### Primary
- **Arancio Tram** (`primary`; dark `primary-dark`): the fill of the next-show pill and nothing else. Always paired with `primary-foreground` (Burnt Ink, #1f1300) text, 7.35:1 on the fill.
- **Tram Ink** (`primary-ink`; dark `primary-ink-dark`): small orange text and interactive accent: the "tra N min" countdown, "Riprova" and "Controlla sul sito" links, the cinema-name hover, and the focus ring colour. 5.44:1 on white.
- **Tram Display** (`primary-display`; dark `primary-display-dark`): large accent text only, used for "oggi" in the 34px title. About 3.27:1 on the grouped background, which is legal for large text and nowhere else.

### Neutral
- **Grouped Ground** (`background`; dark `background-dark`): page background and the solid backing of sticky headers.
- **Inset Card** (`card`; dark `card-dark`): the grouped list surface and the chips.
- **Ink** (`foreground`; dark `foreground-dark`): titles and primary text.
- **Quiet Gray** (`muted-foreground`; dark `muted-foreground-dark`): date line, counts, footnote, notices, started times, V.O. tag text. 5.07:1 on white; at least 5.9:1 in dark.
- **Wash** (`secondary`, also muted/accent/input in the theme; dark `secondary-dark`): chip hover, poster placeholder, V.O. tag fill.
- **Hairline** (`border`; dark `border-dark`): row dividers only.
- **Signal Red** (`destructive`; dark `destructive-dark`): the error icon in a failed cinema's row, nothing more.

### Named Rules
**The One Lit Departure Rule.** Per cinema, one show is orange: the soonest not-yet-started time (pill), plus its "tra N min" countdown when it is within 60 minutes. Only today's page lights a departure; other dates show no orange pill. A second orange fill in the same cinema group is a bug.

**The Ink-Not-Fill Rule.** Orange text uses `primary-ink` (small) or `primary-display` (large only). The fill `primary` is never used as text colour, and ink is never used as a background.

## Typography

**Display, Body and Label Font:** the system UI stack (`-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`), a single family.

**Character:** native and unbranded; it renders as SF on iOS and the platform UI face elsewhere, so the page feels installed rather than designed. Weight does the work: bold for titles, semibold for the things you act on (film titles, times), regular for the rest.

### Hierarchy
- **Large title** (700, 34px, 41px line, -0.025em): "Cinema Milano" and the error-state heading; "oggi" inside it in Tram Display.
- **Section title** (700, 22px, 28px, -0.025em): cinema name headings.
- **Row title** (600, 17px, 22px, pretty wrap): film titles; also the 17px muted subtitle (date and live clock) beneath the large title.
- **Body / chip** (500, 15px): chip labels; notice and error rows at 15px regular.
- **Time** (600, 15px, tabular-nums): showtimes; started times drop to 400 weight.
- **Countdown** (600, 13px, Tram Ink): "tra N min".
- **Footnote** (400, 13px, 18px): source and update line.
- **Tag** (600, 12px): V.O. badge.

### Named Rules
**The Tabular Time Rule.** Every clock value (showtimes, live clock, update stamp, chip counts) is `tabular-nums` so columns of times align and the live clock does not jitter.

## Layout

The cinema view is a single centred column, `max-w-2xl` (672px). The header (title, search, view switch) and the film gallery share a wider `max-w-5xl` so the switch never moves between views. Gutters: 20px on headings and chip row and 16px around the cards, so card edges sit 4px inside the heading text, as in iOS inset grouping. Vertical rhythm: 28px between cinema sections, header 40px (or safe-area) from the top and 16px below. The film row is a poster (64x96, 12px vertical margin, 16px left inset) beside a content column with a 14px gap; the row's content area carries a 12px vertical padding.

Responsive behaviour is sticky-on-mobile, static from 640px: the chip nav is sticky at the top with 85% background and a blur, and each cinema h2 is sticky at 60px (the chip bar's height: 44px chips plus 8px padding) with a solid background. From `sm` both become static, and the chips wrap instead of scrolling horizontally. Interactive targets are at least 44px tall (chips, cinema-name link). Time items are 32px tall and are not controls.

Cinemas are ordered by soonest show (fixed at load time so sections do not jump while reading); chips follow the same order and show a film count. Films within a cinema list upcoming first.

### Named Rules
**The Display–Interaction Split.** On a phone, every top-level screen has two zones, after One UI. The top ~38% is display (320px on an 844px screen): the large title and one line of state (the date, how far the programme reaches), centred in the zone. Its only controls are back (top left) and close (top right), after One UI; they never go in the bottom bar. The remaining ~62% is interaction: the list and the floating bottom bar, within thumb reach. Scrolling the list past half the display's height expands it to full height and collapses the display into a compact title bar; scrolling back to the top restores the split. The move uses the house ease-out curve (`cubic-bezier(0.22, 1, 0.36, 1)`, 350ms) and is instant under reduced motion. Drawers follow the same rule: their header (poster or avatar, title, state line, close) is display, so a drawer opens with its list starting on the 38% line and grows to full height once its content scrolls, falling back when the content returns to the top. Never stack a drawer on a drawer; a short choice made from inside one is a centred dialog. From 640px up the split does not apply.

**The Interaction Hint.** When a list hides an interaction a visitor would not guess (tapping a showtime to add it to a calendar), teach it in place, never with a banner or a tooltip. The list reads as three blocks: the first item, then one muted line (13px, `--muted-foreground`, with a 14px icon for the action) that names the interaction, then the rest of the list. The three blocks are separated by 24px, more than the gap between the list's own items, and the line aligns with the section headers. One line per list, no container, no dismiss.

**The Avatar Rule.** Every listed film or cinema leads with its avatar. A film shows its cover as a small poster (32×48px, the `tag` radius, 5px); a cinema shows a circle with its logo, or its initial on `--secondary` until a logo exists: 40px as a list's own item, 32px as a row inside another item's list (cinemas in a film drawer), 20px inline beside showtimes. Drawer headers use the larger form (64px poster or circle). The avatar sits left of the name, vertically centred, 12px apart.

## Elevation & Depth

Flat. Depth is tonal layering only: Grouped Ground behind Inset Card, with a 1px inset outline at 5% black (10% white in dark) on posters to keep pale artwork from bleeding into white. The shadcn Card primitive ships with a border and `shadow-sm`; the page overrides both (`border-0 shadow-none`). The only blur anywhere is `backdrop-blur-xl` with saturation on the sticky chip bar below 640px.

### Named Rules
**The Flat Group Rule.** Grouped cards carry no border and no shadow; separation comes from the background step and from inset hairline dividers between rows.

## Shapes

Soft and nested. Grouped cards are 16px (`rounded-2xl`, from `--radius: 1rem`), posters 10px (a smaller radius nested inside the group), V.O. tags 5px, and anything pressable or status-like is a full pill (chips, next-show pill). The hairline between rows is inset: it starts at the text column, past the poster, and the first row has none. Posters are 2:3 and covered/cropped; a film glyph on a Wash tile stands in when there is no image.

## Components

### Cinema chip nav
Rounded-full pills in Inset Card colour on the grouped ground, min-height 44px, 16px side padding, 15px medium label with the film count in Quiet Gray. Hover moves the fill to Wash; a cinema with no films has a muted label. Focus is a 2px outline in ring colour (Tram Ink), offset 2px. Anchors jump to the section.

### Cinema section header
The h2 wraps an external link (opens in a new tab, announced to screen readers) with a 20px arrow-up-right icon in Quiet Gray; hover turns text and icon Tram Ink. Sticky with solid ground colour on mobile.

### Grouped card and film row
`overflow-hidden`, 16px radius, Inset Card fill, no border or shadow. Rows: poster, then title with inline V.O. tag(s), then a wrapping line of times (16px column gap, 6px row gap). When every show in a film has started, the poster dims to 50% and the title turns Quiet Gray.

### Showtimes
- **Next:** pill, 32px high, full radius, 12px side padding, Arancio Tram fill, Burnt Ink text, followed by the countdown in Tram Ink when within 60 minutes.
- **Later:** plain 15px semibold text.
- **Started:** Quiet Gray, normal weight, struck through with a 1px line; also announced as "già iniziato".

### V.O. tag
Wash fill, Quiet Gray 12px semibold text, 5px radius, 6px horizontal padding, titled "Versione originale".

### Notice, error and empty rows
Inside the same grouped card: 15px text, 16px/14px padding. Notice and empty are Quiet Gray (notice with an info icon); error uses the destructive icon, ink-coloured text and an underlined Tram Ink link to the cinema's site. The error route is a bare large title and one 17px line with the same link style.

### Add-to-Home card
A grouped card after the third cinema, shown only on a phone that can add the page and isn't already running it standalone: the 56px app icon (13px radius, poster outline), a 17px semibold "Aggiungi alla Home" title and a 15px Quiet Gray line, with a 44px close button that remembers the dismissal in `localStorage`. Where the browser offers an install prompt (Chrome, Android), an Ink-filled pill "Installa" opens it; it is Ink, not orange, so the One Lit Departure Rule still holds. On iOS, which has no prompt, the line spells out Condividi → Aggiungi alla schermata Home with the system's share and add glyphs.

### App icon
A Burnt Ink cinema ticket, tilted, with an orange play mark and stub on an Arancio Tram ground (`public/icon.svg`, rounded, is the favicon; the 180, 192 and 512 PNGs are the same artwork full-bleed). The artwork sits inside the maskable safe zone, so the 512 PNG serves as both `any` and `maskable`.

## Do's and Don'ts

### Do:
- **Do** keep one orange fill per cinema group: the soonest unstarted show.
- **Do** use `primary-ink` for any orange text under 24px and `primary-display` only for the large title accent.
- **Do** rely on tokens through the Tailwind theme names (`bg-card`, `text-muted-foreground`, `text-primary-ink`) so dark mode follows automatically.
- **Do** keep controls at least 44px tall and sticky offsets in sync (header top 60px = chip bar height).
- **Do** use tabular numerals for every time.
- **Do** keep the page in the system font and let weight carry hierarchy.

### Don't:
- **Don't** put the `primary` fill on text, borders or icons, and don't spend orange on decoration, tags or counts; its only roles are the next-show pill, Tram Ink for the countdown and links, and the title's "oggi".
- **Don't** add borders or shadows to grouped cards; override the Card primitive's defaults every time it is used.
- **Don't** dim anything except posters and titles of fully started films, and don't hide started times (they are struck through, not removed).
- **Don't** introduce a second typeface or a gold-on-black cinema theme; dark mode is the system's, not a mood.
- **Don't** fake depth with blur outside the mobile sticky chip bar.
