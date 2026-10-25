import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
	dateInRome,
	daysBetween,
	isIsoDate,
	timeInRome,
	todayInRome,
} from "#/lib/time";
import { cinemas } from "#/server/cinemas";
import { runInBackground } from "#/server/run-in-background";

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
		const programme = await cinemas.getProgramme(
			date,
			runInBackground(getRequest()),
		);
		const updatedOn = dateInRome(programme.scrapedAt);

		return {
			date,
			isToday: date === today,
			// Per request, not cached: drives "already started" on the page.
			now: timeInRome(),
			updatedAt: timeInRome(new Date(programme.scrapedAt)),
			updatedOn,
			updatedDaysAgo: daysBetween(updatedOn, today),
			cinemas: programme.listings,
		};
	});
