import { ShowTime } from "#/components/show-time";
import { VersionTag } from "#/components/version-tag";
import type { useCalendarPick } from "#/hooks/use-calendar-pick";
import { shortCinemaName } from "#/lib/cinema-names";
import type { FilmScreening } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

/** A cinema's times for one film on one day; `first` rows also say how to book. */
export function ScreeningRow({
	screening,
	filmKey,
	title,
	date,
	dayLabel,
	now,
	first,
	picker,
}: {
	screening: FilmScreening;
	filmKey: string;
	title: string;
	/** YYYY-MM-DD of the day the times belong to. */
	date: string;
	/** The day as spoken in an accessible name: "oggi" or "lunedì 26". */
	dayLabel: string;
	now: string | null;
	first: boolean;
	picker: ReturnType<typeof useCalendarPick>;
}) {
	const name = shortCinemaName(screening.cinemaId, screening.cinemaName);
	const place = [
		screening.neighbourhood,
		first && screening.ticketUrl == null ? m.film_detail_no_booking() : "",
	]
		.filter((part) => part !== "")
		.join(" · ");

	return (
		<li className="flex flex-col gap-2 px-4 py-3">
			<div className="flex items-center gap-3">
				<span
					aria-hidden
					className="bg-secondary text-muted-foreground flex size-8 flex-none items-center justify-center rounded-full text-[13px] font-semibold"
				>
					{name.slice(0, 2)}
				</span>
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
						<h4 className="min-w-0 text-[15px] leading-5 font-semibold text-pretty break-words">
							{name}
						</h4>
						{screening.tags.map((tag) => (
							<VersionTag key={tag} tag={tag} />
						))}
					</div>
					{place !== "" && (
						<p className="text-muted-foreground text-[13px] leading-[18px]">
							{place}
						</p>
					)}
				</div>
			</div>
			<ul
				aria-label={m.film_times_label({ title })}
				className="flex flex-wrap items-center gap-2"
			>
				{screening.times.map((time) => {
					const show = {
						filmKey,
						title,
						cinemaId: screening.cinemaId,
						cinemaName: screening.cinemaName,
						neighbourhood: screening.neighbourhood,
						ticketUrl: screening.ticketUrl,
						scope: screening.scope,
						date,
						time,
					};
					const opened = picker.isOpened(show);
					const label = { time, cinema: name, film: title, day: dayLabel };
					return (
						<ShowTime
							key={time}
							time={time}
							now={now}
							pick={{
								label: opened
									? m.calendar_time_label_opened(label)
									: m.calendar_time_label(label),
								selected: picker.isPicked(show),
								opened,
								onSelect: () => picker.toggle(show),
							}}
						/>
					);
				})}
			</ul>
		</li>
	);
}
