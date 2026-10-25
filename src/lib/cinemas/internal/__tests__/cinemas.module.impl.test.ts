import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { archiveFor } from "#/lib/cinemas/internal/cinemas.module.impl";
import { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import { ProgrammeArchiveRedisRepo } from "#/lib/cinemas/internal/implementations/programme-archive.redisRepo";

describe("archiveFor", () => {
	it("writes the real archive in production", (t) => {
		for (const key of ["KV_REST_API_URL", "KV_REST_API_TOKEN"]) {
			const previous = process.env[key];
			process.env[key] = "https://example.com";
			t.after(() => {
				if (previous == null) delete process.env[key];
				else process.env[key] = previous;
			});
		}
		assert.ok(archiveFor("production") instanceof ProgrammeArchiveRedisRepo);
	});

	for (const env of ["preview", "development", undefined]) {
		it(`never touches the store in ${env ?? "a local run"}`, async () => {
			const archive = archiveFor(env);
			assert.ok(!(archive instanceof ProgrammeArchiveRedisRepo));
			assert.equal(await archive.findById("2026-10-25"), null);
			await archive.save(
				ArchivedDay.first({
					date: "2026-10-25",
					scrapedAt: 0,
					onTheDay: true,
					listings: [],
				}),
			);
		});
	}
});
