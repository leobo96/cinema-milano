import type { CinemaResult } from "./cinema.types";
import { cinemas } from "./cinemas";
import { buildProgramme } from "./programme";

/** How long a scraped programme for one date may be served from cache. */
export const PROGRAMME_TTL_MS = 10 * 60 * 1000;

/** Scrapes every cinema for `date`; one broken site never fails the whole. */
export async function scrapeProgramme(date: string): Promise<CinemaResult[]> {
	const settled = await Promise.allSettled(
		cinemas.map((cinema) => cinema.scrape(date)),
	);
	const programme = buildProgramme(cinemas, settled);
	for (const cinema of programme) {
		if (cinema.error) {
			console.error(`[showtimes] ${cinema.id} ${date}: ${cinema.error}`);
		}
	}
	return programme;
}
