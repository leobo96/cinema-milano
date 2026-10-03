import { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type { ProgrammeSnapshot } from "#/lib/cinemas/internal/core/domain/programme.model";
import type { CinemaSource } from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import type { IProgrammeRepository } from "#/lib/cinemas/internal/core/repos/programme.repo";
import { listingFactsFromScrape } from "#/lib/cinemas/internal/core/repos/programme.serializer";

export type GetProgrammeQueryHandlerDeps = {
	repo: IProgrammeRepository;
	sources: CinemaSource[];
	/** Epoch ms. */
	clock: () => number;
};

export class GetProgrammeQueryHandler {
	constructor(private readonly deps: GetProgrammeQueryHandlerDeps) {}

	/** Serves a fresh cached programme, else scrapes every source for `date`. */
	async handle(date: string): Promise<ProgrammeSnapshot> {
		const cached = await this.deps.repo.findById(date);
		if (cached?.isFreshAt(this.deps.clock())) return cached.snapshot;

		const scrapedAt = this.deps.clock();
		// One broken site must not take down the page.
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
		await this.deps.repo.save(programme);
		return programme.snapshot;
	}
}
