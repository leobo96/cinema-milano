import { Film } from "./film.entity";
import type { ListingFacts, ListingSnapshot } from "./programme.model";
import { byFirstShow } from "./showtime";

type ListingState = Omit<ListingSnapshot, "films"> & { films: Film[] };

/** One cinema's programme for the day: its films, a source notice, or an error. */
export class Listing {
	constructor(private readonly state: ListingState) {}

	static create(
		facts: ListingFacts,
		knownTitles: Map<string, string>,
	): Listing {
		const source = {
			id: facts.id,
			name: facts.name,
			url: facts.url,
			neighbourhood: facts.neighbourhood,
			ticketUrl: facts.ticketUrl,
		};
		const { outcome } = facts;
		switch (outcome.kind) {
			case "films": {
				const films = outcome.films
					.map((film) => Film.create(film, knownTitles))
					.sort((left, right) => byFirstShow(left.snapshot, right.snapshot));
				return new Listing({ ...source, films, notice: null, error: null });
			}
			case "limit":
				return new Listing({
					...source,
					films: [],
					notice: outcome.notice,
					error: null,
				});
			case "error":
				return new Listing({
					...source,
					films: [],
					notice: null,
					error: outcome.error,
				});
			default: {
				const unreachable: never = outcome;
				throw new Error(`unknown listing outcome: ${String(unreachable)}`);
			}
		}
	}

	/** Cinemas with films first, then empty or limited ones, then failures. */
	get rank(): number {
		const { error, films } = this.snapshot;
		return error ? 2 : films.length ? 0 : 1;
	}

	get snapshot(): ListingSnapshot {
		return {
			id: this.state.id,
			name: this.state.name,
			url: this.state.url,
			neighbourhood: this.state.neighbourhood,
			ticketUrl: this.state.ticketUrl,
			films: this.state.films.map((film) => film.snapshot),
			notice: this.state.notice,
			error: this.state.error,
		};
	}
}
