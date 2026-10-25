export const romeTimeZone = "Europe/Rome";

/** The date in Milan at `epochMs`, as YYYY-MM-DD. */
export function dateInRome(epochMs: number): string {
	return new Intl.DateTimeFormat("en-CA", { timeZone: romeTimeZone }).format(
		new Date(epochMs),
	);
}

/** Today's date in Milan, as YYYY-MM-DD. */
export function todayInRome(): string {
	return dateInRome(Date.now());
}

/** A moment as HH:MM in Milan. */
export function timeInRome(at: Date = new Date()): string {
	return new Intl.DateTimeFormat("it-IT", {
		timeZone: romeTimeZone,
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).format(at);
}

/** "sabato 3 ottobre" for a YYYY-MM-DD date. */
export function prettyDate(iso: string): string {
	return new Intl.DateTimeFormat("it-IT", {
		weekday: "long",
		day: "numeric",
		month: "long",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));
}

/** "lunedì 26" for a YYYY-MM-DD date. */
export function weekdayAndDay(iso: string): string {
	return new Intl.DateTimeFormat("it-IT", {
		weekday: "long",
		day: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));
}

/** "lun 26" for a YYYY-MM-DD date. */
export function shortWeekdayAndDay(iso: string): string {
	return new Intl.DateTimeFormat("it-IT", {
		weekday: "short",
		day: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));
}

/** "lun" for a YYYY-MM-DD date. */
export function weekdayShort(iso: string): string {
	return new Intl.DateTimeFormat("it-IT", {
		weekday: "short",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));
}

/** The day of the month of a YYYY-MM-DD date. */
export function dayOfMonth(iso: string): number {
	return Number(iso.slice(8, 10));
}

/** True for a real calendar day written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const parsed = new Date(`${value}T00:00:00Z`);
	return (
		!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
	);
}

/** `iso` shifted by `days`, as YYYY-MM-DD. UTC arithmetic, so DST can't skip a day. */
export function addDays(iso: string, days: number): string {
	const date = new Date(`${iso}T00:00:00Z`);
	date.setUTCDate(date.getUTCDate() + days);
	return date.toISOString().slice(0, 10);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `from` to `to` (YYYY-MM-DD). UTC arithmetic, so DST can't skew it. */
export function daysBetween(from: string, to: string): number {
	return Math.round(
		(Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS,
	);
}
