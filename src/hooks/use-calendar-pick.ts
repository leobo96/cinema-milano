import { useState } from "react";
import { capture } from "#/lib/analytics";
import type { CalendarShow } from "#/lib/calendar";
import { openInCalendar } from "#/lib/open-in-calendar";
import { shortWeekdayAndDay } from "#/lib/time";
import { m } from "#/paraglide/messages";

export type PickedShow = CalendarShow & { scope: "film" | "cinema" };

const pickKey = (show: CalendarShow): string =>
	`${show.date}|${show.cinemaId}|${show.filmKey}|${show.time}`;

/** One selected time per screen, and the times already opened in the calendar. */
export function useCalendarPick(today: string) {
	const [pick, setPick] = useState<PickedShow | null>(null);
	const [opened, setOpened] = useState<string[]>([]);

	return {
		pick,
		isPicked: (show: CalendarShow) =>
			pick != null && pickKey(pick) === pickKey(show),
		isOpened: (show: CalendarShow) => opened.includes(pickKey(show)),
		toggle: (show: PickedShow) =>
			setPick((current) =>
				current != null && pickKey(current) === pickKey(show) ? null : show,
			),
		/** "oggi, 21:30" or "lun 26, 21:30". */
		when: (show: CalendarShow) =>
			m.calendar_when({
				day:
					show.date === today
						? m.calendar_today()
						: shortWeekdayAndDay(show.date),
				time: show.time,
			}),
		openPicked: () => {
			if (pick == null) return;
			const method = openInCalendar(pick);
			capture("calendar_added", {
				cinema_id: pick.cinemaId,
				film_key: pick.filmKey,
				method,
			});
			setOpened((current) =>
				current.includes(pickKey(pick)) ? current : [...current, pickKey(pick)],
			);
		},
		reset: () => setPick(null),
	};
}

export type CalendarPicker = ReturnType<typeof useCalendarPick>;
