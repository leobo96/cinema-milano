import type { Redis } from "@upstash/redis";
import { PROGRAMME_KEEP_MS } from "#/lib/cinemas/internal/core/constants/programme.constants";
import type { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type { ProgrammeRow } from "#/lib/cinemas/internal/core/domain/programme.model";
import type { IProgrammeRepository } from "#/lib/cinemas/internal/core/repos/programme.repo";
import {
	programmeFromRow,
	programmeToRow,
} from "#/lib/cinemas/internal/core/repos/programme.serializer";
import { redisFromEnv } from "./redis";

const keyFor = (date: string) => `programme:${date}`;

export class ProgrammeRedisRepo implements IProgrammeRepository {
	private readonly redis: Redis = redisFromEnv("ProgrammeRedisRepo");

	async findById(date: string): Promise<Programme | null> {
		const row = await this.redis.get<ProgrammeRow>(keyFor(date));
		return row == null ? null : programmeFromRow(row);
	}

	async save(programme: Programme): Promise<void> {
		const row = programmeToRow(programme);
		await this.redis.set(keyFor(row.date), row, { px: PROGRAMME_KEEP_MS });
	}
}
