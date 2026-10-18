import { Film } from "#/lib/cinemas/internal/core/domain/film.entity";
import { Listing } from "#/lib/cinemas/internal/core/domain/listing.entity";
import { Programme } from "#/lib/cinemas/internal/core/domain/programme.aggregate";
import type {
	FilmFacts,
	ListingFacts,
	ListingOutcome,
	ProgrammeRow,
} from "#/lib/cinemas/internal/core/domain/programme.model";
import {
	type CinemaSource,
	type FilmRow,
	SourceLimit,
} from "./cinema-source.port";

const filmFactsFromRow = (row: FilmRow): FilmFacts => ({
	title: row.title,
	cover: row.cover,
	times: row.times,
	ticketUrl: row.ticketUrl ?? null,
});

const outcomeFromScrape = (
	result: PromiseSettledResult<FilmRow[]>,
): ListingOutcome => {
	if (result.status === "fulfilled") {
		return { kind: "films", films: result.value.map(filmFactsFromRow) };
	}
	if (result.reason instanceof SourceLimit) {
		return { kind: "limit", notice: result.reason.message };
	}
	return {
		kind: "error",
		error: String(result.reason?.message ?? result.reason),
	};
};

export const listingFactsFromScrape = (
	source: Pick<
		CinemaSource,
		"id" | "name" | "url" | "neighbourhood" | "ticketUrl"
	>,
	result: PromiseSettledResult<FilmRow[]>,
): ListingFacts => ({
	id: source.id,
	name: source.name,
	url: source.url,
	neighbourhood: source.neighbourhood,
	ticketUrl: source.ticketUrl,
	outcome: outcomeFromScrape(result),
});

export const programmeToRow = (programme: Programme): ProgrammeRow => {
	const { date, scrapedAt, listings } = programme.snapshot;
	return {
		date,
		scrapedAt,
		listings: listings.map((listing) => ({
			id: listing.id,
			name: listing.name,
			url: listing.url,
			neighbourhood: listing.neighbourhood,
			ticketUrl: listing.ticketUrl,
			films: listing.films.map((film) => ({
				title: film.title,
				tags: film.tags,
				cover: film.cover,
				times: film.times,
				ticketUrl: film.ticketUrl,
			})),
			notice: listing.notice,
			error: listing.error,
		})),
	};
};

/** Rebuilds stored entities as they were; titles are already clean, so no Film.create. */
export const programmeFromRow = (row: ProgrammeRow): Programme =>
	new Programme({
		date: row.date,
		scrapedAt: row.scrapedAt,
		listings: row.listings.map(
			(listing) =>
				new Listing({
					id: listing.id,
					name: listing.name,
					url: listing.url,
					neighbourhood: listing.neighbourhood ?? "",
					ticketUrl: listing.ticketUrl,
					films: listing.films.map(
						(film) =>
							new Film({
								title: film.title,
								tags: film.tags,
								cover: film.cover,
								times: film.times,
								ticketUrl: film.ticketUrl ?? null,
							}),
					),
					notice: listing.notice,
					error: listing.error,
				}),
		),
	});
