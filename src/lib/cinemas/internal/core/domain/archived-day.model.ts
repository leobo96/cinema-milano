import type { ListingFacts } from "./programme.model";

/** One scrape of a date as the archive receives it: titles raw, before `Programme.build`. */
export type ArchiveScrape = {
	/** YYYY-MM-DD, Europe/Rome. */
	date: string;
	/** Epoch ms. */
	scrapedAt: number;
	/** Scraped on `date` itself (Europe/Rome), not ahead of it. */
	onTheDay: boolean;
	listings: ListingFacts[];
};

export type ArchivedDaySnapshot = {
	date: string;
	/** Epoch ms. */
	firstScrapedAt: number;
	/** Epoch ms. */
	lastScrapedAt: number;
	cinemas: {
		id: string;
		attempts: number;
		successes: number;
		notice: string | null;
		lastError: string | null;
		films: {
			/** Raw, as the site writes it (trimmed). */
			title: string;
			cover: string | null;
			/** HH:MM, seen in a scrape on the day. */
			times: string[];
			/** HH:MM, seen only in scrapes ahead of the day. */
			announcedTimes: string[];
		}[];
	}[];
};

/** The persisted shape. Mirrors the snapshot today, but only the serializer may assume so. */
export type ArchivedDayRow = {
	date: string;
	firstScrapedAt: number;
	lastScrapedAt: number;
	cinemas: {
		id: string;
		attempts: number;
		successes: number;
		notice: string | null;
		lastError: string | null;
		films: {
			title: string;
			cover: string | null;
			times: string[];
			announcedTimes: string[];
		}[];
	}[];
};

export type Screening = {
	date: string;
	cinemaId: string;
	titleRaw: string;
	title: string;
	tags: string[];
	/** HH:MM, or null for a film listed without times. */
	time: string | null;
	announcedOnly: boolean;
};
