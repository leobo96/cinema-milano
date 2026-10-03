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

export type CinemaResult = {
	id: string;
	name: string;
	url: string;
	films: Film[];
	error: string | null;
};
