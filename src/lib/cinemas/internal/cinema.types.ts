export type Film = {
	title: string;
	cover: string | null;
	times: string[];
};

export type Cinema = {
	id: string;
	name: string;
	url: string;
	/** Returns the films showing on `date` (YYYY-MM-DD, Europe/Rome). */
	scrape: (date: string) => Promise<Film[]>;
};

/**
 * A known limit of the source, not a failure (e.g. it only publishes today).
 * The message is shown to visitors as-is, so write it in Italian.
 */
export class SourceLimit extends Error {}

export type CinemaResult = {
	id: string;
	name: string;
	url: string;
	/** Cleaned title, with version markers moved into `tags`. */
	films: (Film & { tags: string[] })[];
	/** Italian, visitor-facing: a known source limit (see SourceLimit). */
	notice: string | null;
	/** Technical failure detail; logged, not shown verbatim. */
	error: string | null;
};
