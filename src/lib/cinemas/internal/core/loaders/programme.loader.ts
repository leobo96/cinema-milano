import { REFRESH_DAYS_AHEAD } from "#/lib/cinemas/internal/core/constants/programme.constants";
import { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type { ListingFacts } from "#/lib/cinemas/internal/core/domain/programme.model";
import type { CinemaSource } from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import { listingFactsFromScrape } from "#/lib/cinemas/internal/core/repos/programme.serializer";
import type { IProgrammeArchive } from "#/lib/cinemas/internal/core/repos/programme-archive.repo";
import { addDays, dateInRome } from "#/lib/time";

export type ProgrammeLoaderDeps = {
	sources: CinemaSource[];
	/** Epoch ms. */
	clock: () => number;
	archive: Pick<IProgrammeArchive, "findById" | "save">;
};

export class ProgrammeLoader {
	constructor(private readonly deps: ProgrammeLoaderDeps) {}

	/** Scrapes every source for `date`; one broken site never fails the whole. */
	async load(date: string): Promise<Programme> {
		const scrapedAt = this.deps.clock();
		const settled = await Promise.allSettled(
			this.deps.sources.map((source) => source.scrape(date)),
		);
		const listings = this.deps.sources.map((source, index) =>
			listingFactsFromScrape(source, settled[index]),
		);
		const programme = Programme.build({ date, scrapedAt, listings });
		for (const failure of programme.failures) {
			console.error(`[showtimes] ${failure.id} ${date}: ${failure.error}`);
		}
		await this.archive(date, scrapedAt, listings);
		return programme;
	}

	/** Best effort: an archive failure is logged, never thrown, and a row that fails to read is never overwritten. */
	private async archive(
		date: string,
		scrapedAt: number,
		listings: ListingFacts[],
	): Promise<void> {
		const today = dateInRome(scrapedAt);
		if (date < today || date > addDays(today, REFRESH_DAYS_AHEAD)) return;
		try {
			const scrape = { date, scrapedAt, onTheDay: date === today, listings };
			// shortcut: concurrent merges of one date can drop one; upgrade to a Postgres upsert or a Lua script if it shows up
			const stored = await this.deps.archive.findById(date);
			await this.deps.archive.save(
				stored == null ? ArchivedDay.first(scrape) : stored.record(scrape),
			);
		} catch (error) {
			console.error(
				`[archive] ${date}: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
	}
}
