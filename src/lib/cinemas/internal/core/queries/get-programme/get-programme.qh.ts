import type { ProgrammeSnapshot } from "#/lib/cinemas/internal/core/domain/programme.model";
import type { ProgrammeLoader } from "#/lib/cinemas/internal/core/loaders/programme.loader";
import type { IProgrammeRepository } from "#/lib/cinemas/internal/core/repos/programme.repo";

export type GetProgrammeQueryHandlerDeps = {
	repo: IProgrammeRepository;
	loader: Pick<ProgrammeLoader, "load">;
	/** Epoch ms. */
	clock: () => number;
};

export class GetProgrammeQueryHandler {
	constructor(private readonly deps: GetProgrammeQueryHandlerDeps) {}

	/** Serves the stored programme, refreshing a stale one in the background; on a miss, scrapes and stores it. */
	async handle(
		date: string,
		runInBackground: (task: Promise<void>) => void,
	): Promise<ProgrammeSnapshot> {
		const stored = await this.deps.repo.findById(date);
		if (stored != null) {
			if (!stored.isFreshAt(this.deps.clock())) {
				runInBackground(this.refresh(date));
			}
			return stored.snapshot;
		}

		const programme = await this.deps.loader.load(date);
		await this.deps.repo.save(programme);
		return programme.snapshot;
	}

	private async refresh(date: string): Promise<void> {
		try {
			await this.deps.repo.save(await this.deps.loader.load(date));
		} catch (error) {
			console.error(
				`[showtimes] background refresh ${date}: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
	}
}
