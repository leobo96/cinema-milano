# Programme Archive Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every scrape of a date in `[today, today + 2]` is merged into an `archive:<date>` Redis row (30-day TTL). Finished days are committed nightly to the `archive` git branch, and both are readable with `pnpm export-archive`.

**Architecture:** A pure `ArchivedDay` aggregate owns the merge rule. `IProgrammeArchive` is the port, with a Redis implementation on the existing Upstash store. `ProgrammeLoader.load` records each scrape's raw `ListingFacts` on a best-effort basis, so both the refresh and scrape-on-miss feed it. A script exports CSV, or the raw rows as JSON for backup.

**Tech Stack:** TypeScript, `@upstash/redis`, `node:test` via `tsx`, oxlint + oxfmt.

**Spec:** `docs/superpowers/specs/2026-10-25-programme-archive.md` (local only, gitignored). Read it first.

## Global Constraints

- No change to `programme.model.ts`, `ProgrammeSnapshot`, `CinemasModule`, `index.ts` or `server.ts`.
- Key `archive:<YYYY-MM-DD>`, expiring after `ARCHIVE_TTL_MS = 30 * 24 * 60 * 60 * 1000`, set on every save. Same store and env vars as `ProgrammeRedisRepo`. The permanent copy is the orphan git branch `archive` (Task 6).
- Archive only dates `today ≤ date ≤ addDays(today, REFRESH_DAYS_AHEAD)`, with today in Europe/Rome.
- An archive failure (read, merge or write) is logged as `[archive] <date>: <message>` and never thrown. A failed read means no write.
- Films are matched by `title.trim()` per cinema id, never by cleaned title. Times go through `normaliseTimes`. Nothing is ever removed.
- Rules: `.claude/rules/modules.md`, `.claude/rules/codestyle.md`. No `as` casts, no `undefined` assignment, `reduce` + `Map` for grouping, zero comments by default.
- Branch: rename the worktree branch `docs/programme-archive` → `programme-archive` before the first code commit. The `CLAUDE.md` Gotchas edit already in the tree is its own docs commit. Commit locally per task; push and open the PR into `master` only when Leo says so.
- Each task ends green on `pnpm test`, `pnpm exec tsc --noEmit` and `pnpm check`.

## Review Focus

1. **The archive write fails (store down, or full under `noeviction`).** An archive failure never adds a failure to the page or the refresh. Pinned by a loader test (Task 4). The programme cache's own `findById`/`save` still throw as they do today; making them best effort is out of scope.
2. **A stored row is unreadable.** It is never overwritten. Pinned by a loader test where `findById` throws and `save` is not called (Task 4).
3. **A crawler requests `?date=2031-01-01`, or a past date.** No archive key is created. Pinned by a loader test (Task 4).
4. **A scrape near midnight or across the DST change.** "On the day" uses the Rome date of `scrapedAt`. Pinned by `dateInRome` tests at 23:30 UTC on 2026-10-25, which is 00:30 on the 26th in Rome (Task 4).
5. **A cinema that only ever errors (Ducale or Eliseo timing out).** It still appears with `attempts` > 0, `successes` 0 and `lastError`, so it isn't mistaken for "showed nothing". Pinned by an aggregate test (Task 2).

---

### Task 0: Branch and docs commit

- [ ] **Step 1:** `git -C ../cinema-milano.worktrees/programme-archive branch -m docs/programme-archive programme-archive`
- [ ] **Step 2:** Commit `CLAUDE.md` alone (the two Gotchas bullets already in the tree): `git add CLAUDE.md && git commit -m "Document refresh frequency and Upstash limits in Gotchas"`. Check with `git show --stat HEAD`: one file. This must come before Task 5, which edits `CLAUDE.md` again.

### Task 1: Adapter date audit (verification only, no code)

The archive never removes data, so a source that ignores `date` would write today's films into future rows permanently.

- [ ] **Step 1:** Run `pnpm try-cinema <id> <today>` and `pnpm try-cinema <id> <today+2>` for all nine ids (`stella asteria cinemino orfeo mexico ducale eliseo arlecchino centrale`). Use `try-cinema`, not curl (Mexico blocks curl).
- [ ] **Step 2:** For each source, record whether the two days differ, or the later one throws `SourceLimit` or returns `[]`. Identical non-empty lists with different film sets expected are a fail. Identical lists on a cinema that truly repeats its programme need a third date to rule out.
- [ ] **Step 3:** Report the table to Leo. Any failing source blocks Task 4 until it is fixed, or excluded from archiving with Leo's agreement.

### Task 2: `ArchivedDay` aggregate and its merge rule

**Files:**
- Create: `src/lib/cinemas/internal/core/domain/archived-day.model.ts`
- Create: `src/lib/cinemas/internal/core/domain/archived-day.aggregate.ts`
- Modify: `src/lib/cinemas/internal/core/domain/film-title.ts` (gains `normalCaseTitles`)
- Modify: `src/lib/cinemas/internal/core/domain/programme.aggregate.ts` (uses it)
- Test: `src/lib/cinemas/internal/core/domain/__tests__/archived-day.aggregate.test.ts`

**Interfaces:**
- Produces (model):
  ```ts
  export type ArchiveScrape = { date: string; scrapedAt: number; onTheDay: boolean; listings: ListingFacts[] };
  export type ArchivedDaySnapshot = {
  	date: string; firstScrapedAt: number; lastScrapedAt: number;
  	cinemas: { id: string; attempts: number; successes: number; notice: string | null; lastError: string | null;
  		films: { title: string; cover: string | null; times: string[]; announcedTimes: string[] }[] }[];
  };
  export type ArchivedDayRow = /* same fields, declared separately; only the serializer may assume they match (as ProgrammeRow does) */;
  export type Screening = { date: string; cinemaId: string; titleRaw: string; title: string; tags: string[]; time: string | null; announcedOnly: boolean };
  ```
- Produces (aggregate): `class ArchivedDay { constructor(private readonly state: ArchivedDaySnapshot); static first(scrape: ArchiveScrape): ArchivedDay; record(scrape: ArchiveScrape): ArchivedDay; get snapshot(): ArchivedDaySnapshot; get screenings(): Screening[] }`
- Produces (title): `export const normalCaseTitles = (rawTitles: string[]): Map<string, string>`, moved out of `programme.aggregate.ts`. It takes raw titles instead of `FilmFacts`, and `Programme.build` passes `films.map((film) => film.title)`.

- [ ] **Step 1: Write the failing tests** in `archived-day.aggregate.test.ts`, using a `scrape(listings, { onTheDay, scrapedAt })` builder in the test file:
  - `unions films and times across scrapes`: Heat `["21:00"]`, then Heat `["18:30"]` + Ran `["20:00"]`, both on the day. Expect Heat `times` `["18:30", "21:00"]` and Ran `["20:00"]`.
  - `an error or limit outcome removes nothing`: films, then `error: "timeout"`, then `limit: "Solo oggi"`. Films unchanged, `attempts` 3, `successes` 1, `lastError` `"timeout"`, `notice` `"Solo oggi"`.
  - `a cinema that only ever errors is still recorded`: two error scrapes. The cinema has `attempts` 2, `successes` 0, `films` `[]` and `lastError` set.
  - `an empty film list counts as a success`: `films: []`. `successes` 1.
  - `matches films by trimmed raw title`: `"HEAT "` then `"HEAT"`. One film, title `"HEAT"`.
  - `moves a time from announcedTimes to times when seen on the day`: ahead `["10:30", "21:00"]`, then on the day `["21:00"]`. Expect `times` `["21:00"]`, `announcedTimes` `["10:30"]`.
  - `never announces a time already seen on the day`: on the day `["21:00"]`, then ahead `["21:00"]`. `announcedTimes` `[]`.
  - `normalises times before the union`: `"9.30"` and `"09:30"` give `["09:30"]`.
  - `keeps the first non-null cover`: `null`, then `"a.jpg"`, then `"b.jpg"`. Result `"a.jpg"`.
  - `tracks first and last scrapedAt`: scrapes at 2000 then 1000. `firstScrapedAt` 1000, `lastScrapedAt` 2000.
  - `rejects a scrape of another date`: `record` with a different `date` throws.
  - `screenings`: one line per time, plus one per announced time with `announcedOnly: true`. A film with neither gets one line with `time: null`. `"MIO ZIO JENS"` at one cinema and `"Mio zio Jens"` at another both give `title` `"Mio zio Jens"`, and `titleRaw` keeps the original.
- [ ] **Step 2:** Run `pnpm test`. Expect FAIL: module `archived-day.aggregate` not found.
- [ ] **Step 3:** Move `normalCaseTitles` into `film-title.ts` with the signature above, and update `Programme.build`. Then implement the model and the aggregate. `record` returns a new `ArchivedDay` and never mutates. Group cinemas by id with `reduce` into a `Map`. `screenings` builds `normalCaseTitles` from every film's raw title that day, then calls `cleanTitle(raw, known)`.
- [ ] **Step 4:** Run `pnpm test`. Expect PASS, including the existing `film-group` and serializer tests.
- [ ] **Step 5:** Commit: `git add` the five files above, message `Add ArchivedDay aggregate with the archive merge rule`.

### Task 3: Archive port, serializer and Redis repo

**Files:**
- Create: `src/lib/cinemas/internal/core/repos/programme-archive.repo.ts`
- Create: `src/lib/cinemas/internal/core/repos/programme-archive.serializer.ts`
- Create: `src/lib/cinemas/internal/implementations/redis.ts`
- Create: `src/lib/cinemas/internal/implementations/programme-archive.redisRepo.ts`
- Modify: `src/lib/cinemas/internal/implementations/programme.redisRepo.ts` (uses `redis.ts`)
- Modify: `src/lib/cinemas/internal/core/constants/programme.constants.ts` (adds `ARCHIVE_TTL_MS`)
- Test: `src/lib/cinemas/internal/core/repos/__tests__/programme-archive.serializer.test.ts`

**Interfaces:**
- Consumes: `ArchivedDay`, `ArchivedDayRow` (Task 2).
- Produces:
  - `export interface IProgrammeArchive { findById(date: string): Promise<ArchivedDay | null>; save(day: ArchivedDay): Promise<void> }`
  - `archivedDayToRow(day: ArchivedDay): ArchivedDayRow` and `archivedDayFromRow(row: ArchivedDayRow): ArchivedDay`. They name every field, with no spread. `fromRow` uses `new ArchivedDay(...)`.
  - `export const redisFromEnv = (owner: string): Redis`, holding the env lookup and error message currently inside `ProgrammeRedisRepo`'s constructor. Both repos call it.
  - `class ProgrammeArchiveRedisRepo implements IProgrammeArchive`, key `archive:${date}`, `set(key, row, { px: ARCHIVE_TTL_MS })`.

- [ ] **Step 1: Write the failing test** `round-trips an archived day through its row`: build a day with `ArchivedDay.first(...)` holding one cinema with a film that has both times and announced times, plus a cinema with `lastError`. Assert `archivedDayFromRow(archivedDayToRow(day)).snapshot` deep-equals `day.snapshot`.
- [ ] **Step 2:** Run `pnpm test`. Expect FAIL: module not found.
- [ ] **Step 3:** Implement the port, serializer, `redis.ts` and repo. Switch `ProgrammeRedisRepo` to `redisFromEnv("ProgrammeRedisRepo")`, keeping its message text.
- [ ] **Step 4:** Run `pnpm test` and `pnpm exec tsc --noEmit`. Expect PASS.
- [ ] **Step 5:** Commit the seven files: `Add programme archive port and Redis repo`.

### Task 4: Record every scrape from the loader

**Files:**
- Modify: `src/lib/time.ts` (add `dateInRome`; `todayInRome` becomes `dateInRome(Date.now())`)
- Modify: `src/lib/cinemas/internal/core/loaders/programme.loader.ts`
- Modify: `src/lib/cinemas/internal/cinemas.module.impl.ts`
- Test: `src/lib/__tests__/time.test.ts`, `src/lib/cinemas/internal/core/loaders/__tests__/programme.loader.test.ts`

**Interfaces:**
- Consumes: `IProgrammeArchive` (Task 3), `ArchivedDay.first` / `.record` (Task 2), `REFRESH_DAYS_AHEAD`, `addDays`.
- Produces: `export function dateInRome(epochMs: number): string`. `ProgrammeLoaderDeps` gains `archive: Pick<IProgrammeArchive, "findById" | "save">` (required).

- [ ] **Step 1: Write the failing tests.**
  - `time.test.ts`: `dateInRome(Date.UTC(2026, 9, 25, 22, 30))` is `"2026-10-25"`. `dateInRome(Date.UTC(2026, 9, 25, 23, 30))` is `"2026-10-26"`.
  - `programme.loader.test.ts`, with one fake source and a fake archive recording calls. Clock fixed at `Date.UTC(2026, 9, 25, 12, 0)`:
    - `archives today's scrape as on the day`: `load("2026-10-25")` saves a day whose film is in `times`.
    - `archives a days-ahead scrape as announced`: `load("2026-10-27")` saves the film's times in `announcedTimes`.
    - `merges into the stored day`: `findById` returns an existing day, and the saved day has `attempts` 2.
    - `skips dates outside today…today+2`: `load("2026-10-28")` and `load("2026-10-24")` call neither `findById` nor `save`.
    - `a failed archive write never fails the load`: `save` rejects, `load` still resolves to the programme, and `console.error` gets `[archive] 2026-10-25: …`.
    - `an unreadable stored day is not overwritten`: `findById` rejects, and `save` is not called.
- [ ] **Step 2:** Run `pnpm test`. Expect FAIL: `dateInRome` not exported, and the loader never calls the archive.
- [ ] **Step 3:** Implement `dateInRome`, then a private `record(date, scrapedAt, listings)` in the loader called from `load` after `Programme.build`. It awaits a `try/catch` around guard → `findById` → `first`/`record` → `save`. `onTheDay = dateInRome(scrapedAt) === date`. Add the shortcut comment from the spec on the read-modify-write. Wire `new ProgrammeArchiveRedisRepo()` in `createCinemasModule`.
- [ ] **Step 4:** Run `pnpm test`, `pnpm exec tsc --noEmit` and `pnpm check`. Expect PASS.
- [ ] **Step 5:** Commit the five files: `Archive every scrape of today and the next two days`.

### Task 5: `pnpm export-archive`

**Files:**
- Create: `scripts/export-archive.ts`
- Modify: `package.json` (script `"export-archive": "tsx --env-file-if-exists=.env.local scripts/export-archive.ts"`; works locally and in CI, Node 24)
- Modify: `CLAUDE.md` (the Commands block, plus one Persistence line on `archive:<date>`, the loader writer and the export)

**Interfaces:**
- Consumes: `ProgrammeArchiveRedisRepo` (by internal path; `scripts/` is exempt), `ArchivedDay.screenings`, `archivedDayToRow`, `isIsoDate`, `addDays`, `todayInRome`.
- Produces: `pnpm export-archive <from> [to] [--json | --files <dir>]`.

- [ ] **Step 1:** Implement the script.
  - Validate `from` and `to` with `isIsoDate`, and exit non-zero with a usage line otherwise. `to` defaults to `todayInRome()`.
  - Loop `addDays` from `from` to `to`, and skip dates with no row.
  - CSV header: `date,cinema_id,title_raw,title,tags,time,announced_only`. Every field is double-quoted, with inner quotes doubled. `tags` is joined with `|`, a null time is empty, and `announced_only` is `true`/`false`.
  - `--json` prints `JSON.stringify(rows.map(archivedDayToRow), null, 2)`.
  - `--files <dir>` writes `<dir>/<YYYY>/<date>.json` (pretty-printed row plus a trailing newline) for each date with a row, creating folders and overwriting files. It never deletes, and prints one line per file written.
- [ ] **Step 2:** After Task 4 is deployed (see Task 6), check it. Run `pnpm export-archive <today>`: expect the header plus at least one line per archived film. Run `pnpm export-archive <today> --json`: expect one row with `attempts` ≥ 1.
- [ ] **Step 3:** Run `pnpm check` and `pnpm exec tsc --noEmit`. Expect PASS.
- [ ] **Step 4:** Commit the three files: `Add export-archive script`.

### Task 6: Nightly commit of finished days to git

**Files:**
- Create: `.github/workflows/archive-programme.yml`
- Modify: `CLAUDE.md` (one line beside "Scheduled refresh" naming the workflow, the `archive` branch and the secrets)

**Interfaces:**
- Consumes: `pnpm export-archive <from> <to> --files <dir>` (Task 5).
- Produces: orphan branch `archive` with `archive/<YYYY>/<YYYY-MM-DD>.json`.

- [ ] **Step 1:** Write the workflow.
  - `on: schedule: cron "0 4 * * *"` plus `workflow_dispatch`. `permissions: contents: write`, `timeout-minutes: 5`.
  - Steps:
    1. `actions/checkout` on `master`.
    2. `pnpm/action-setup`, then `actions/setup-node` with `node-version: 24` and pnpm cache.
    3. `pnpm install --frozen-lockfile`.
    4. Check out `archive` into `archive-data` with a second `actions/checkout` (`ref: archive`, `path: archive-data`), so a missing branch fails visibly. Create the orphan branch once by hand in Step 3.
    5. Compute `FROM`/`TO` in Europe/Rome (`TZ=Europe/Rome date -d '-30 days' +%F`, `-1 day`).
    6. Run `pnpm export-archive "$FROM" "$TO" --files archive-data/archive` with `KV_REST_API_URL: ${{ secrets.KV_REST_API_URL }}` and `KV_REST_API_TOKEN: ${{ secrets.KV_REST_API_READ_ONLY_TOKEN }}`.
    7. In `archive-data`: `git add archive`, and if `git diff --cached --quiet` fails, commit as `github-actions[bot]` with message `Archive $TO` and `git push`.
- [ ] **Step 2:** Run `pnpm check` (oxlint and oxfmt skip YAML, so read the YAML once more by eye).
- [ ] **Step 3: Ask Leo before each outward step.**
  - Create the orphan branch: `git switch --orphan archive && git commit --allow-empty -m "Start programme archive" && git push origin archive`, from a temp worktree.
  - Add the two secrets with `gh secret set`. The read-only token is in Vercel → Storage → Upstash (`KV_REST_API_READ_ONLY_TOKEN`).
- [ ] **Step 4:** Commit the two files: `Commit finished archive days to git nightly`.
- [ ] **Step 5:** After merge and the first archived day (Task 7 step 4), check the workflow: `gh workflow run archive-programme.yml`, ask first, then `gh run watch <id> --exit-status`. Expect a commit on `archive` adding `archive/2026/<yesterday>.json`. Run it a second time: expect no new commit.

### Task 7: Finish, ship and check live

- [ ] **Step 1:** Run `/simplify` on the branch diff. Apply its fixes, and report what was fixed and what was skipped, with reasons.
- [ ] **Step 2:** Run `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm check` and `pnpm build`. All must pass. Grep `.output/public` for `upstash` and for a source URL: expect no hits.
- [ ] **Step 3:** Stop and ask Leo before pushing or opening a PR into `master`.
- [ ] **Step 4:** After merge and deploy, run the live check, read-only against prod (Leo, 2026-10-25). Run `pnpm export-archive <today> --json` after two refreshes (wait for the schedule; triggering `gh workflow run refresh-programme.yml` writes to prod, so ask Leo first). `attempts` grows and nothing shrinks. Run it again for `<today+1>`: the films are in `announcedTimes`.
- [ ] **Step 5:** Session reflection per `CLAUDE.md`.
