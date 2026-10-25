import type { ProgrammeSnapshot } from "#/lib/cinemas/internal/core/domain/programme.model";

export interface CinemasModule {
	/** Every cinema's programme for `date` (YYYY-MM-DD); a stale stored one is served while `runInBackground` refreshes it. */
	getProgramme(
		date: string,
		runInBackground: (task: Promise<void>) => void,
	): Promise<ProgrammeSnapshot>;
	/** The programmes of the days after today, up to the refresh range; a day whose read fails is left out. */
	getUpcomingProgrammes(
		runInBackground: (task: Promise<void>) => void,
	): Promise<ProgrammeSnapshot[]>;
	/** Re-scrapes and stores today and the next few days (server-owned range). */
	refreshUpcomingProgrammes(): Promise<void>;
}
