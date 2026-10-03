import type {
	FilmFacts,
	ListingFacts,
	ListingOutcome,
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
	source: Pick<CinemaSource, "id" | "name" | "url">,
	result: PromiseSettledResult<FilmRow[]>,
): ListingFacts => ({
	id: source.id,
	name: source.name,
	url: source.url,
	outcome: outcomeFromScrape(result),
});
