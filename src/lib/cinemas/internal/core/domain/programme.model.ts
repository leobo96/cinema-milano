export type FilmSnapshot = {
	/** Cleaned title, with version markers moved into `tags`. */
	title: string;
	tags: string[];
	cover: string | null;
	times: string[];
	ticketUrl: string | null;
};

export type ListingSnapshot = {
	id: string;
	name: string;
	url: string;
	neighbourhood: string;
	ticketUrl: string | null;
	films: FilmSnapshot[];
	/** Italian, visitor-facing: a known source limit. */
	notice: string | null;
	/** Technical failure detail; logged, not shown verbatim. */
	error: string | null;
};

export type ProgrammeSnapshot = {
	/** YYYY-MM-DD, Europe/Rome. */
	date: string;
	/** Epoch ms. */
	scrapedAt: number;
	listings: ListingSnapshot[];
};

/** A film as published, before title cleaning. */
export type FilmFacts = {
	title: string;
	cover: string | null;
	times: string[];
	ticketUrl: string | null;
};

export type ListingOutcome =
	| { kind: "films"; films: FilmFacts[] }
	| { kind: "limit"; notice: string }
	| { kind: "error"; error: string };

export type ListingFacts = {
	id: string;
	name: string;
	url: string;
	neighbourhood: string;
	ticketUrl: string | null;
	outcome: ListingOutcome;
};

/** The persisted shape. Mirrors the snapshot today, but only the serializer may assume so. */
export type ProgrammeRow = {
	date: string;
	scrapedAt: number;
	listings: {
		id: string;
		name: string;
		url: string;
		neighbourhood?: string;
		ticketUrl: string | null;
		films: {
			title: string;
			tags: string[];
			cover: string | null;
			times: string[];
			ticketUrl?: string | null;
		}[];
		notice: string | null;
		error: string | null;
	}[];
};
