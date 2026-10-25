import type { Redis } from "@upstash/redis";
import { ARCHIVE_TTL_MS } from "#/lib/cinemas/internal/core/constants/programme.constants";
import type { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import type { ArchivedDayRow } from "#/lib/cinemas/internal/core/domain/archived-day.model";
import type { IProgrammeArchive } from "#/lib/cinemas/internal/core/repos/programme-archive.repo";
import {
	archivedDayFromRow,
	archivedDayToRow,
} from "#/lib/cinemas/internal/core/repos/programme-archive.serializer";
import { redisFromEnv } from "./redis";

const keyFor = (date: string) => `archive:${date}`;

export class ProgrammeArchiveRedisRepo implements IProgrammeArchive {
	private readonly redis: Redis = redisFromEnv("ProgrammeArchiveRedisRepo");

	async findById(date: string): Promise<ArchivedDay | null> {
		const row = await this.redis.get<ArchivedDayRow>(keyFor(date));
		return row == null ? null : archivedDayFromRow(row);
	}

	async save(day: ArchivedDay): Promise<void> {
		const row = archivedDayToRow(day);
		await this.redis.set(keyFor(row.date), row, { px: ARCHIVE_TTL_MS });
	}
}
