import { GetProgrammeQueryHandler } from "#/lib/cinemas/internal/core/queries/get-programme/get-programme.qh";
import { ProgrammeInMemoryRepo } from "#/lib/cinemas/internal/implementations/programme.inMemoryRepo";
import { cinemaSources } from "#/lib/cinemas/internal/implementations/sources/cinema-sources";
import type { CinemasModule } from "./cinemas.module";

export function createCinemasModule(): CinemasModule {
	const getProgramme = new GetProgrammeQueryHandler({
		repo: new ProgrammeInMemoryRepo(),
		sources: cinemaSources,
		clock: Date.now,
	});
	return { getProgramme: (date) => getProgramme.handle(date) };
}
