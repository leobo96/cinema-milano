import type { ProgrammeLoader } from "#/lib/cinemas/internal/core/loaders/programme.loader";
import type { IProgrammeRepository } from "#/lib/cinemas/internal/core/repos/programme.repo";

export type RefreshProgrammeCommandDeps = {
	repo: IProgrammeRepository;
	loader: Pick<ProgrammeLoader, "load">;
};

export class RefreshProgrammeCommand {
	constructor(private readonly deps: RefreshProgrammeCommandDeps) {}

	/** Scrapes and stores each date's programme, replacing what was stored. */
	async execute(input: { dates: string[] }): Promise<void> {
		await Promise.all(
			input.dates.map(async (date) =>
				this.deps.repo.save(await this.deps.loader.load(date)),
			),
		);
	}
}
