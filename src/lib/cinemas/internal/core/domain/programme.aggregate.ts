import { PROGRAMME_TTL_MS } from "#/lib/cinemas/internal/core/constants/programme.constants";
import { cleanTitle, isShouting, titleKey } from "./film-title";
import { Listing } from "./listing.entity";
import type {
	FilmFacts,
	ListingFacts,
	ProgrammeSnapshot,
} from "./programme.model";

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

/** titleKey → a normal-case spelling, to re-case ALL-CAPS titles elsewhere. */
const normalCaseTitles = (films: FilmFacts[]) =>
	films.reduce((acc, film) => {
		if (!isShouting(film.title)) {
			const { title } = cleanTitle(film.title);
			acc.set(titleKey(title), title);
		}
		return acc;
	}, new Map<string, string>());

/** Every cinema's programme for one date: the unit that is scraped and cached. */
export class Programme {
	constructor(private readonly state: ProgrammeState) {}

	static build(facts: ProgrammeFacts): Programme {
		const knownTitles = normalCaseTitles(
			facts.listings.flatMap(({ outcome }) =>
				outcome.kind === "films" ? outcome.films : [],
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
		return nowMs - this.snapshot.scrapedAt < PROGRAMME_TTL_MS;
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
