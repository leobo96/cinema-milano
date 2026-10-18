import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ProgrammeRow } from "#/lib/cinemas/internal/core/domain/programme.model";
import {
	programmeFromRow,
	programmeToRow,
} from "#/lib/cinemas/internal/core/repos/programme.serializer";

const legacyRow: ProgrammeRow = {
	date: "2026-10-18",
	scrapedAt: 1_000,
	listings: [
		{
			id: "stella",
			name: "Cineteatro Stella",
			url: "https://example.com/",
			ticketUrl: null,
			films: [
				{ title: "Heat", tags: [], cover: null, times: ["21:00"] },
				{ title: "Ran", tags: ["V.O."], cover: null, times: ["18:30"] },
			],
			notice: null,
			error: null,
		},
	],
};

describe("programmeFromRow", () => {
	it("defaults the fields a legacy cached row lacks", () => {
		const { listings } = programmeFromRow(legacyRow).snapshot;
		assert.equal(listings[0]?.neighbourhood, "");
		assert.deepEqual(
			listings[0]?.films.map((film) => film.ticketUrl),
			[null, null],
		);
	});

	it("round-trips neighbourhood and film ticketUrl", () => {
		const row: ProgrammeRow = {
			...legacyRow,
			listings: legacyRow.listings.map((listing) => ({
				...listing,
				neighbourhood: "Niguarda",
				films: listing.films.map((film) => ({
					...film,
					ticketUrl: "https://example.com/tickets",
				})),
			})),
		};
		const written = programmeToRow(programmeFromRow(row));
		assert.equal(written.listings[0]?.neighbourhood, "Niguarda");
		assert.deepEqual(
			written.listings[0]?.films.map((film) => film.ticketUrl),
			["https://example.com/tickets", "https://example.com/tickets"],
		);
	});

	it("writes the defaults for a legacy row", () => {
		const written = programmeToRow(programmeFromRow(legacyRow));
		assert.equal(written.listings[0]?.neighbourhood, "");
		assert.equal(written.listings[0]?.films[0]?.ticketUrl, null);
	});
});
