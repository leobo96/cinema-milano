import { createServerFn } from "@tanstack/react-start";
import { CINEMAS } from "#/lib/cinemas";
import { byFirstShow } from "#/lib/cinemas/schedule";
import { cleanTitle, isShouting, titleKey } from "#/lib/cinemas/title";
import { type CinemaResult, type Film, SourceLimit } from "#/lib/cinemas/types";
import { isIsoDate, timeInRome, todayInRome } from "#/lib/time";

const TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; data: CinemaResult[] }>();

export const getShowtimes = createServerFn({ method: "GET" })
	.validator((input: { date?: string }) => {
		if (input.date != null && !isIsoDate(input.date)) {
			throw new Error("date must be a real YYYY-MM-DD day");
		}
		return input;
	})
	.handler(async ({ data }) => {
		const today = todayInRome();
		const date = data.date ?? today;

		let entry = cache.get(date);
		if (!entry || Date.now() - entry.at >= TTL_MS) {
			entry = { at: Date.now(), data: await scrapeAll(date) };
			cache.set(date, entry);
		}

		return {
			date,
			isToday: date === today,
			// Per request, not cached: drives "already started" on the page.
			now: timeInRome(),
			updatedAt: timeInRome(new Date(entry.at)),
			cinemas: entry.data,
		};
	});

/** titleKey → a normal-case spelling, to re-case ALL-CAPS titles elsewhere. */
const normalCaseTitles = (films: Film[]) =>
	films.reduce((acc, film) => {
		if (!isShouting(film.title)) {
			const { title } = cleanTitle(film.title);
			acc.set(titleKey(title), title);
		}
		return acc;
	}, new Map<string, string>());

const rank = (cinema: CinemaResult) =>
	cinema.error ? 2 : cinema.films.length ? 0 : 1;

async function scrapeAll(date: string): Promise<CinemaResult[]> {
	const settled = await Promise.allSettled(
		CINEMAS.map((cinema) => cinema.scrape(date)),
	);
	const known = normalCaseTitles(
		settled.flatMap((result) =>
			result.status === "fulfilled" ? result.value : [],
		),
	);

	const cinemas = CINEMAS.map((cinema, index): CinemaResult => {
		const result = settled[index];
		const base = { id: cinema.id, name: cinema.name, url: cinema.url };
		if (result.status === "fulfilled") {
			const films = result.value
				.map((film) => ({ ...film, ...cleanTitle(film.title, known) }))
				.sort(byFirstShow);
			return { ...base, films, notice: null, error: null };
		}
		if (result.reason instanceof SourceLimit) {
			return { ...base, films: [], notice: result.reason.message, error: null };
		}
		const error = String(result.reason?.message ?? result.reason);
		console.error(`[showtimes] ${cinema.id} ${date}: ${error}`);
		return { ...base, films: [], notice: null, error };
	});

	// Cinemas with films first, then empty or limited ones, then failures.
	return cinemas.sort((left, right) => rank(left) - rank(right));
}
