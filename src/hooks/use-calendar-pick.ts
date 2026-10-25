import { useState } from "react";
import type { CalendarShow } from "#/lib/calendar";

export type PickedShow = CalendarShow & { scope: "film" | "cinema" };

const pickKey = (show: CalendarShow): string =>
	`${show.date}|${show.cinemaId}|${show.filmKey}|${show.time}`;

/** One selected time per screen, and the times already opened in the calendar. */
export function useCalendarPick() {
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
		markOpened: (show: CalendarShow) =>
			setOpened((current) =>
				current.includes(pickKey(show)) ? current : [...current, pickKey(show)],
			),
		reset: () => setPick(null),
	};
}
