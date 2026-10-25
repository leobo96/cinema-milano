import { PROGRAMME_FRESH_MS } from "#/lib/cinemas/internal/core/constants/programme.constants";
import { normalCaseTitles } from "./film-title";
import { Listing } from "./listing.entity";
import type { ListingFacts, ProgrammeSnapshot } from "./programme.model";

type ProgrammeState = {
	date: string;
	scrapedAt: number;
	listings: Listing[];
};

type ProgrammeFacts = {
	date: string;
	scrapedAt: number;
	listings: ListingFacts[];
};

/** Every cinema's programme for one date: the unit that is scraped and cached. */
export class Programme {
	constructor(private readonly state: ProgrammeState) {}

	static build(facts: ProgrammeFacts): Programme {
		const knownTitles = normalCaseTitles(
			facts.listings.flatMap(({ outcome }) =>
				outcome.kind === "films" ? outcome.films.map((film) => film.title) : [],
			),
		);
		const listings = facts.listings
			.map((listing) => Listing.create(listing, knownTitles))
			.sort((left, right) => left.rank - right.rank);
		return new Programme({
			date: facts.date,
			scrapedAt: facts.scrapedAt,
			listings,
		});
	}

	isFreshAt(nowMs: number): boolean {
		return nowMs - this.snapshot.scrapedAt < PROGRAMME_FRESH_MS;
	}

	get failures(): { id: string; error: string }[] {
		return this.snapshot.listings.flatMap(({ id, error }) =>
			error == null ? [] : [{ id, error }],
		);
	}

	get snapshot(): ProgrammeSnapshot {
		return {
			date: this.state.date,
			scrapedAt: this.state.scrapedAt,
			listings: this.state.listings.map((listing) => listing.snapshot),
		};
	}
}
