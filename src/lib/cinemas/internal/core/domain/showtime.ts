import type { FilmSnapshot } from "./programme.model";

type Scheduled = Pick<FilmSnapshot, "times">;

/** Shows before 05:00 close the night, so "00:30" sorts after "23:00". */
const nightOrder = (time = ""): string =>
	time < "05:00" ? `2${time}` : `1${time}`;

/** `now` is HH:MM in Milan, or null on a day other than today. */
export const hasStarted = (time: string, now: string | null): boolean =>
	now != null && nightOrder(time) <= nightOrder(now);

export const isOver = (film: Scheduled, now: string | null): boolean =>
	film.times.every((time) => hasStarted(time, now));

export const byFirstShow = (left: Scheduled, right: Scheduled): number =>
	nightOrder(left.times[0]).localeCompare(nightOrder(right.times[0]));

/** Films with a show still to come first; stable within each group. */
export const upcomingFirst = <T extends Scheduled>(
	films: T[],
	now: string | null,
): T[] =>
	[...films].sort(
		(left, right) => Number(isOver(left, now)) - Number(isOver(right, now)),
	);
