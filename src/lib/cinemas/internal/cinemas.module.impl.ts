import { RefreshProgrammeCommand } from "#/lib/cinemas/internal/core/commands/refresh-programme/refresh-programme.ch";
import { REFRESH_DAYS_AHEAD } from "#/lib/cinemas/internal/core/constants/programme.constants";
import { ProgrammeLoader } from "#/lib/cinemas/internal/core/loaders/programme.loader";
import { GetProgrammeQueryHandler } from "#/lib/cinemas/internal/core/queries/get-programme/get-programme.qh";
import type { IProgrammeArchive } from "#/lib/cinemas/internal/core/repos/programme-archive.repo";
import { ProgrammeRedisRepo } from "#/lib/cinemas/internal/implementations/programme.redisRepo";
import { ProgrammeArchiveRedisRepo } from "#/lib/cinemas/internal/implementations/programme-archive.redisRepo";
import { cinemaSources } from "#/lib/cinemas/internal/implementations/sources/cinema-sources";
import { addDays, todayInRome } from "#/lib/time";
import type { CinemasModule } from "./cinemas.module";

const noArchive: IProgrammeArchive = {
	findById: async () => null,
	save: async () => {},
};

/** Laptops and previews share production's store, so only production may write the permanent archive. */
export const archiveFor = (vercelEnv: string | undefined): IProgrammeArchive =>
	vercelEnv === "production" ? new ProgrammeArchiveRedisRepo() : noArchive;

/** Today plus the refresh range, starting `from` days after today. */
const datesAhead = (from: number): string[] => {
	const today = todayInRome();
	return Array.from({ length: REFRESH_DAYS_AHEAD + 1 - from }, (_, index) =>
		addDays(today, from + index),
	);
};

export function createCinemasModule(): CinemasModule {
	const repo = new ProgrammeRedisRepo();
	const loader = new ProgrammeLoader({
		sources: cinemaSources,
		clock: Date.now,
		archive: archiveFor(process.env.VERCEL_ENV),
	});
	const getProgramme = new GetProgrammeQueryHandler({
		repo,
		loader,
		clock: Date.now,
	});
	const refreshProgramme = new RefreshProgrammeCommand({ repo, loader });

	return {
		getProgramme: (date, runInBackground) =>
			getProgramme.handle(date, runInBackground),
		getUpcomingProgrammes: async (runInBackground) => {
			const settled = await Promise.allSettled(
				datesAhead(1).map((date) => getProgramme.handle(date, runInBackground)),
			);
			return settled.flatMap((result) =>
				result.status === "fulfilled" ? [result.value] : [],
			);
		},
		refreshUpcomingProgrammes: () =>
			refreshProgramme.execute({ dates: datesAhead(0) }),
	};
}
