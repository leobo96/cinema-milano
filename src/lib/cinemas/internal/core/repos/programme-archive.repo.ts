import type { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";

export interface IProgrammeArchive {
	/** `date` is YYYY-MM-DD, the archived day's identity. */
	findById(date: string): Promise<ArchivedDay | null>;
	save(day: ArchivedDay): Promise<void>;
}
