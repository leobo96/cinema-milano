import { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import type {
	ArchivedDayRow,
	ArchivedDaySnapshot,
} from "#/lib/cinemas/internal/core/domain/archived-day.model";

const copyCinemas = (
	cinemas: ArchivedDaySnapshot["cinemas"] | ArchivedDayRow["cinemas"],
) =>
	cinemas.map((cinema) => ({
		id: cinema.id,
		attempts: cinema.attempts,
		successes: cinema.successes,
		notice: cinema.notice,
		lastError: cinema.lastError,
		films: cinema.films.map((film) => ({
			title: film.title,
			cover: film.cover,
			times: film.times,
			announcedTimes: film.announcedTimes,
		})),
	}));

export const archivedDayToRow = (day: ArchivedDay): ArchivedDayRow => {
	const { date, firstScrapedAt, lastScrapedAt, cinemas } = day.snapshot;
	return {
		date,
		firstScrapedAt,
		lastScrapedAt,
		cinemas: copyCinemas(cinemas),
	};
};

export const archivedDayFromRow = (row: ArchivedDayRow): ArchivedDay =>
	new ArchivedDay({
		date: row.date,
		firstScrapedAt: row.firstScrapedAt,
		lastScrapedAt: row.lastScrapedAt,
		cinemas: copyCinemas(row.cinemas),
	});
