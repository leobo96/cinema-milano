import type { ListingSnapshot } from "./programme.model";
import { compareTimes, isOver, nextShow } from "./showtime";

export type FilmScreening = {
	cinemaId: string;
	cinemaName: string;
	neighbourhood: string;
	ticketUrl: string | null;
	scope: "film" | "cinema";
	tags: string[];
	times: string[];
};

export type FilmGroup = {
	key: string;
	title: string;
	cover: string | null;
	screenings: FilmScreening[];
};

type Group = {
	spellings: Map<string, number>;
	cover: string | null;
	screenings: FilmScreening[];
};

export const filmGroupKey = (title: string): string =>
	title
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLocaleLowerCase("it-IT")
		.replace(/[^\p{L}\p{N}]/gu, "");

const commonSpelling = (spellings: Map<string, number>): string =>
	[...spellings].reduce(
		(best, entry) => (entry[1] > best[1] ? entry : best),
		["", 0],
	)[0];

export const cinemaCount = (film: FilmGroup): number =>
	new Set(film.screenings.map((screening) => screening.cinemaId)).size;

export type FilmPlace = {
	screening: FilmScreening;
	/** The earliest show still to come, or null once every show has started. */
	time: string | null;
	/** Other cinemas that show the film. */
	others: number;
};

/** Where to catch the film first: the cinema of its earliest remaining show. */
export const filmPlace = (
	film: FilmGroup,
	now: string | null,
): FilmPlace | null => {
	const first = film.screenings[0];
	if (first == null) return null;
	const best = film.screenings.reduce<{
		screening: FilmScreening;
		time: string | null;
	}>(
		(acc, screening) => {
			const time = nextShow(screening, now);
			if (time == null) return acc;
			return acc.time == null || compareTimes(time, acc.time) < 0
				? { screening, time }
				: acc;
		},
		{ screening: first, time: null },
	);
	return { ...best, others: cinemaCount(film) - 1 };
};

export const filmTags = (film: FilmGroup): string[] => [
	...new Set(film.screenings.flatMap((screening) => screening.tags)),
];

/** True once every show of every film has started; false on a day other than today. */
export const allOver = (films: FilmGroup[], now: string | null): boolean =>
	now != null &&
	films.length > 0 &&
	films.every((film) =>
		film.screenings.every((screening) => isOver(screening, now)),
	);

export const unavailableCinemas = (listings: ListingSnapshot[]): string[] =>
	listings
		.filter((listing) => listing.error != null || listing.notice != null)
		.map((listing) => listing.name);

export const groupFilms = (listings: ListingSnapshot[]): FilmGroup[] => {
	const entries = listings.flatMap((listing) =>
		listing.films.map((film) => ({ listing, film })),
	);
	const groups = entries.reduce((acc, { listing, film }, index) => {
		const key = filmGroupKey(film.title) || `untitled-${index}`;
		const group = acc.get(key) ?? {
			spellings: new Map<string, number>(),
			cover: null,
			screenings: [],
		};
		group.spellings.set(film.title, (group.spellings.get(film.title) ?? 0) + 1);
		group.cover ??= film.cover;
		group.screenings.push({
			cinemaId: listing.id,
			cinemaName: listing.name,
			neighbourhood: listing.neighbourhood,
			ticketUrl: film.ticketUrl ?? listing.ticketUrl,
			scope: film.ticketUrl != null ? "film" : "cinema",
			tags: film.tags,
			times: film.times,
		});
		return acc.set(key, group);
	}, new Map<string, Group>());

	return [...groups]
		.map(([key, group]) => {
			const film = {
				key,
				title: commonSpelling(group.spellings),
				cover: group.cover,
				screenings: group.screenings,
			};
			return { film, cinemas: cinemaCount(film) };
		})
		.sort(
			(left, right) =>
				right.cinemas - left.cinemas ||
				left.film.key.localeCompare(right.film.key),
		)
		.map(({ film }) => film);
};

export const matchesQuery = (film: FilmGroup, query: string): boolean =>
	filmGroupKey(film.title).includes(filmGroupKey(query));
