import type { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type { IProgrammeRepository } from "#/lib/cinemas/internal/core/repos/programme.repo";

export class ProgrammeInMemoryRepo implements IProgrammeRepository {
	private readonly programmes = new Map<string, Programme>();

	async findById(date: string): Promise<Programme | null> {
		return this.programmes.get(date) ?? null;
	}

	async save(programme: Programme): Promise<void> {
		this.programmes.set(programme.snapshot.date, programme);
	}
}
