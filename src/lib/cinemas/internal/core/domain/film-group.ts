import type { ListingSnapshot } from "./programme.model";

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
