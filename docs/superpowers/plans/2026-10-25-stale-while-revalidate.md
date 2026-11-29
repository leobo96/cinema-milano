# Stale-While-Revalidate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A visit with a stored programme for its date never waits for a scrape. Stale programmes (over 45 min) are served at once and refreshed in the background, and the footer says when the data is from an earlier day.

**Architecture:** Freshness (45 min) and Redis lifetime (3 days) split into two constants. `GetProgrammeQueryHandler.handle(date, runInBackground)` returns stored data immediately and hands a load → save task to the caller. The server fn registers that task with the request's `waitUntil` (Nitro → h3 → Vercel). The page picks one of three footer messages.

**Tech Stack:** TypeScript, TanStack Start (`getRequest` from `@tanstack/react-start/server`, which compiles), `@upstash/redis`, Paraglide, `node:test` via `tsx`.

**Spec:** `docs/superpowers/specs/2026-10-25-stale-while-revalidate.md` (local only, gitignored). Read it, including "Calls made".

## Global Constraints

- `PROGRAMME_TTL_MS` is renamed `PROGRAMME_FRESH_MS = 45 * 60 * 1000`, and `PROGRAMME_KEEP_MS = 3 * 24 * 60 * 60 * 1000` is added. Every occurrence of the old name is replaced, CLAUDE.md included.
- No change to `programme.model.ts`, the programme archive, `RefreshProgrammeCommand` or the refresh route.
- A failed background task is logged as `[showtimes] background refresh <date>: <message>` and never rejects. A store outage on the request path behaves as today.
- No `as` casts. Narrow `waitUntil` with a type guard.
- Copy only via Paraglide. Add new keys to `messages/it.json` and `messages/en.json`, then run `pnpm check-messages`.
- Work in the worktree `../cinema-milano.worktrees/stale-while-revalidate` on branch `stale-while-revalidate` from `origin/master`. Copy `.env.local` and run `pnpm install`. Commit locally per task. The push, the PR, the preview check and the merge each wait for Leo.
- Each task ends green on `pnpm test`, `pnpm exec tsc --noEmit` and `pnpm check`.

## Review Focus

1. **The background task's load or save throws.** The visitor still gets the stale programme, and nothing rejects unhandled. Pinned by a handler test (Task 1).
2. **`waitUntil` is absent** (`pnpm dev`, or an unexpected runtime). The task still runs and the response isn't blocked. Pinned by a `runInBackground` unit test (Task 2).
3. **A programme scraped yesterday, or two days ago, is served today.** The footer reads "ieri alle …" or the date, never a bare time that looks like the future. Pinned by `daysBetween` tests and the browser check (Tasks 2–3).
4. **Exactly 45 minutes old.** It is stale at 45:00, matching `isFreshAt`'s `<`. Pinned by a handler test at the boundary (Task 1).
5. **`waitUntil` doesn't actually keep the function alive on Vercel.** This can't be unit-tested. It is pinned by the Preview check before merge (Task 4).

---

### Task 1: Serve stale programmes and refresh them in the background

**Files:**
- Modify: `src/lib/cinemas/internal/core/constants/programme.constants.ts`, `core/domain/programme.aggregate.ts` (`isFreshAt` uses `PROGRAMME_FRESH_MS`), `implementations/programme.redisRepo.ts` (`px: PROGRAMME_KEEP_MS`)
- Modify: `src/lib/cinemas/internal/core/queries/get-programme/get-programme.qh.ts`, `cinemas.module.ts`, `cinemas.module.impl.ts`
- Test: `src/lib/cinemas/internal/core/queries/get-programme/__tests__/get-programme.qh.test.ts`

(Paths above are relative to `src/lib/cinemas/internal/` after the first line.)

**Interfaces:**
- Produces: `GetProgrammeQueryHandler.handle(date: string, runInBackground: (task: Promise<void>) => void): Promise<ProgrammeSnapshot>`, and `CinemasModule.getProgramme(date: string, runInBackground: (task: Promise<void>) => void): Promise<ProgrammeSnapshot>`.

- [ ] **Step 1: Write the failing tests.** Fakes: a repo built from `mock.fn` (`findById` returns a fixture, `save`), a loader `{ load: mock.fn(async () => loaded) }`, and `clock = () => NOW`. Fixtures come from `Programme.build({ date, scrapedAt, listings: [] })`. `runInBackground` pushes each task into an array.
  - `serves a fresh programme without loading`: stored at `NOW - 10 min`. Result `scrapedAt` is the stored one, `load` was called 0 times, and the array is empty.
  - `serves a stale programme at once and refreshes it in the background`: stored at `NOW - 50 min`. The result `scrapedAt` is the stored one. Before awaiting the task, `load` has 0 calls. The array has 1 task; after `await tasks[0]`, `load` has 1 call and `save` was called with the loaded programme.
  - `treats exactly 45 minutes as stale`: stored at `NOW - 45 min`. One task.
  - `scrapes and waits when nothing is stored`: `findById` → `null`. The result is the loaded snapshot, `save` has 1 call, and the array is empty.
  - `a failed background refresh is logged, not thrown`: stored stale, `load` rejects with `new Error("timeout")`. `await tasks[0]` resolves, and `console.error` (`t.mock.method`) received `"[showtimes] background refresh 2026-10-25: timeout"`.
- [ ] **Step 2:** Run `pnpm test`. Expect FAIL: the stale test sees `load` called on the request path, and no task.
- [ ] **Step 3:** Implement.
  - Rename the constant and add the new one.
  - In `handle`, `stored?.isFreshAt(now)` returns as now. A stale `stored` calls `runInBackground(this.refresh(date))` and returns `stored.snapshot`. Missing loads, saves and returns, unchanged.
  - Add a private `refresh(date): Promise<void>` that wraps load → save in a try/catch and logs.
  - Thread `runInBackground` through `CinemasModule.getProgramme` and `createCinemasModule`.
  - Update the JSDoc on both to say "stale data is served and refreshed in the background".
- [ ] **Step 4:** Run `pnpm test` and `pnpm exec tsc --noEmit`. Expect tests PASS. `tsc` fails only in `src/server/showtimes.ts` (missing argument), which Task 2 fixes. Note that in the ledger.
- [ ] **Step 5:** Don't commit yet: `tsc` stays red until Task 2 passes the new argument. Task 2's commit carries both.

### Task 2: Register the background task with `waitUntil`; return `updatedDaysAgo`

**Files:**
- Modify: `src/lib/time.ts` (add `daysBetween`)
- Modify: `src/server/showtimes.ts`
- Create: `src/server/run-in-background.ts`
- Test: `src/lib/__tests__/time.test.ts` (extend), `src/server/__tests__/run-in-background.test.ts`

**Interfaces:**
- Consumes: `cinemas.getProgramme(date, runInBackground)` (Task 1).
- Produces:
  - `export function daysBetween(from: string, to: string): number` (ISO dates, UTC arithmetic like `addDays`).
  - `export const runInBackground = (request: Request) => (task: Promise<void>): void`.
  - The server fn result gains `updatedOn: string` (YYYY-MM-DD) and `updatedDaysAgo: number`.

- [ ] **Step 1: Write the failing tests.**
  - `daysBetween`: `("2026-10-24", "2026-10-25")` → 1, same day → 0, `("2026-10-23", "2026-10-25")` → 2. `("2026-10-24", "2026-10-26")` → 2 across the DST change on 10-25.
  - `runInBackground`:
    - `hands the task to waitUntil when the request has it`: a request object with `waitUntil: mock.fn()` receives the task once.
    - `lets the task run when there is no waitUntil`: a plain `new Request("https://example.com")`. The call doesn't throw, and the task still resolves.
- [ ] **Step 2:** Run `pnpm test`. Expect FAIL: missing exports.
- [ ] **Step 3:** Implement.
  - `runInBackground` narrows with `"waitUntil" in request && typeof request.waitUntil === "function"`. Without `waitUntil`, it does nothing extra: the promise already runs, and it catches its own errors.
  - In the server fn: `cinemas.getProgramme(date, runInBackground(getRequest()))`. Add `updatedOn: dateInRome(programme.scrapedAt)` and `updatedDaysAgo: daysBetween(updatedOn, today)`.
- [ ] **Step 4:** Run `pnpm test`, `pnpm exec tsc --noEmit` and `pnpm check`. Expect all PASS.
- [ ] **Step 5:** Commit Task 1's seven files and these five: `Serve stale programmes and refresh them in the background`.

### Task 3: Footer says "ieri" or the date

**Files:**
- Modify: `messages/it.json`, `messages/en.json`
- Modify: `src/routes/index.tsx` (footer around `page_footer_source`)

**Interfaces:**
- Consumes: `data.updatedDaysAgo` and `data.updatedOn` (Task 2), and `prettyDate`.

- [ ] **Step 1:** Add the keys, copying the markup of `page_footer_source`:
  - it `page_footer_source_yesterday`: `"Orari presi dai siti dei cinema, aggiornati ieri alle {#time}{updatedAt}{/time}."`
  - it `page_footer_source_on_date`: `"Orari presi dai siti dei cinema, aggiornati {date} alle {#time}{updatedAt}{/time}."`
  - en: `"…updated yesterday at {#time}{updatedAt}{/time}."` and `"…updated on {date} at {#time}{updatedAt}{/time}."`
  - Then run the Paraglide compile command from CLAUDE.md Gotchas, and `pnpm check-messages`.
- [ ] **Step 2:** In the footer, pick the message: `0` → `m.page_footer_source`, `1` → `m.page_footer_source_yesterday`, otherwise → `m.page_footer_source_on_date` with `date: prettyDate(data.updatedOn)`. Keep the same `<time>` markup.
- [ ] **Step 3: Browser check (required for UI).**
  1. Run `pnpm dev` in the worktree. It reads the prod store's cache keys; only the archive is production-gated, and the programme cache was already shared.
  2. Open `/` and confirm the page renders.
  3. Open `/?date=<tomorrow>`. If it was stored by yesterday's days-ahead refresh, confirm the footer reads "ieri alle …".
  4. If no such key exists, drive the footer through all three branches by temporarily editing `updatedDaysAgo` in the server fn, and revert.
  5. Screenshot each state.
- [ ] **Step 4:** Run `pnpm check-messages`, `pnpm check` and `pnpm exec tsc --noEmit`. Expect all PASS.
- [ ] **Step 5:** Commit the three files: `Say when the programme was updated on an earlier day`.

### Task 4: Docs, simplify, ship gates

- [ ] **Step 1:** Update CLAUDE.md.
  - In the Persistence line: `programme:<date>` is kept for `PROGRAMME_KEEP_MS` (3 days), fresh for `PROGRAMME_FRESH_MS` (45 min), and served stale with a background refresh via `waitUntil`.
  - Replace the old `PROGRAMME_TTL_MS` wording.
  - Commit with the code (it documents this change).
- [ ] **Step 2:** Run `/simplify` on the branch diff, apply the fixes, and report what was fixed and skipped.
- [ ] **Step 3:** Run `pnpm test`, `tsc`, `pnpm check`, `pnpm check-messages` and `pnpm build`, and grep `.output/public` for `upstash` (expect nothing). Then a fresh whole-branch review.
- [ ] **Step 4: Ask Leo**, then push and open the PR into `master`. On its Vercel Preview:
  1. Find a date whose `programme:<date>` is older than 45 min (read-only `GET` with the read-only token).
  2. Load `<preview>/?date=<that date>` and time the response.
  3. Re-read the key's `scrapedAt` within ~30 s.
  4. Expect a fast response, and `scrapedAt` updated. If it isn't, stop: `waitUntil` isn't reaching the task. Ask Leo about `@vercel/functions`.
- [ ] **Step 5:** Merge only on Leo's word (`/ship`).
