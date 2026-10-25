import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import { ProgrammeLoader } from "#/lib/cinemas/internal/core/loaders/programme.loader";
import type { CinemaSource } from "#/lib/cinemas/internal/core/repos/cinema-source.port";

const NOON_UTC = Date.UTC(2026, 9, 25, 12, 0);

const stella: CinemaSource = {
	id: "stella",
	name: "Cineteatro Stella",
	url: "https://example.com/",
	neighbourhood: "",
	ticketUrl: null,
	scrape: async () => [{ title: "Heat", cover: null, times: ["21:00"] }],
};

const loaderWith = (
	archive: {
		findById?: (date: string) => Promise<ArchivedDay | null>;
		save?: (day: ArchivedDay) => Promise<void>;
	} = {},
	now = NOON_UTC,
) => {
	const findById = mock.fn(archive.findById ?? (async () => null));
	const save = mock.fn(archive.save ?? (async () => {}));
	const loader = new ProgrammeLoader({
		sources: [stella],
		clock: () => now,
		archive: { findById, save },
	});
	return { loader, findById, save };
};

const savedDay = (save: ReturnType<typeof loaderWith>["save"]) => {
	assert.equal(save.mock.callCount(), 1);
	const [day] = save.mock.calls[0].arguments;
	return day.snapshot;
};

describe("ProgrammeLoader archive", () => {
	it("archives today's scrape as on the day", async () => {
		const { loader, save } = loaderWith();
		await loader.load("2026-10-25");
		const [cinema] = savedDay(save).cinemas;
		assert.deepEqual(cinema.films[0].times, ["21:00"]);
		assert.deepEqual(cinema.films[0].announcedTimes, []);
	});

	it("archives a days-ahead scrape as announced", async () => {
		const { loader, save } = loaderWith();
		await loader.load("2026-10-27");
		const [cinema] = savedDay(save).cinemas;
		assert.deepEqual(cinema.films[0].times, []);
		assert.deepEqual(cinema.films[0].announcedTimes, ["21:00"]);
	});

	it("merges into the stored day", async () => {
		const stored = ArchivedDay.first({
			date: "2026-10-25",
			scrapedAt: 1_000,
			onTheDay: true,
			listings: [
				{
					id: "stella",
					name: "",
					url: "",
					neighbourhood: "",
					ticketUrl: null,
					outcome: { kind: "error", error: "timeout" },
				},
			],
		});
		const { loader, save } = loaderWith({ findById: async () => stored });
		await loader.load("2026-10-25");
		assert.equal(savedDay(save).cinemas[0].attempts, 2);
	});

	it("skips dates outside today…today+6", async () => {
		const { loader, findById, save } = loaderWith();
		await loader.load("2026-11-01");
		await loader.load("2026-10-24");
		assert.equal(findById.mock.callCount(), 0);
		assert.equal(save.mock.callCount(), 0);
	});

	it("uses the Rome date just after midnight", async () => {
		const { loader, save } = loaderWith({}, Date.UTC(2026, 9, 25, 23, 30));
		await loader.load("2026-10-25");
		assert.equal(save.mock.callCount(), 0);
		await loader.load("2026-10-26");
		assert.deepEqual(savedDay(save).cinemas[0].films[0].times, ["21:00"]);
	});

	it("a failed archive write never fails the load", async (t) => {
		const errors = t.mock.method(console, "error", () => {});
		const { loader } = loaderWith({
			save: async () => {
				throw new Error("OOM command not allowed");
			},
		});
		const programme = await loader.load("2026-10-25");
		assert.equal(programme.snapshot.date, "2026-10-25");
		assert.deepEqual(errors.mock.calls.at(-1)?.arguments, [
			"[archive] 2026-10-25: OOM command not allowed",
		]);
	});

	it("an unreadable stored day is not overwritten", async (t) => {
		t.mock.method(console, "error", () => {});
		const { loader, save } = loaderWith({
			findById: async () => {
				throw new TypeError("row.cinemas is undefined");
			},
		});
		await loader.load("2026-10-25");
		assert.equal(save.mock.callCount(), 0);
	});
});
