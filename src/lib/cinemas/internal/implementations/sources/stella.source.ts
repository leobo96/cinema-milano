import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	fetchHtml,
	mapLimit,
	meta,
	monthNames,
} from "#/lib/cinemas/internal/implementations/html";

const BASE = "https://www.cineteatrostella.it";

/**
 * Cineteatro Stella (WordPress, Amy Movie theme).
 * The homepage links every film; each film page lists `.st-item` blocks:
 * `<label>7 Ottobre 2026</label> … <ul><li>21:00</li></ul>`.
 */
export const stella: CinemaSource = {
	id: "stella",
	name: "Cineteatro Stella",
	url: `${BASE}/`,
	neighbourhood: "Niguarda",
	ticketUrl: "https://www.cineteatrostella.it/biglietteria/",
	async scrape(date) {
		const home = await fetchHtml(`${BASE}/`);
		const links = [
			...new Set(
				home.match(/https:\/\/www\.cineteatrostella\.it\/film\/[a-z0-9-]+\//g),
			),
		];
		const [y, m, d] = date.split("-").map(Number);
		const label = `${d} ${monthNames[m - 1]} ${y}`;

		const films = await mapLimit(
			links,
			8,
			async (url): Promise<FilmRow | null> => {
				const page = await fetchHtml(url);
				for (const [, item] of page.matchAll(
					/<div class="st-item">([\s\S]*?)<\/ul>/g,
				)) {
					const day = item
						.match(/<label>(.*?)<\/label>/)?.[1]
						.trim()
						.toLowerCase();
					if (day !== label) continue;
					return {
						title: (meta(page, "og:title") ?? "").replace(
							/ - Cineteatro Stella$/,
							"",
						),
						cover: meta(page, "og:image"),
						times: [
							...item.matchAll(/<li>\s*(\d{1,2}[:.]\d{2})\s*<\/li>/g),
						].map(([, time]) => time),
					};
				}
				return null;
			},
		);
		return films.filter((f): f is FilmRow => f !== null);
	},
};
