import { addDays, romeTimeZone } from "#/lib/time";

const EVENT_DURATION_MS = 2 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export type CalendarShow = {
	filmKey: string;
	title: string;
	cinemaId: string;
	cinemaName: string;
	neighbourhood: string;
	ticketUrl: string | null;
	/** YYYY-MM-DD of the programme day. */
	date: string;
	/** HH:MM in Milan. */
	time: string;
};

export type CalendarMethod = "ics" | "google";

export type CalendarEvent = {
	uid: string;
	title: string;
	location: string;
	description: string;
	/** Epoch ms. */
	startsAt: number;
	endsAt: number;
	/** Milan wall-clock times, YYYYMMDDTHHMMSS. */
	localStart: string;
	localEnd: string;
};

const romeOffsetMs = (utcMs: number): number => {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: romeTimeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
	}).formatToParts(new Date(utcMs));
	const field = (type: string) =>
		Number(parts.find((part) => part.type === type)?.value);
	const asUtc = Date.UTC(
		field("year"),
		field("month") - 1,
		field("day"),
		field("hour"),
		field("minute"),
	);
	return asUtc - Math.floor(utcMs / MINUTE_MS) * MINUTE_MS;
};

const wallClockMs = (date: string, time: string): number => {
	const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
	const [hours = 0, minutes = 0] = time.split(":").map(Number);
	return Date.UTC(year, month - 1, day, hours, minutes);
};

const romeToUtcMs = (date: string, time: string): number => {
	const wallClock = wallClockMs(date, time);
	const first = wallClock - romeOffsetMs(wallClock);
	return wallClock - romeOffsetMs(first);
};

const pad = (value: number): string => String(value).padStart(2, "0");

const compactUtc = (ms: number): string => {
	const date = new Date(ms);
	return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00`;
};

/** A show before 05:00 closes the previous night, so it starts the next calendar date. */
export const calendarEvent = (show: CalendarShow): CalendarEvent => {
	const date = show.time < "05:00" ? addDays(show.date, 1) : show.date;
	const startsAt = romeToUtcMs(date, show.time);
	const wallClock = wallClockMs(date, show.time);
	return {
		uid: `${show.date}T${show.time}-${show.cinemaId}-${show.filmKey}@cinema-milano`,
		title: show.title,
		location: [show.cinemaName, show.neighbourhood, "Milano"]
			.filter((part) => part !== "")
			.join(", "),
		description: show.ticketUrl ?? "",
		startsAt,
		endsAt: startsAt + EVENT_DURATION_MS,
		localStart: compactUtc(wallClock),
		localEnd: compactUtc(wallClock + EVENT_DURATION_MS),
	};
};

export const googleCalendarUrl = (event: CalendarEvent): string => {
	const params = new URLSearchParams({
		action: "TEMPLATE",
		text: event.title,
		dates: `${event.localStart}/${event.localEnd}`,
		ctz: romeTimeZone,
		location: event.location,
		details: event.description,
	});
	return `https://calendar.google.com/calendar/render?${params}`;
};

const escapeText = (text: string): string =>
	text
		.replace(/\\/g, "\\\\")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,")
		.replace(/\n/g, "\\n");

export const icsFile = (event: CalendarEvent): string =>
	[
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Cinema Milano oggi//IT",
		"CALSCALE:GREGORIAN",
		"BEGIN:VEVENT",
		`UID:${event.uid}`,
		`DTSTAMP:${compactUtc(Date.now())}Z`,
		`DTSTART:${compactUtc(event.startsAt)}Z`,
		`DTEND:${compactUtc(event.endsAt)}Z`,
		`SUMMARY:${escapeText(event.title)}`,
		`LOCATION:${escapeText(event.location)}`,
		...(event.description === ""
			? []
			: [`DESCRIPTION:${escapeText(event.description)}`]),
		"END:VEVENT",
		"END:VCALENDAR",
		"",
	].join("\r\n");

/** iPhone, iPad and Mac open an .ics in Calendar; an iPad can report itself as a Mac. */
export const isAppleDevice = (platform: string): boolean =>
	/^(iPhone|iPad|iPod|Mac)/.test(platform);
