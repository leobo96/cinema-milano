import { createServerFn } from "@tanstack/react-start";
import { CINEMAS } from "#/lib/cinemas";
import type { CinemaResult } from "#/lib/cinemas/types";

const TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; data: CinemaResult[] }>();

/** Today's date in Milan, as YYYY-MM-DD. */
export function todayInRome(): string {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(
		new Date(),
	);
}

export const getShowtimes = createServerFn({ method: "GET" })
	.validator((input: { date?: string }) => {
		if (input.date && !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
			throw new Error("date must be YYYY-MM-DD");
		}
		return input;
	})
	.handler(async ({ data }) => {
		const date = data.date ?? todayInRome();
		const hit = cache.get(date);
		if (hit && Date.now() - hit.at < TTL_MS) return { date, cinemas: hit.data };

		// One broken site must not take down the page.
		const settled = await Promise.allSettled(
			CINEMAS.map((c) => c.scrape(date)),
		);
		const cinemas: CinemaResult[] = CINEMAS.map((c, i) => {
			const r = settled[i];
			return {
				id: c.id,
				name: c.name,
				url: c.url,
				films:
					r.status === "fulfilled"
						? [...r.value].sort((a, b) =>
								(a.times[0] ?? "").localeCompare(b.times[0] ?? ""),
							)
						: [],
				error:
					r.status === "rejected"
						? String(r.reason?.message ?? r.reason)
						: null,
			};
		});
		// Cinemas with films first, then empty ones, then failures.
		const rank = (c: CinemaResult) => (c.error ? 2 : c.films.length ? 0 : 1);
		cinemas.sort((a, b) => rank(a) - rank(b));
		cache.set(date, { at: Date.now(), data: cinemas });
		return { date, cinemas };
	});
