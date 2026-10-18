/** A film as a cinema's site publishes it: title uncleaned, times H:MM or H.MM in any order. */
export type FilmRow = {
	title: string;
	cover: string | null;
	times: string[];
	/** Per-film booking page, when the site links one. */
	ticketUrl?: string;
};

export type CinemaSource = {
	id: string;
	name: string;
	url: string;
	neighbourhood: string;
	/** Public booking page, or null when the cinema sells only at the door. */
	ticketUrl: string | null;
	/** Returns the films showing on `date` (YYYY-MM-DD, Europe/Rome). */
	scrape: (date: string) => Promise<FilmRow[]>;
};

/**
 * A known limit of the source, not a failure (e.g. it only publishes today).
 * The message is shown to visitors as-is, so write it in Italian.
 */
export class SourceLimit extends Error {}
