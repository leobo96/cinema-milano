/** How long a stored programme counts as fresh. Outlasts the 30-min refresh plus GitHub schedule lag. */
export const PROGRAMME_TTL_MS = 45 * 60 * 1000;

/** The scheduled refresh covers today plus this many following days. */
export const REFRESH_DAYS_AHEAD = 2;
