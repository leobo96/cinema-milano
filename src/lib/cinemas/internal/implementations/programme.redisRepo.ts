import { Redis } from "@upstash/redis";
import { PROGRAMME_TTL_MS } from "#/lib/cinemas/internal/core/constants/programme.constants";
import type { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type { ProgrammeRow } from "#/lib/cinemas/internal/core/domain/programme.model";
import type { IProgrammeRepository } from "#/lib/cinemas/internal/core/repos/programme.repo";
import {
	programmeFromRow,
	programmeToRow,
} from "#/lib/cinemas/internal/core/repos/programme.serializer";

const keyFor = (date: string) => `programme:${date}`;

/** Upstash Redis via its REST API; the SDK JSON-encodes values on set and parses them on get. */
export class ProgrammeRedisRepo implements IProgrammeRepository {
	private readonly redis: Redis;

	constructor() {
		const url =
			process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
		const token =
			process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
		if (!url || !token) {
			throw new Error(
				"ProgrammeRedisRepo: KV_REST_API_URL and KV_REST_API_TOKEN must be set (Vercel → Storage → Upstash; locally, .env.local)",
			);
		}
		this.redis = new Redis({ url, token });
	}

	async findById(date: string): Promise<Programme | null> {
		const row = await this.redis.get<ProgrammeRow>(keyFor(date));
		return row == null ? null : programmeFromRow(row);
	}

	async save(programme: Programme): Promise<void> {
		const row = programmeToRow(programme);
		await this.redis.set(keyFor(row.date), row, { px: PROGRAMME_TTL_MS });
	}
}
