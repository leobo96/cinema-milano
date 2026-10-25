import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filmGroupKey } from "#/lib/cinemas/internal/core/domain/film-group";
import {
	cinemaWeek,
	filmDays,
	filmFromDays,
	filmSections,
	isPartialDay,
	publishedUntil,
	type WeekDay,
	weekDays,
	weekFilms,
} from "#/lib/cinemas/internal/core/domain/film-week";
import type {
	FilmSnapshot,
	ListingSnapshot,
} from "#/lib/cinemas/internal/core/domain/programme.model";

const film = (title: string, times: string[] = ["21:00"]): FilmSnapshot => ({
	title,
	tags: [],
	cover: null,
	times,
	ticketUrl: null,
});

const listing = (
	id: string,
	films: FilmSnapshot[],
	overrides: Partial<ListingSnapshot> = {},
): ListingSnapshot => ({
	id,
	name: `Cinema ${id}`,
	url: `https://example.com/${id}`,
	neighbourhood: "",
	ticketUrl: null,
	films,
	notice: null,
	error: null,
	...overrides,
});

const day = (date: string, cinemas: ListingSnapshot[]): WeekDay => ({
	date,
	cinemas,
});

describe("filmDays", () => {
	const days = [
		day("2026-10-26", [
			listing("a", [film("Heat", ["15:00", "21:30"]), film("Ran")]),
			listing("b", [film("Heat", ["17:00"])]),
		]),
		day("2026-10-27", [listing("a", [film("Ran")])]),
		day("2026-10-28", [listing("b", [film("HEAT")])]),
	];

	it("lists the film's screenings on each day it plays, in date order", () => {
		const found = filmDays(filmGroupKey("Heat"), days);
		assert.deepEqual(
			found.map((entry) => entry.date),
			["2026-10-26", "2026-10-28"],
		);
		assert.deepEqual(
			found[0]?.screenings.map((screening) => screening.cinemaId),
			["a", "b"],
		);
		assert.deepEqual(found[0]?.screenings[0]?.times, ["15:00", "21:30"]);
	});

	it("is empty for a film that never plays", () => {
		assert.deepEqual(filmDays(filmGroupKey("Nope"), days), []);
	});
});

describe("filmFromDays", () => {
	it("builds a film with no screenings from the first day that has it", () => {
		const found = filmFromDays(filmGroupKey("Ran"), [
			day("2026-10-26", [listing("a", [film("Heat")])]),
			day("2026-10-27", [listing("a", [{ ...film("Ran"), cover: "c.jpg" }])]),
		]);
		assert.equal(found?.title, "Ran");
		assert.equal(found?.cover, "c.jpg");
		assert.deepEqual(found?.screenings, []);
	});

	it("is null when no day has the film", () => {
		assert.equal(filmFromDays("nope", [day("2026-10-26", [])]), null);
	});
});

describe("isPartialDay", () => {
	it("is partial when fewer than half of the publishing cinemas have films", () => {
		assert.equal(
			isPartialDay([
				listing("a", [film("Heat")]),
				listing("b", []),
				listing("c", []),
			]),
			true,
		);
	});

	it("is not partial at exactly half", () => {
		assert.equal(
			isPartialDay([listing("a", [film("Heat")]), listing("b", [])]),
			false,
		);
	});

	it("ignores cinemas with an error or a source limit", () => {
		assert.equal(
			isPartialDay([
				listing("a", [film("Heat")]),
				listing("b", [], { error: "boom" }),
				listing("c", [], { notice: "solo oggi" }),
			]),
			false,
		);
	});

	it("is partial when nothing is published", () => {
		assert.equal(isPartialDay([listing("a", [])]), true);
		assert.equal(isPartialDay([]), true);
	});
});

describe("publishedUntil", () => {
	const full = [listing("a", [film("Heat")]), listing("b", [film("Ran")])];
	const thin = [
		listing("a", [film("Heat")]),
		listing("b", []),
		listing("c", []),
	];

	it("names the last day that is not partial", () => {
		assert.equal(
			publishedUntil([
				day("2026-10-25", full),
				day("2026-10-26", full),
				day("2026-10-27", thin),
			]),
			"2026-10-26",
		);
	});

	it("counts today even when it looks thin", () => {
		assert.equal(
			publishedUntil([day("2026-10-25", thin), day("2026-10-26", thin)]),
			"2026-10-25",
		);
	});

	it("is null for no days", () => {
		assert.equal(publishedUntil([]), null);
	});
});

describe("filmSections", () => {
	const screening = (cinemaId: string) => ({
		cinemaId,
		cinemaName: cinemaId,
		neighbourhood: "",
		ticketUrl: null,
		scope: "cinema" as const,
		tags: [],
		times: ["21:00"],
	});

	it("puts today first and marks each cinema's first row only", () => {
		const sections = filmSections(
			[screening("a"), screening("b")],
			[{ date: "2026-10-26", screenings: [screening("b"), screening("c")] }],
		);
		assert.deepEqual(
			sections.map((section) => section.date),
			[null, "2026-10-26"],
		);
		assert.deepEqual(
			sections.flatMap((section) =>
				section.screenings.map((entry) => entry.first),
			),
			[true, true, false, true],
		);
	});

	it("skips a today with no screenings", () => {
		const sections = filmSections(
			[],
			[{ date: "2026-10-26", screenings: [screening("a")] }],
		);
		assert.deepEqual(
			sections.map((section) => section.date),
			["2026-10-26"],
		);
	});
});

describe("cinemaWeek", () => {
	const days = [
		day("2026-10-26", [
			listing("a", [film("Heat")]),
			listing("b", [film("Ran")]),
		]),
		day("2026-10-27", [listing("a", []), listing("b", [film("Ran")])]),
		day("2026-10-28", [
			listing("a", [film("Heat")]),
			listing("b", [], { notice: "Solo oggi." }),
		]),
	];

	it("lists the cinema's films on each day it has any", () => {
		const week = cinemaWeek("a", days);
		assert.deepEqual(
			week.days.map((entry) => entry.date),
			["2026-10-26", "2026-10-28"],
		);
		assert.equal(week.notice, null);
	});

	it("carries a source limit in place of the days it covers", () => {
		const week = cinemaWeek("b", days);
		assert.deepEqual(
			week.days.map((entry) => entry.date),
			["2026-10-26", "2026-10-27"],
		);
		assert.equal(week.notice, "Solo oggi.");
	});

	it("is empty for an unknown cinema", () => {
		assert.deepEqual(cinemaWeek("zzz", days), { days: [], notice: null });
	});
});

describe("weekDays", () => {
	const withFilms = [listing("a", [film("Heat")])];
	const empty = [listing("a", [])];

	it("drops trailing days with no film", () => {
		const days = [
			day("2026-10-25", withFilms),
			day("2026-10-26", withFilms),
			day("2026-10-27", empty),
			day("2026-10-28", empty),
		];
		assert.deepEqual(
			weekDays(days).map((entry) => entry.date),
			["2026-10-25", "2026-10-26"],
		);
	});

	it("keeps an empty day between two days with films", () => {
		const days = [
			day("2026-10-25", withFilms),
			day("2026-10-26", empty),
			day("2026-10-27", withFilms),
		];
		assert.equal(weekDays(days).length, 3);
	});

	it("always keeps today", () => {
		assert.deepEqual(
			weekDays([day("2026-10-25", empty), day("2026-10-26", empty)]).map(
				(entry) => entry.date,
			),
			["2026-10-25"],
		);
	});
});

describe("weekFilms", () => {
	const days = [
		day("2026-10-25", [
			listing("a", [film("Heat")]),
			listing("b", [film("Heat")]),
		]),
		day("2026-10-26", [
			listing("a", [film("Ran")]),
			listing("b", []),
			listing("c", []),
		]),
	];

	it("groups each day's films and marks a thin day as partial, never today", () => {
		const week = weekFilms(days, "");
		assert.deepEqual(
			week.map((entry) => [entry.date, entry.partial, entry.films.length]),
			[
				["2026-10-25", false, 1],
				["2026-10-26", true, 1],
			],
		);
	});

	it("keeps an empty day when not searching", () => {
		const week = weekFilms([day("2026-10-25", [listing("a", [])])], "");
		assert.equal(week.length, 1);
		assert.equal(week[0]?.films.length, 0);
	});

	it("keeps only matching films and drops days without one when searching", () => {
		const week = weekFilms(days, "ran");
		assert.deepEqual(
			week.map((entry) => entry.date),
			["2026-10-26"],
		);
		assert.equal(week[0]?.films[0]?.title, "Ran");
	});
});
