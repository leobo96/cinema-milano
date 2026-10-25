import {
	type FilmGroup,
	type FilmScreening,
	groupFilms,
	matchesQuery,
} from "./film-group";
import type { ListingSnapshot } from "./programme.model";

export type WeekDay = { date: string; cinemas: ListingSnapshot[] };

export type FilmDay = { date: string; screenings: FilmScreening[] };

const groupOnDay = (key: string, day: WeekDay): FilmGroup | undefined =>
	groupFilms(day.cinemas).find((group) => group.key === key);

/** The days, in order, on which the film plays, with its screenings. */
export const filmDays = (key: string, days: WeekDay[]): FilmDay[] =>
	days.flatMap((day) => {
		const group = groupOnDay(key, day);
		return group == null
			? []
			: [{ date: day.date, screenings: group.screenings }];
	});

/** The film as first seen on any of the days, with no screenings of its own. */
export const filmFromDays = (
	key: string,
	days: WeekDay[],
): FilmGroup | null => {
	for (const day of days) {
		const group = groupOnDay(key, day);
		if (group != null) return { ...group, screenings: [] };
	}
	return null;
};

export type FilmSection = {
	/** null is today. */
	date: string | null;
	screenings: (FilmScreening & { first: boolean })[];
};

/** Today's screenings then the coming days, skipping empty ones; `first` marks a cinema's first row, where booking is explained. */
export const filmSections = (
	today: FilmScreening[],
	coming: FilmDay[],
): FilmSection[] => {
	const seen = new Set<string>();
	return [{ date: null, screenings: today }, ...coming]
		.filter((section) => section.screenings.length > 0)
		.map((section) => ({
			date: section.date,
			screenings: section.screenings.map((screening) => {
				const first = !seen.has(screening.cinemaId);
				seen.add(screening.cinemaId);
				return { ...screening, first };
			}),
		}));
};

type CinemaFilm = ListingSnapshot["films"][number];

export type CinemaDay = { date: string; films: CinemaFilm[] };

/** A cinema's coming days; `notice` is a source limit (it publishes only today) that stands in for them. */
export type CinemaWeek = { days: CinemaDay[]; notice: string | null };

export const cinemaWeek = (cinemaId: string, days: WeekDay[]): CinemaWeek => {
	const listings = days.flatMap((day) => {
		const listing = day.cinemas.find((cinema) => cinema.id === cinemaId);
		return listing == null ? [] : [{ date: day.date, listing }];
	});
	return {
		days: listings
			.filter(({ listing }) => listing.films.length > 0)
			.map(({ date, listing }) => ({ date, films: listing.films })),
		notice:
			listings.find(({ listing }) => listing.notice != null)?.listing.notice ??
			null,
	};
};

/** The days to show: from the first through the last one that has any film. */
export const weekDays = (days: WeekDay[]): WeekDay[] => {
	const last = days.reduce(
		(acc, day, index) =>
			day.cinemas.some((cinema) => cinema.films.length > 0) ? index : acc,
		0,
	);
	return days.slice(0, last + 1);
};

export type WeekFilmsDay = {
	date: string;
	partial: boolean;
	films: FilmGroup[];
};

/** Each day with its films grouped; a search keeps only matching films and drops days with none. */
export const weekFilms = (days: WeekDay[], query: string): WeekFilmsDay[] =>
	days
		.map((day, index) => ({
			date: day.date,
			partial: index > 0 && isPartialDay(day.cinemas),
			films: groupFilms(day.cinemas).filter((film) =>
				matchesQuery(film, query),
			),
		}))
		.filter((day) => query === "" || day.films.length > 0);

/** Partial: fewer than half of the cinemas that answered have films that day. */
export const isPartialDay = (cinemas: ListingSnapshot[]): boolean => {
	const answered = cinemas.filter(
		(cinema) => cinema.error == null && cinema.notice == null,
	);
	const withFilms = answered.filter((cinema) => cinema.films.length > 0).length;
	return withFilms === 0 || withFilms * 2 < answered.length;
};

/** The last day that is not partial; `days` starts with today, which always counts. */
export const publishedUntil = (days: WeekDay[]): string | null =>
	days.filter((day, index) => index === 0 || !isPartialDay(day.cinemas)).at(-1)
		?.date ?? null;
