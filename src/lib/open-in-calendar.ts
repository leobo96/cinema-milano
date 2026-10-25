import {
	type CalendarMethod,
	type CalendarShow,
	calendarEvent,
	googleCalendarUrl,
	icsFile,
	isAppleDevice,
} from "#/lib/calendar";

const REVOKE_AFTER_MS = 10_000;

/** Opens the show in the visitor's calendar: an .ics on Apple devices, Google Calendar elsewhere. */
export function openInCalendar(show: CalendarShow): CalendarMethod {
	const event = calendarEvent(show);
	if (!isAppleDevice(navigator.platform)) {
		window.open(googleCalendarUrl(event), "_blank", "noopener");
		return "google";
	}
	const url = URL.createObjectURL(
		new Blob([icsFile(event)], { type: "text/calendar;charset=utf-8" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = `${show.filmKey}.ics`;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
	return "ics";
}
