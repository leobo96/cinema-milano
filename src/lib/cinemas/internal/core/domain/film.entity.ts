import { cleanTitle } from "./film-title";
import type { FilmFacts, FilmSnapshot } from "./programme.model";
import { normaliseTimes } from "./showtime";

export class Film {
	constructor(private readonly state: FilmSnapshot) {}

	/** `knownTitles` re-cases an ALL-CAPS title from another cinema's spelling. */
	static create(facts: FilmFacts, knownTitles: Map<string, string>): Film {
		const { title, tags } = cleanTitle(facts.title, knownTitles);
		return new Film({
			title,
			tags,
			cover: facts.cover,
			times: normaliseTimes(facts.times),
			ticketUrl: facts.ticketUrl,
		});
	}

	get snapshot(): FilmSnapshot {
		return this.state;
	}
}
