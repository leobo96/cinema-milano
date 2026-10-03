import { createServerFn } from "@tanstack/react-start";
import {
	type CinemaResult,
	PROGRAMME_TTL_MS,
	scrapeProgramme,
} from "#/lib/cinemas";
import { isIsoDate, timeInRome, todayInRome } from "#/lib/time";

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
		if (!entry || Date.now() - entry.at >= PROGRAMME_TTL_MS) {
			entry = { at: Date.now(), data: await scrapeProgramme(date) };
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
