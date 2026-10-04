import { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type { CinemaSource } from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import { listingFactsFromScrape } from "#/lib/cinemas/internal/core/repos/programme.serializer";

export type ProgrammeLoaderDeps = {
	sources: CinemaSource[];
	/** Epoch ms. */
	clock: () => number;
};

export class ProgrammeLoader {
	constructor(private readonly deps: ProgrammeLoaderDeps) {}

	/** Scrapes every source for `date`; one broken site never fails the whole. */
	async load(date: string): Promise<Programme> {
		const scrapedAt = this.deps.clock();
		const settled = await Promise.allSettled(
			this.deps.sources.map((source) => source.scrape(date)),
		);
		const programme = Programme.build({
			date,
			scrapedAt,
			listings: this.deps.sources.map((source, index) =>
				listingFactsFromScrape(source, settled[index]),
			),
		});
		for (const failure of programme.failures) {
			console.error(`[showtimes] ${failure.id} ${date}: ${failure.error}`);
		}
		return programme;
	}
}
