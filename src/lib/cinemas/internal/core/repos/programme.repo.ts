import type { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";

export interface IProgrammeRepository {
	/** `date` is YYYY-MM-DD, the programme's identity. */
	findById(date: string): Promise<Programme | null>;
	save(programme: Programme): Promise<void>;
}
