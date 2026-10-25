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

const MINUTES_PER_DAY = 24 * 60;

const nightMinutes = (time: string): number => {
	const [hours, minutes] = time.split(":").map(Number);
	const total = hours * 60 + minutes;
	return time < "05:00" ? total + MINUTES_PER_DAY : total;
};

/** Minutes from `now` until `time`, both HH:MM on the same cinema night. */
export const minutesUntil = (time: string, now: string): number =>
	nightMinutes(time) - nightMinutes(now);

/** A showtime's state; `next` is the cinema's soonest show if it is this film's. */
export type ShowStatus = "started" | "next" | "later";

/** How close a show must be for the page to count down to it. */
export const SOON_MINUTES = 60;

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

export const showStatus = (
	time: string,
	now: string | null,
	next: string | null,
): ShowStatus =>
	hasStarted(time, now) ? "started" : time === next ? "next" : "later";

/** Minutes until `time` when it starts within SOON_MINUTES, otherwise null. */
export const countdown = (time: string, now: string | null): number | null => {
	if (now == null) return null;
	const minutes = minutesUntil(time, now);
	return minutes >= 0 && minutes <= SOON_MINUTES ? minutes : null;
};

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

/** The screening to highlight as next; only today has one. */
export const nextScreening = <T extends Scheduled>(
	films: T[],
	now: string | null,
): { film: T; time: string } | null =>
	now == null ? null : soonestScreening(films, now);
