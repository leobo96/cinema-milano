import { PickTimes } from "#/components/pick-times";
import { Poster } from "#/components/poster";
import { VersionTag } from "#/components/version-tag";
import type { CalendarPicker } from "#/hooks/use-calendar-pick";
import { shortCinemaName } from "#/lib/cinema-names";
import { filmGroupKey, type ListingSnapshot } from "#/lib/cinemas";

/** One film's times at a cinema on one day, led by its small poster. */
export function CinemaFilmRow({
	film,
	cinema,
	date,
	dayLabel,
	now,
	picker,
}: {
	film: ListingSnapshot["films"][number];
	cinema: ListingSnapshot;
	date: string;
	dayLabel: string;
	now: string | null;
	picker: CalendarPicker;
}) {
	return (
		<li className="flex gap-3 px-4 py-3">
			<Poster
				cover={film.cover}
				className="h-12 w-8 rounded-[5px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10"
			/>
			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
					<h4 className="min-w-0 text-[15px] leading-5 font-semibold text-pretty break-words">
						{film.title}
					</h4>
					{film.tags.map((tag) => (
						<VersionTag key={tag} tag={tag} />
					))}
				</div>
				<div className="mt-2">
					<PickTimes
						times={film.times}
						now={now}
						show={{
							filmKey: filmGroupKey(film.title),
							title: film.title,
							cinemaId: cinema.id,
							cinemaName: cinema.name,
							neighbourhood: cinema.neighbourhood,
							ticketUrl: film.ticketUrl ?? cinema.ticketUrl,
							scope: film.ticketUrl != null ? "film" : "cinema",
							date,
						}}
						dayLabel={dayLabel}
						cinemaLabel={shortCinemaName(cinema.id, cinema.name)}
						picker={picker}
					/>
				</div>
			</div>
		</li>
	);
}
