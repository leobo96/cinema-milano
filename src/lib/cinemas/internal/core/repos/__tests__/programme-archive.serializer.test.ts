import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import {
	archivedDayFromRow,
	archivedDayToRow,
} from "#/lib/cinemas/internal/core/repos/programme-archive.serializer";

const source = {
	name: "",
	url: "https://example.com/",
	neighbourhood: "",
	ticketUrl: null,
};

describe("programme archive serializer", () => {
	it("round-trips an archived day through its row", () => {
		const day = ArchivedDay.first({
			date: "2026-10-25",
			scrapedAt: 1_000,
			onTheDay: false,
			listings: [
				{
					...source,
					id: "arlecchino",
					outcome: {
						kind: "films",
						films: [
							{
								title: "Heat",
								cover: "a.jpg",
								times: ["10:30", "21:00"],
								ticketUrl: null,
							},
						],
					},
				},
				{
					...source,
					id: "ducale",
					outcome: { kind: "error", error: "timeout" },
				},
			],
		}).record({
			date: "2026-10-25",
			scrapedAt: 2_000,
			onTheDay: true,
			listings: [
				{
					...source,
					id: "arlecchino",
					outcome: {
						kind: "films",
						films: [
							{ title: "Heat", cover: null, times: ["21:00"], ticketUrl: null },
						],
					},
				},
			],
		});

		assert.deepEqual(
			archivedDayFromRow(archivedDayToRow(day)).snapshot,
			day.snapshot,
		);
	});
});
