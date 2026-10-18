import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
} from "#/lib/cinemas/internal/implementations/html";

const PAGE = "https://www.centroasteria.it/cinema/cinema-cineforum/";

/**
 * Centro Asteria cineforum (WordPress, EventON calendar).
 * The page lists every screening of the current month as a schema.org
 * `Event` JSON-LD block with `name`, `image` and `startDate`
 * (`2026-10-6T15:00+2:00`, day not zero-padded). Screenings of the same film
 * on the requested day are merged into one entry.
 */
export const asteria: CinemaSource = {
	id: "asteria",
	name: "Centro Asteria",
	url: PAGE,
	neighbourhood: "Loreto",
	ticketUrl: "https://www.webtic.it/app/shop?action=loadLocal&localId=7519",
	async scrape(date) {
		const page = await fetchHtml(PAGE);
		if (!page.includes("evcal_list")) {
			throw new Error("Asteria: calendar markup not found");
		}
		const [y, m, d] = date.split("-").map(Number);

		const byTitle = new Map<string, FilmRow>();
		for (const [, json] of page.matchAll(
			/<script type="application\/ld\+json">(\{"@context": "http:\/\/schema\.org","@type": "Event"[\s\S]*?)<\/script>/g,
		)) {
			const name = json.match(/"name": "((?:[^"\\]|\\.)*)"/)?.[1];
			const start = json.match(
				/"startDate": "(\d{4})-(\d{1,2})-(\d{1,2})T(\d{1,2}):(\d{2})/,
			);
			if (!name || !start) continue;
			if (+start[1] !== y || +start[2] !== m || +start[3] !== d) continue;
			const title = decodeEntities(JSON.parse(`"${name}"`)).trim();
			const cover = json.match(/"image":"([^"]+)"/)?.[1] ?? null;
			const time = `${start[4]}:${start[5]}`;
			const film = byTitle.get(title) ?? { title, cover, times: [] };
			film.times.push(time);
			byTitle.set(title, film);
		}
		return [...byTitle.values()];
	},
};
