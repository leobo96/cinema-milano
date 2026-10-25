import { CinemaAvatar } from "#/components/cinema-avatar";
import { PickTimes } from "#/components/pick-times";
import { VersionTag } from "#/components/version-tag";
import type { CalendarPicker } from "#/hooks/use-calendar-pick";
import { shortCinemaName } from "#/lib/cinema-names";
import type { FilmScreening } from "#/lib/cinemas";
import { placeLine } from "#/lib/place-line";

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
	picker: CalendarPicker;
}) {
	const name = shortCinemaName(screening.cinemaId, screening.cinemaName);
	const place = placeLine(
		screening.neighbourhood,
		first && screening.ticketUrl == null,
	);

	return (
		<li className="flex flex-col gap-2 px-4 py-3">
			<div className="flex items-center gap-3">
				<CinemaAvatar
					id={screening.cinemaId}
					name={screening.cinemaName}
					className="size-8 text-[13px]"
				/>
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
			<PickTimes
				times={screening.times}
				now={now}
				show={{
					filmKey,
					title,
					cinemaId: screening.cinemaId,
					cinemaName: screening.cinemaName,
					neighbourhood: screening.neighbourhood,
					ticketUrl: screening.ticketUrl,
					scope: screening.scope,
					date,
				}}
				dayLabel={dayLabel}
				cinemaLabel={name}
				picker={picker}
			/>
		</li>
	);
}
