import type {
	ArchivedDaySnapshot,
	ArchiveScrape,
	Screening,
} from "./archived-day.model";
import { cleanTitle, normalCaseTitles } from "./film-title";
import type { FilmFacts, ListingFacts } from "./programme.model";
import { normaliseTimes } from "./showtime";

type ArchivedCinema = ArchivedDaySnapshot["cinemas"][number];
type ArchivedFilm = ArchivedCinema["films"][number];

const emptyCinema = (id: string): ArchivedCinema => ({
	id,
	attempts: 0,
	successes: 0,
	notice: null,
	lastError: null,
	films: [],
});

const mergeFilm = (
	stored: ArchivedFilm | undefined,
	facts: FilmFacts,
	onTheDay: boolean,
): ArchivedFilm => {
	const seen = onTheDay ? facts.times : [];
	const announced = onTheDay ? [] : facts.times;
	const times = normaliseTimes([...(stored?.times ?? []), ...seen]);
	return {
		title: stored?.title ?? facts.title.trim(),
		cover: stored?.cover ?? facts.cover,
		times,
		announcedTimes: normaliseTimes([
			...(stored?.announcedTimes ?? []),
			...announced,
		]).filter((time) => !times.includes(time)),
	};
};

const mergeFilms = (
	stored: ArchivedFilm[],
	incoming: FilmFacts[],
	onTheDay: boolean,
): ArchivedFilm[] => [
	...incoming
		.reduce(
			(acc, facts) => {
				const title = facts.title.trim();
				acc.set(title, mergeFilm(acc.get(title), facts, onTheDay));
				return acc;
			},
			new Map(stored.map((film) => [film.title, film])),
		)
		.values(),
];

const mergeCinema = (
	stored: ArchivedCinema,
	{ outcome }: ListingFacts,
	onTheDay: boolean,
): ArchivedCinema => {
	const attempted = { ...stored, attempts: stored.attempts + 1 };
	switch (outcome.kind) {
		case "films":
			return {
				...attempted,
				successes: stored.successes + 1,
				films: mergeFilms(stored.films, outcome.films, onTheDay),
			};
		case "limit":
			return { ...attempted, notice: outcome.notice };
		case "error":
			return { ...attempted, lastError: outcome.error };
		default: {
			const unreachable: never = outcome;
			throw new Error(
				`Unknown listing outcome: ${JSON.stringify(unreachable)}`,
			);
		}
	}
};

/** Everything ever scraped for one date, merged; nothing is removed. */
export class ArchivedDay {
	constructor(private readonly state: ArchivedDaySnapshot) {}

	static first(scrape: ArchiveScrape): ArchivedDay {
		return new ArchivedDay({
			date: scrape.date,
			firstScrapedAt: scrape.scrapedAt,
			lastScrapedAt: scrape.scrapedAt,
			cinemas: [],
		}).record(scrape);
	}

	record(scrape: ArchiveScrape): ArchivedDay {
		const { date, firstScrapedAt, lastScrapedAt, cinemas } = this.snapshot;
		if (scrape.date !== date) {
			throw new Error(`ArchivedDay ${date}: got a scrape of ${scrape.date}`);
		}
		const merged = scrape.listings.reduce(
			(acc, listing) => {
				const stored = acc.get(listing.id) ?? emptyCinema(listing.id);
				acc.set(listing.id, mergeCinema(stored, listing, scrape.onTheDay));
				return acc;
			},
			new Map(cinemas.map((cinema) => [cinema.id, cinema])),
		);
		return new ArchivedDay({
			date,
			firstScrapedAt: Math.min(firstScrapedAt, scrape.scrapedAt),
			lastScrapedAt: Math.max(lastScrapedAt, scrape.scrapedAt),
			cinemas: [...merged.values()],
		});
	}

	get snapshot(): ArchivedDaySnapshot {
		return this.state;
	}

	/** One entry per time, titles cleaned and re-cased as `Programme.build` would. */
	get screenings(): Screening[] {
		const { date, cinemas } = this.snapshot;
		const known = normalCaseTitles(
			cinemas.flatMap((cinema) => cinema.films.map((film) => film.title)),
		);
		return cinemas.flatMap((cinema) =>
			cinema.films.flatMap((film) => {
				const { title, tags } = cleanTitle(film.title, known);
				const screening = (
					time: string | null,
					announcedOnly: boolean,
				): Screening => ({
					date,
					cinemaId: cinema.id,
					titleRaw: film.title,
					title,
					tags,
					time,
					announcedOnly,
				});
				if (film.times.length === 0 && film.announcedTimes.length === 0) {
					return [screening(null, false)];
				}
				return [
					...film.times.map((time) => screening(time, false)),
					...film.announcedTimes.map((time) => screening(time, true)),
				];
			}),
		);
	}
}
