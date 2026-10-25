import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import type { ArchiveScrape } from "#/lib/cinemas/internal/core/domain/archived-day.model";
import type {
	FilmFacts,
	ListingFacts,
	ListingOutcome,
} from "#/lib/cinemas/internal/core/domain/programme.model";

const DATE = "2026-10-25";

const film = (
	title: string,
	times: string[],
	cover: string | null = null,
): FilmFacts => ({ title, cover, times, ticketUrl: null });

const listing = (id: string, outcome: ListingOutcome): ListingFacts => ({
	id,
	name: id,
	url: "https://example.com/",
	neighbourhood: "",
	ticketUrl: null,
	outcome,
});

const films = (id: string, ...rows: FilmFacts[]) =>
	listing(id, { kind: "films", films: rows });

const scrape = (
	listings: ListingFacts[],
	{ onTheDay = true, scrapedAt = 1_000 } = {},
): ArchiveScrape => ({ date: DATE, scrapedAt, onTheDay, listings });

const archive = (...scrapes: ArchiveScrape[]) => {
	const [first, ...rest] = scrapes;
	return rest.reduce((day, next) => day.record(next), ArchivedDay.first(first));
};

const cinemaOf = (day: ArchivedDay, id: string) => {
	const cinema = day.snapshot.cinemas.find((entry) => entry.id === id);
	assert.ok(cinema, `no cinema ${id}`);
	return cinema;
};

const filmOf = (day: ArchivedDay, id: string, title: string) => {
	const match = cinemaOf(day, id).films.find((entry) => entry.title === title);
	assert.ok(match, `no film ${title}`);
	return match;
};

describe("ArchivedDay", () => {
	it("unions films and times across scrapes", () => {
		const day = archive(
			scrape([films("arlecchino", film("Heat", ["21:00"]))]),
			scrape([
				films("arlecchino", film("Heat", ["18:30"]), film("Ran", ["20:00"])),
			]),
		);
		assert.deepEqual(filmOf(day, "arlecchino", "Heat").times, [
			"18:30",
			"21:00",
		]);
		assert.deepEqual(filmOf(day, "arlecchino", "Ran").times, ["20:00"]);
	});

	it("an error or limit outcome removes nothing", () => {
		const day = archive(
			scrape([films("orfeo", film("Heat", ["21:00"]))]),
			scrape([listing("orfeo", { kind: "error", error: "timeout" })]),
			scrape([listing("orfeo", { kind: "limit", notice: "Solo oggi" })]),
		);
		const cinema = cinemaOf(day, "orfeo");
		assert.deepEqual(cinema.films, [
			{ title: "Heat", cover: null, times: ["21:00"], announcedTimes: [] },
		]);
		assert.equal(cinema.attempts, 3);
		assert.equal(cinema.successes, 1);
		assert.equal(cinema.lastError, "timeout");
		assert.equal(cinema.notice, "Solo oggi");
	});

	it("a cinema that only ever errors is still recorded", () => {
		const day = archive(
			scrape([listing("ducale", { kind: "error", error: "timeout" })]),
			scrape([listing("ducale", { kind: "error", error: "502" })]),
		);
		assert.deepEqual(cinemaOf(day, "ducale"), {
			id: "ducale",
			attempts: 2,
			successes: 0,
			notice: null,
			lastError: "502",
			films: [],
		});
	});

	it("an empty film list counts as a success", () => {
		const day = archive(scrape([films("asteria")]));
		assert.equal(cinemaOf(day, "asteria").successes, 1);
		assert.deepEqual(cinemaOf(day, "asteria").films, []);
	});

	it("matches films by trimmed raw title", () => {
		const day = archive(
			scrape([films("eliseo", film("HEAT ", ["21:00"]))]),
			scrape([films("eliseo", film("HEAT", ["21:00"]))]),
		);
		assert.deepEqual(
			cinemaOf(day, "eliseo").films.map((entry) => entry.title),
			["HEAT"],
		);
	});

	it("moves a time from announcedTimes to times when seen on the day", () => {
		const day = archive(
			scrape([films("arlecchino", film("Heat", ["10:30", "21:00"]))], {
				onTheDay: false,
			}),
			scrape([films("arlecchino", film("Heat", ["21:00"]))]),
		);
		const heat = filmOf(day, "arlecchino", "Heat");
		assert.deepEqual(heat.times, ["21:00"]);
		assert.deepEqual(heat.announcedTimes, ["10:30"]);
	});

	it("never announces a time already seen on the day", () => {
		const day = archive(
			scrape([films("arlecchino", film("Heat", ["21:00"]))]),
			scrape([films("arlecchino", film("Heat", ["21:00"]))], {
				onTheDay: false,
			}),
		);
		assert.deepEqual(filmOf(day, "arlecchino", "Heat").announcedTimes, []);
	});

	it("normalises times before the union", () => {
		const day = archive(
			scrape([films("stella", film("Heat", ["9.30"]))]),
			scrape([films("stella", film("Heat", ["09:30"]))]),
		);
		assert.deepEqual(filmOf(day, "stella", "Heat").times, ["09:30"]);
	});

	it("keeps the first non-null cover", () => {
		const day = archive(
			scrape([films("stella", film("Heat", [], null))]),
			scrape([films("stella", film("Heat", [], "a.jpg"))]),
			scrape([films("stella", film("Heat", [], "b.jpg"))]),
		);
		assert.equal(filmOf(day, "stella", "Heat").cover, "a.jpg");
	});

	it("tracks first and last scrapedAt", () => {
		const day = archive(
			scrape([films("stella")], { scrapedAt: 2_000 }),
			scrape([films("stella")], { scrapedAt: 1_000 }),
		);
		assert.equal(day.snapshot.firstScrapedAt, 1_000);
		assert.equal(day.snapshot.lastScrapedAt, 2_000);
	});

	it("rejects a scrape of another date", () => {
		const day = archive(scrape([films("stella")]));
		assert.throws(() =>
			day.record({ ...scrape([films("stella")]), date: "2026-10-26" }),
		);
	});

	it("lists screenings with cleaned titles re-cased across cinemas", () => {
		const day = archive(
			scrape(
				[
					films("eliseo", film("MIO ZIO JENS", ["10:30"])),
					films("stella", film("Mio zio Jens", []), film("Ran", ["20:00"])),
				],
				{ onTheDay: false },
			),
			scrape([films("eliseo", film("MIO ZIO JENS", ["21:00"]))]),
		);
		assert.deepEqual(day.screenings, [
			{
				date: DATE,
				cinemaId: "eliseo",
				titleRaw: "MIO ZIO JENS",
				title: "Mio zio Jens",
				tags: [],
				time: "21:00",
				announcedOnly: false,
			},
			{
				date: DATE,
				cinemaId: "eliseo",
				titleRaw: "MIO ZIO JENS",
				title: "Mio zio Jens",
				tags: [],
				time: "10:30",
				announcedOnly: true,
			},
			{
				date: DATE,
				cinemaId: "stella",
				titleRaw: "Mio zio Jens",
				title: "Mio zio Jens",
				tags: [],
				time: null,
				announcedOnly: false,
			},
			{
				date: DATE,
				cinemaId: "stella",
				titleRaw: "Ran",
				title: "Ran",
				tags: [],
				time: "20:00",
				announcedOnly: true,
			},
		]);
	});
});
