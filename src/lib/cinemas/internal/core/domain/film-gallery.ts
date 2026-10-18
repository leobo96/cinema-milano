import type { ListingSnapshot } from "./programme.model";

export type GalleryScreening = {
	cinemaId: string;
	cinemaName: string;
	neighbourhood: string;
	ticketUrl: string | null;
	scope: "film" | "cinema";
	tags: string[];
	times: string[];
};

export type GalleryFilm = {
	key: string;
	title: string;
	cover: string | null;
	screenings: GalleryScreening[];
};

type Group = {
	spellings: Map<string, number>;
	cover: string | null;
	screenings: GalleryScreening[];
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

export const groupFilms = (listings: ListingSnapshot[]): GalleryFilm[] => {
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
		.map(([key, group]) => ({
			key,
			title: commonSpelling(group.spellings),
			cover: group.cover,
			screenings: group.screenings,
		}))
		.sort(
			(left, right) =>
				right.screenings.length - left.screenings.length ||
				left.key.localeCompare(right.key),
		);
};

export const matchesQuery = (film: GalleryFilm, query: string): boolean =>
	filmGroupKey(film.title).includes(filmGroupKey(query));

export const cinemaCount = (film: GalleryFilm): number =>
	new Set(film.screenings.map((screening) => screening.cinemaId)).size;
