import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	allOver,
	cinemaCount,
	filmGroupKey,
	filmPlace,
	filmTags,
	groupFilms,
	matchesQuery,
	unavailableCinemas,
} from "#/lib/cinemas/internal/core/domain/film-group";
import type {
	FilmSnapshot,
	ListingSnapshot,
} from "#/lib/cinemas/internal/core/domain/programme.model";

const film = (title: string, overrides: Partial<FilmSnapshot> = {}) => ({
	title,
	tags: [],
	cover: null,
	times: ["21:00"],
	ticketUrl: null,
	...overrides,
});

const listing = (
	id: string,
	films: FilmSnapshot[],
	overrides: Partial<ListingSnapshot> = {},
): ListingSnapshot => ({
	id,
	name: `Cinema ${id}`,
	url: `https://example.com/${id}`,
	neighbourhood: `Zona ${id}`,
	ticketUrl: null,
	films,
	notice: null,
	error: null,
	...overrides,
});

describe("filmGroupKey", () => {
	it("ignores case, accents, apostrophes and spaces", () => {
		assert.equal(filmGroupKey("L'estranea"), filmGroupKey("L’Estranea"));
		assert.equal(filmGroupKey("Primetime"), filmGroupKey("Prime Time"));
		assert.equal(filmGroupKey("Je so’ pazzo"), filmGroupKey("Je Sò Pazzo"));
	});

	it("keeps different titles apart", () => {
		assert.notEqual(filmGroupKey("Rider"), filmGroupKey("Digger"));
	});
});

describe("groupFilms", () => {
	it("merges spellings of one title across cinemas", () => {
		const films = groupFilms([
			listing("a", [film("L'estranea")]),
			listing("b", [film("L’Estranea")]),
			listing("c", [film("L'ESTRANEA")]),
		]);
		assert.equal(films.length, 1);
		assert.equal(films[0]?.screenings.length, 3);
	});

	it("shows the most common spelling, first seen on a tie", () => {
		const common = groupFilms([
			listing("a", [film("Prime Time")]),
			listing("b", [film("Primetime")]),
			listing("c", [film("Primetime")]),
		]);
		assert.equal(common[0]?.title, "Primetime");

		const tie = groupFilms([
			listing("a", [film("Prime Time")]),
			listing("b", [film("Primetime")]),
		]);
		assert.equal(tie[0]?.title, "Prime Time");
	});

	it("takes the first non-null cover", () => {
		const films = groupFilms([
			listing("a", [film("Heat", { cover: null })]),
			listing("b", [film("Heat", { cover: "https://img/b.jpg" })]),
			listing("c", [film("Heat", { cover: "https://img/c.jpg" })]),
		]);
		assert.equal(films[0]?.cover, "https://img/b.jpg");
	});

	it("keeps version tags on their own screening", () => {
		const films = groupFilms([
			listing("a", [film("Heat")]),
			listing("b", [film("Heat", { tags: ["V.O."] })]),
		]);
		const screenings = films[0]?.screenings ?? [];
		assert.deepEqual(
			screenings.find((screening) => screening.cinemaId === "b")?.tags,
			["V.O."],
		);
		assert.deepEqual(
			screenings.find((screening) => screening.cinemaId === "a")?.tags,
			[],
		);
	});

	it("orders by cinema count, not screening count", () => {
		const films = groupFilms([
			listing("a", [film("Alfa"), film("Alfa"), film("Zeta")]),
			listing("b", [film("Zeta")]),
		]);
		assert.deepEqual(
			films.map((entry) => entry.title),
			["Zeta", "Alfa"],
		);
	});

	it("orders by cinema count, then by key", () => {
		const films = groupFilms([
			listing("a", [film("Zeta"), film("Alfa"), film("Many")]),
			listing("b", [film("Many")]),
		]);
		assert.deepEqual(
			films.map((entry) => entry.title),
			["Many", "Alfa", "Zeta"],
		);
	});

	it("never merges titles whose key is empty", () => {
		const films = groupFilms([
			listing("a", [film("!!!")]),
			listing("b", [film("???")]),
		]);
		assert.equal(films.length, 2);
	});

	it("skips listings without films", () => {
		const films = groupFilms([
			listing("a", [], { error: "boom" }),
			listing("b", [], { notice: "Solo oggi" }),
		]);
		assert.deepEqual(films, []);
	});

	it("prefers the film's ticket link, then the cinema's, then none", () => {
		const films = groupFilms([
			listing("a", [film("Heat", { ticketUrl: "https://t/film" })], {
				ticketUrl: "https://t/cinema-a",
			}),
			listing("b", [film("Heat")], { ticketUrl: "https://t/cinema-b" }),
			listing("c", [film("Heat")]),
		]);
		const [first, second, third] = films[0]?.screenings ?? [];
		assert.deepEqual(
			[first?.ticketUrl, first?.scope],
			["https://t/film", "film"],
		);
		assert.deepEqual(
			[second?.ticketUrl, second?.scope],
			["https://t/cinema-b", "cinema"],
		);
		assert.deepEqual([third?.ticketUrl, third?.scope], [null, "cinema"]);
	});

	it("carries cinema identity and times onto the screening", () => {
		const films = groupFilms([
			listing("a", [film("Heat", { times: ["18:00", "21:00"] })]),
		]);
		assert.deepEqual(films[0]?.screenings[0], {
			cinemaId: "a",
			cinemaName: "Cinema a",
			neighbourhood: "Zona a",
			ticketUrl: null,
			scope: "cinema",
			tags: [],
			times: ["18:00", "21:00"],
		});
	});
});

describe("matchesQuery", () => {
	const [estranea] = groupFilms([listing("a", [film("L'estranea")])]);

	it("matches ignoring accents and case", () => {
		assert.ok(estranea);
		assert.equal(matchesQuery(estranea, "estraneà"), true);
	});

	it("matches an empty query", () => {
		assert.ok(estranea);
		assert.equal(matchesQuery(estranea, ""), true);
	});

	it("rejects an unrelated query", () => {
		assert.ok(estranea);
		assert.equal(matchesQuery(estranea, "zzz"), false);
	});
});

describe("cinemaCount", () => {
	it("counts distinct cinemas, not screenings", () => {
		const [rider] = groupFilms([
			listing("a", [film("Rider"), film("Rider", { tags: ["V.O."] })]),
			listing("b", [film("Rider")]),
		]);
		assert.ok(rider);
		assert.equal(rider.screenings.length, 3);
		assert.equal(cinemaCount(rider), 2);
	});
});

describe("unavailableCinemas", () => {
	it("names the listings with an error or a notice", () => {
		const names = unavailableCinemas([
			listing("a", [film("Heat")]),
			listing("b", [], { error: "boom" }),
			listing("c", [], { notice: "Solo oggi" }),
		]);
		assert.deepEqual(names, ["Cinema b", "Cinema c"]);
	});
});

describe("filmPlace", () => {
	const group = (...screenings: [string, string[]][]) =>
		groupFilms(
			screenings.map(([id, times]) => listing(id, [film("Heat", { times })])),
		)[0];

	it("names the cinema of the earliest show still to come, and counts the others", () => {
		const place = filmPlace(
			group(["a", ["21:30"]], ["b", ["19:25", "22:00"]], ["c", ["20:00"]]),
			"18:00",
		);
		assert.equal(place?.screening.cinemaId, "b");
		assert.equal(place?.time, "19:25");
		assert.equal(place?.others, 2);
	});

	it("skips shows that have started", () => {
		const place = filmPlace(
			group(["a", ["15:00", "21:30"]], ["b", ["19:25"]]),
			"19:00",
		);
		assert.equal(place?.screening.cinemaId, "b");
		assert.equal(place?.time, "19:25");
	});

	it("has no others when one cinema shows it", () => {
		const place = filmPlace(group(["a", ["19:25", "21:30"]]), "18:00");
		assert.equal(place?.others, 0);
	});

	it("falls back to the first cinema with no time once everything has started", () => {
		const place = filmPlace(group(["a", ["15:00"]], ["b", ["16:00"]]), "23:00");
		assert.equal(place?.screening.cinemaId, "a");
		assert.equal(place?.time, null);
		assert.equal(place?.others, 1);
	});

	it("uses the earliest show of the day when it is not today", () => {
		const place = filmPlace(group(["a", ["21:30"]], ["b", ["15:00"]]), null);
		assert.equal(place?.screening.cinemaId, "b");
		assert.equal(place?.time, "15:00");
	});

	it("orders after-midnight shows last", () => {
		const place = filmPlace(group(["a", ["00:30"]], ["b", ["23:00"]]), "22:00");
		assert.equal(place?.screening.cinemaId, "b");
	});
});

describe("allOver", () => {
	const films = groupFilms([
		listing("a", [film("Heat", { times: ["15:00"] })]),
		listing("b", [
			film("Heat", { times: ["19:00"] }),
			film("Ran", { times: ["16:00"] }),
		]),
	]);

	it("is false while a show is still to come", () => {
		assert.equal(allOver(films, "18:00"), false);
	});

	it("is true once every show has started", () => {
		assert.equal(allOver(films, "19:30"), true);
	});

	it("is false on another day and for no films", () => {
		assert.equal(allOver(films, null), false);
		assert.equal(allOver([], "23:00"), false);
	});
});

describe("filmTags", () => {
	it("lists each version tag once across cinemas", () => {
		const [group] = groupFilms([
			listing("a", [film("Heat", { tags: ["V.O."] })]),
			listing("b", [film("Heat", { tags: ["V.O."] })]),
			listing("c", [film("Heat")]),
		]);
		assert.deepEqual(group ? filmTags(group) : null, ["V.O."]);
	});
});
