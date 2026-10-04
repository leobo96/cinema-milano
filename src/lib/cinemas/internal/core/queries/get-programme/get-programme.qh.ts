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

	/** Serves a fresh stored programme; on a miss, scrapes and stores it. */
	async handle(date: string): Promise<ProgrammeSnapshot> {
		const stored = await this.deps.repo.findById(date);
		if (stored?.isFreshAt(this.deps.clock())) return stored.snapshot;

		const programme = await this.deps.loader.load(date);
		await this.deps.repo.save(programme);
		return programme.snapshot;
	}
}
