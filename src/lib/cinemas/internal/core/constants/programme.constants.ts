/** How long a stored programme counts as fresh; older ones are served while a background refresh runs. */
export const PROGRAMME_FRESH_MS = 45 * 60 * 1000;

/** The scheduled refresh covers today plus this many following days. */
export const REFRESH_DAYS_AHEAD = 6;

/** How long Redis keeps a programme: from its first days-ahead scrape through the day itself. */
export const PROGRAMME_KEEP_MS = (REFRESH_DAYS_AHEAD + 1) * 24 * 60 * 60 * 1000;

/** How long Redis keeps an archived day after its last write; the nightly git commit is the permanent copy. */
export const ARCHIVE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
