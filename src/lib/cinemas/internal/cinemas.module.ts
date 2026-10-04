import type { ProgrammeSnapshot } from "#/lib/cinemas/internal/core/domain/programme.model";

export interface CinemasModule {
	/** Every cinema's programme for `date` (YYYY-MM-DD), served from the store when fresh. */
	getProgramme(date: string): Promise<ProgrammeSnapshot>;
	/** Re-scrapes and stores today and the next few days (server-owned range). */
	refreshUpcomingProgrammes(): Promise<void>;
}
