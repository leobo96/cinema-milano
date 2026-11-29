# Release 0 · Docs: record the Oggi · Settimana decisions

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the approved Oggi · Settimana decisions into `PRODUCT.md`, `DESIGN.md` and `CLAUDE.md`, so every later release PR argues from files in the repo, not from a local spec.

**Architecture:** One docs-only PR into `master`, its own commit (Leo's rule: docs and product decisions are separate from code). No code, no `src/` change, no message keys.

**Tech Stack:** Markdown, the `impeccable` skill for the `.impeccable/design.json` sidecar.

**Spec:** `docs/superpowers/specs/2026-10-25-oggi-settimana-design.md` (local, gitignored: read it from the primary tree at `/Users/leobo/Desktop/Repos/cinema-milano/docs/superpowers/specs/`, not from the worktree). Release split: `docs/superpowers/plans/2026-10-25-oggi-settimana-releases.md`. Canvas: `design/canvas/oggi-settimana/` on master (published at https://claude.ai/artifact/UaH8VCYERHrgvc3uZJ82Hc).

## Global Constraints

- Branch from `origin/master` in a worktree: `../cinema-milano.worktrees/docs-oggi-settimana`. Never touch the primary tree's dirty `.vscode/settings.json`. No `git stash`.
- PR into `master`. Commit and push only when Leo says so. Stage explicit paths only.
- Copy in docs stays minimal; no history narration ("previously", "now"). State the current rule.
- Colours and sizes only from the existing DESIGN.md tokens (`#f28b00`, `#1f1300`, `#a65300`, `#111114`, `#6e6e73`, `#ececf1`, `#e3e3e8`, `#f2f2f7`, radii 5/10/16/9999, type ramp 34/22/17/15/13/12).
- The product name "Cinema Milano oggi" stays.

## Review Focus

- A rule that now contradicts another in the same file (e.g. "One Lit Departure Rule" left in `DESIGN.md` Colors, Typography, Components, Do's and Don'ts after "orange means selection" lands). Check by grep in Task 2.
- A removed concept still named elsewhere: "countdown", "tra N min", "next-show pill", "per cinema" / "by cinema" default view, "Per film · Per cinema" switch. Check by grep in Tasks 1 and 2.
- `PRODUCT.md` "Undecided" still listing "Navigation to other days" after it is decided.
- The sidecar `.impeccable/design.json` older than `DESIGN.md` (the hook warns every turn).
- `CLAUDE.md` still saying mockups are never committed while `design/canvas/` exists.

---

### Task 1: PRODUCT.md

**Files:**
- Modify: `PRODUCT.md` (Users, Product Purpose, Information Architecture, Operating Context, Capabilities and Constraints → Undecided, Product Principles)

**Interfaces:**
- Consumes: the spec's Intent, Goals, Decided and Settled sections.
- Produces: the product vocabulary later releases and `DESIGN.md` use: *Oggi*, *Settimana*, *Esplora cinema*, *planning first, buying second*.

- [ ] **Step 1: Users.** Replace the two personas with three, same job line kept: (1) **The today decider** ("what do I see today?", the default, Oggi); (2) **The week planner** ("when can I see X this week?", Settimana, puts a screening in a calendar); (3) **The open evening** ("what's on at this cinema?"), now a minor job served by Esplora cinema (owner decision, 2026-10-25; no usage data either way, 1–2 visitors a day). Keep "Both end the same way" as "All end with a showtime and, where the cinema sells online, a booking link."
- [ ] **Step 2: Product Purpose and Information Architecture.** Rewrite for the switch `Settimana · Oggi` (Oggi on the right, the default, opens on the last-used view) and a secondary page **Esplora cinema** reached from the "Cinema" button in the bottom bar and a row at the end of Oggi. Film drawer shows today plus the coming days, "Pubblicato fino a <weekday date>". Add-to-calendar: tap a time, then the orange "Aggiungi al calendario" button (`.ics` on Apple devices, Google Calendar elsewhere, 2-hour event). Booking ("Biglietti") appears only after a time is picked at a cinema that sells online, as the secondary button beside the calendar button. Keep the matching-key sentence.
- [ ] **Step 3: Bet.** Add under Product Purpose: "**Bet: planning first, buying second** (owner, 2026-10-25). People mostly use the app to plan; adding a show to the calendar is the first action, buying a ticket on the cinema's site comes after. We are wrong if `ticket_link_opened` clearly outnumbers `calendar_added`."
- [ ] **Step 4: Operating Context and Undecided.** Update the `?date=` bullet (it lands on the film gallery for that date). In Undecided, delete "Navigation to other days" and add "Whether the name 'Cinema Milano oggi' still fits a product that also plans the week." Keep "Earlier days" and "most films in a week" as they are.
- [ ] **Step 5: Principles.** Rewrite principle 2 "Two doors, one page" as **"Today first, the week one tap away."**: the default is Oggi; Settimana and Esplora cinema never hide today's answer. Principle 1 stays.
- [ ] **Step 6: Verify.** Run `grep -n -i "per film\|per cinema\|by cinema\|by film" PRODUCT.md` and expect no hit that describes the old default switch; run `grep -n "Navigation to other days" PRODUCT.md` and expect no hit.

### Task 2: DESIGN.md

**Files:**
- Modify: `DESIGN.md` (frontmatter `description`, `components`; Overview; Colors; Typography; Layout named rules; Components; Do's and Don'ts)

**Interfaces:**
- Consumes: Task 1 vocabulary; spec sections "Settled after the builder check" and the critique notes.
- Produces: the named rules every release PR cites: *Orange Means Selection*, *Display–Interaction Split* (updated), *Right-Hand Bias*, *Drawers Cover the Bar*, *One Empty-State Pattern*, *Flat Pills*.

- [ ] **Step 1: Retire the One Lit Departure Rule.** Replace it, and every mention (frontmatter `description`, Overview "exactly one departure per platform is lit", Key Characteristics, Colors → Primary/Neutral text, Typography → Countdown, Components → Showtimes "Next", Do's and Don'ts), with **Orange Means Selection.** Orange (`primary`, text `primary-foreground`) fills three things only: a selected time pill, the active segment of the `Settimana · Oggi` switch, and the one primary action of a screen (the bottom-bar "Aggiungi al calendario" button). No time is highlighted as "next"; there is no countdown ("tra N min" and the `countdown` token and `next-time` component are deleted). `primary-ink` stays for text links ("Riprova", "Apri Settimana", dismissals such as "Non ora"). Today's day label is Ink.
- [ ] **Step 2: Flat pills and tags.** In Components, replace "Showtimes" with: a time pill is `secondary` fill, `foreground` 15px/600 tabular-nums, 32px tall with a 44px hit area extended past its visual box, flat (no border, shadow or gradient; depth was tried and rejected, 2026-10-25); selected = orange fill; started = `muted-foreground`, struck through, with a visually hidden "(già iniziato)", not tappable. Update `tag-vo`: text `foreground`.
- [ ] **Step 3: Layout rules.** Update *The Display–Interaction Split*: Oggi and Settimana use a compact 200px display (title plus one state line, Oggi's carries the time); drawers and Esplora cinema keep the 38/62 split. Add **Right-Hand Bias**: every button group aligns right and the primary is rightmost; a lone action sits right; full-width buttons (calendar, "Invia") are exempt; the switch puts Oggi on the right. Add **Drawers Cover the Bar**: a drawer or sheet opens over the bottom bar, the navigation sits under its dim, and the drawer's own bottom button replaces the bar. Add **One Empty-State Pattern**: no card, no bold title; one centred 15px `muted-foreground` sentence 40px below the display, then at most one tertiary `primary-ink` link (15px/600, 44px tall).
- [ ] **Step 4: Components.** Replace the cinema-chip nav and "Cinema section header" sections with: the bottom bar (round search button, "Cinema" text button, the `Settimana · Oggi` switch as a `nav` with `aria-current`); the film/cinema drawer; the calendar bar (orange calendar button, white secondary "Biglietti ›", "Aperto nel calendario" state with check, never claims a save); the (i) popover under "Pubblicato fino a …". Keep Grouped card, Add-to-Home card (it now appears after the first poster row, full width), App icon, Notice/error rows.
- [ ] **Step 5: Verify.** Run `grep -n -i "one lit\|countdown\|tra N min\|next-time\|next show\|soonest" DESIGN.md` and expect no hit; run `grep -n -i "chip" DESIGN.md` and expect none for the removed chip nav.

### Task 3: CLAUDE.md and the sidecar

**Files:**
- Modify: `CLAUDE.md` (Views, Routing, Design process lines)
- Modify: `.impeccable/design.json` (via the skill, not by hand)

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces: an up-to-date sidecar so the hook stops warning; a CLAUDE.md that matches the repo.

- [ ] **Step 1: CLAUDE.md.** In the "Design process" gotcha replace "Mockups are throwaway and never committed." with "The Oggi · Settimana canvas boards live in `design/canvas/oggi-settimana/` (republish with `root` there and `file_path` `project/canvas.json`); other mockups stay throwaway." Leave the Views and Routing paragraphs until the releases change the code they describe.
- [ ] **Step 2: Sidecar.** Run `/impeccable document` from the worktree so `.impeccable/design.json` is rebuilt from the new `DESIGN.md`; review the diff for tokens that no longer exist (countdown, next-time).
- [ ] **Step 3: Verify.** Start a Claude Code turn in the worktree and expect no "DESIGN.md is newer than .impeccable/design.json" notice; `git diff --stat origin/master` lists only `PRODUCT.md`, `DESIGN.md`, `CLAUDE.md`, `.impeccable/design.json`.
- [ ] **Step 4: Commit and open the PR (on Leo's yes).**

```bash
git add PRODUCT.md DESIGN.md CLAUDE.md .impeccable/design.json
git commit -m "Record the Oggi · Settimana decisions in the product and design docs"
```

PR title "Record the Oggi · Settimana decisions"; body names the six design rules and the planning-first bet.

### Task 4 (needs Leo's yes first): working-with-leo.md

**Files:**
- Modify: `.claude/rules/working-with-leo.md` (shared rule file; CLAUDE.md says ask before changing it)

- [ ] **Step 1: Ask Leo.** Propose these lines under "How to work with him on design": canvas comments are the review channel and each one is answered, applied, published and resolved; buttons are right-aligned with the primary rightmost; orange means selection and the one primary action; a drawer never opens over another drawer; a rejected icon or depth effect is not reintroduced. Show the diff.
- [ ] **Step 2: Apply and commit** as its own commit in the same PR only if Leo agrees.

---

## Self-review

- **Spec coverage:** personas, IA, bet, switch, drawer, calendar, Esplora, orange rule, right-hand bias, drawers over bar, empty states, flat pills, compact display: Tasks 1–2. Canvas location and sidecar: Task 3. Working preferences: Task 4. Not covered here on purpose: copy keys, code, analytics events (releases 1–5).
- **Proportion:** the plan is shorter than the spec sections it moves; no replacement text is written out where the spec's wording is the source.
