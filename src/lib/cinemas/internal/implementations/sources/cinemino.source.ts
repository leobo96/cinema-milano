import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
} from "#/lib/cinemas/internal/implementations/html";

const PAGE = "https://www.noisecinemino.it/cinema/";

/**
 * Noise Cinemino (WordPress, WP Theatre).
 * One page holds the next 7 days as `<div id="day-YYYY-MM-DD" class="day-section">`
 * blocks; each film has a poster, a title link and `.movietime_hour` spans.
 * A date outside that window has no section and yields no films.
 */
export const cinemino: CinemaSource = {
	id: "cinemino",
	name: "Noise Cinemino",
	url: PAGE,
	neighbourhood: "Isola",
	ticketUrl: "https://www.noisecinemino.it/biglietteria/",
	async scrape(date) {
		const page = await fetchHtml(PAGE);
		const days = [
			...page.matchAll(
				/<div id="day-(\d{4}-\d{2}-\d{2})" class="day-section[^"]*">/g,
			),
		];
		if (days.length === 0) throw new Error("Cinemino: day sections not found");
		const i = days.findIndex((m) => m[1] === date);
		if (i < 0) return [];
		const from = (days[i].index ?? 0) + days[i][0].length;
		const section = page.slice(from, days[i + 1]?.index ?? page.length);

		const films: FilmRow[] = [];
		for (const block of section
			.split('<div class="wp_theatre_prod">')
			.slice(1)) {
			const title = block.match(
				/class="wp_theatre_prod_title"><a [^>]*>([\s\S]*?)<\/a>/,
			)?.[1];
			if (!title) continue;
			const times = [
				...block.matchAll(/class="movietime_hour">\s*(\d{1,2}:\d{2})\s*</g),
			].map(([, time]) => time);
			if (times.length === 0) continue;
			films.push({
				title: decodeEntities(title.replace(/<[^>]+>/g, "")).trim(),
				cover: block.match(/<img [^>]*?src="([^"]+)"/)?.[1] ?? null,
				times,
			});
		}
		return films;
	},
};
