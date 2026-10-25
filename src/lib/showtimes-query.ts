import { queryOptions } from "@tanstack/react-query";
import { getShowtimes, getUpcoming } from "#/server/showtimes";

// Long enough that hydration doesn't refetch; a visitor back after a while gets fresh times.
const SHOWTIMES_STALE_MS = 5 * 60_000;

export function showtimesQuery(date: string | undefined) {
	return queryOptions({
		queryKey: ["showtimes", date ?? "today"],
		queryFn: () => getShowtimes({ data: { date } }),
		staleTime: SHOWTIMES_STALE_MS,
	});
}

export const upcomingQuery = queryOptions({
	queryKey: ["upcoming"],
	queryFn: () => getUpcoming(),
	staleTime: SHOWTIMES_STALE_MS,
});
