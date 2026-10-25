import type { FilmSnapshot } from "./programme.model";

type Scheduled = Pick<FilmSnapshot, "times">;

/** Shows before 05:00 close the night, so "00:30" sorts after "23:00". */
const nightOrder = (time = ""): string =>
	time < "05:00" ? `2${time}` : `1${time}`;

const clockTime = /^(\d{1,2})[:.](\d{2})$/;

/** Pads "9.30" to "09:30", dedupes, and orders by the night. */
export const normaliseTimes = (times: string[]): string[] =>
	[
		...new Set(
			times.map((time) => {
				const match = clockTime.exec(time.trim());
				return match ? `${match[1].padStart(2, "0")}:${match[2]}` : time;
			}),
		),
	].sort((left, right) => nightOrder(left).localeCompare(nightOrder(right)));

/** `now` is HH:MM in Milan, or null on a day other than today. */
export const hasStarted = (time: string, now: string | null): boolean =>
	now != null && nightOrder(time) <= nightOrder(now);

export const isOver = (film: Scheduled, now: string | null): boolean =>
	film.times.every((time) => hasStarted(time, now));

export const compareTimes = (left: string, right: string): number =>
	nightOrder(left).localeCompare(nightOrder(right));

export const byFirstShow = (left: Scheduled, right: Scheduled): number =>
	compareTimes(left.times[0] ?? "", right.times[0] ?? "");

/** Films with a show still to come first; stable within each group. */
export const upcomingFirst = <T extends Scheduled>(
	films: T[],
	now: string | null,
): T[] =>
	[...films].sort(
		(left, right) => Number(isOver(left, now)) - Number(isOver(right, now)),
	);

/** The film's first show that hasn't started yet, if any. */
export const nextShow = (film: Scheduled, now: string | null): string | null =>
	film.times.find((time) => !hasStarted(time, now)) ?? null;

/** The cinema's earliest unstarted screening; ties go to the first film listed. */
export const soonestScreening = <T extends Scheduled>(
	films: T[],
	now: string | null,
): { film: T; time: string } | null =>
	films.reduce<{ film: T; time: string } | null>((acc, film) => {
		const time = nextShow(film, now);
		if (time == null) return acc;
		if (acc != null && compareTimes(acc.time, time) <= 0) return acc;
		return { film, time };
	}, null);

type Listing = { films: Scheduled[]; error: string | null };

const listingRank = (listing: Listing, now: string | null): string => {
	if (listing.error) return "4";
	if (listing.films.length === 0) return "3";
	const soonest = soonestScreening(listing.films, now);
	return soonest == null ? "2" : `1${nightOrder(soonest.time)}`;
};

/** Cinemas with the soonest remaining show first; finished, empty, failed last. */
export const bySoonestShow = <T extends Listing>(
	cinemas: T[],
	now: string | null,
): T[] =>
	[...cinemas].sort((left, right) =>
		listingRank(left, now).localeCompare(listingRank(right, now)),
	);
