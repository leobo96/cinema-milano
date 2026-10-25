import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import { GetProgrammeQueryHandler } from "#/lib/cinemas/internal/core/queries/get-programme/get-programme.qh";

const NOW = Date.UTC(2026, 9, 25, 12, 0);
const MINUTE_MS = 60_000;
const date = "2026-10-25";

const programmeAt = (scrapedAt: number) =>
	Programme.build({ date, scrapedAt, listings: [] });

const handlerWith = ({
	stored,
	load = async () => programmeAt(NOW),
}: {
	stored: Programme | null;
	load?: () => Promise<Programme>;
}) => {
	const repo = {
		findById: mock.fn(async () => stored),
		save: mock.fn(async (_programme: Programme) => {}),
	};
	const loader = { load: mock.fn(load) };
	const tasks: Promise<void>[] = [];
	const handler = new GetProgrammeQueryHandler({
		repo,
		loader,
		clock: () => NOW,
	});
	const handle = () => handler.handle(date, (task) => tasks.push(task));
	return { handle, repo, loader, tasks };
};

describe("GetProgrammeQueryHandler", () => {
	it("serves a fresh programme without loading", async () => {
		const { handle, loader, tasks } = handlerWith({
			stored: programmeAt(NOW - 10 * MINUTE_MS),
		});
		const snapshot = await handle();
		assert.equal(snapshot.scrapedAt, NOW - 10 * MINUTE_MS);
		assert.equal(loader.load.mock.callCount(), 0);
		assert.equal(tasks.length, 0);
	});

	it("serves a stale programme at once and refreshes it in the background", async () => {
		const { handle, repo, loader, tasks } = handlerWith({
			stored: programmeAt(NOW - 50 * MINUTE_MS),
		});
		const snapshot = await handle();
		assert.equal(snapshot.scrapedAt, NOW - 50 * MINUTE_MS);
		assert.equal(tasks.length, 1);
		await tasks[0];
		assert.equal(loader.load.mock.callCount(), 1);
		assert.equal(repo.save.mock.callCount(), 1);
		assert.equal(repo.save.mock.calls[0].arguments[0].snapshot.scrapedAt, NOW);
	});

	it("treats exactly 45 minutes as stale", async () => {
		const { handle, tasks } = handlerWith({
			stored: programmeAt(NOW - 45 * MINUTE_MS),
		});
		await handle();
		assert.equal(tasks.length, 1);
	});

	it("scrapes and waits when nothing is stored", async () => {
		const { handle, repo, tasks } = handlerWith({ stored: null });
		const snapshot = await handle();
		assert.equal(snapshot.scrapedAt, NOW);
		assert.equal(repo.save.mock.callCount(), 1);
		assert.equal(tasks.length, 0);
	});

	it("a failed background refresh is logged, not thrown", async (t) => {
		const errors = t.mock.method(console, "error", () => {});
		const { handle, tasks } = handlerWith({
			stored: programmeAt(NOW - 50 * MINUTE_MS),
			load: async () => {
				throw new Error("timeout");
			},
		});
		await handle();
		await tasks[0];
		assert.deepEqual(errors.mock.calls.at(-1)?.arguments, [
			"[showtimes] background refresh 2026-10-25: timeout",
		]);
	});
});
