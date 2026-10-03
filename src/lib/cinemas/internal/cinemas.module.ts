import type { ProgrammeSnapshot } from "#/lib/cinemas/internal/core/domain/programme.model";

export interface CinemasModule {
	/** Every cinema's programme for `date` (YYYY-MM-DD), cached per date. */
	getProgramme(date: string): Promise<ProgrammeSnapshot>;
}
