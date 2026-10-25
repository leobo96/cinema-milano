import { ShowTime } from "#/components/show-time";
import type { CalendarPicker, PickedShow } from "#/hooks/use-calendar-pick";
import { m } from "#/paraglide/messages";

/** A film's times at one cinema on one day; each upcoming time can be picked for the calendar. */
export function PickTimes({
	times,
	now,
	show,
	dayLabel,
	cinemaLabel,
	picker,
}: {
	times: string[];
	now: string | null;
	show: Omit<PickedShow, "time">;
	/** The day as spoken in an accessible name: "oggi" or "lunedì 26". */
	dayLabel: string;
	cinemaLabel: string;
	picker: CalendarPicker;
}) {
	return (
		<ul
			aria-label={m.film_times_label({ title: show.title })}
			className="flex flex-wrap items-center gap-2"
		>
			{times.map((time) => {
				const timed = { ...show, time };
				const opened = picker.isOpened(timed);
				const label = {
					time,
					cinema: cinemaLabel,
					film: show.title,
					day: dayLabel,
				};
				return (
					<ShowTime
						key={time}
						time={time}
						now={now}
						pick={{
							label: opened
								? m.calendar_time_label_opened(label)
								: m.calendar_time_label(label),
							selected: picker.isPicked(timed),
							opened,
							onSelect: () => picker.toggle(timed),
						}}
					/>
				);
			})}
		</ul>
	);
}
