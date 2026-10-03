import { createServerFn } from "@tanstack/react-start";
import { createCinemasModule } from "#/lib/cinemas/server";
import { isIsoDate, timeInRome, todayInRome } from "#/lib/time";

// Module scope, so the in-memory programme repo survives across requests.
const cinemas = createCinemasModule();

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
		const programme = await cinemas.getProgramme(date);

		return {
			date,
			isToday: date === today,
			// Per request, not cached: drives "already started" on the page.
			now: timeInRome(),
			updatedAt: timeInRome(new Date(programme.scrapedAt)),
			cinemas: programme.listings,
		};
	});
