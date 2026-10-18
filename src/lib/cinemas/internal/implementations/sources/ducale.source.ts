import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
	mapLimit,
	meta,
} from "#/lib/cinemas/internal/implementations/html";

const BASE = "http://cinenauta.it";

/**
 * Cinema Ducale (Cinenauta WordPress network, nexocinema plugin).
 * The /ducale/ page lists one `.vw-post-box` per film with a `.post-orari`
 * block of `<div>Sabato <strong>03/10/2026</strong> alle ore <strong>15:00</strong> - …</div>`
 * lines (one per day). The cover is the og:image of the film page.
 */
export const ducale: CinemaSource = {
	id: "ducale",
	name: "Cinema Ducale",
	url: `${BASE}/ducale/`,
	neighbourhood: "Sempione",
	ticketUrl: "https://www.webtic.it/#/shopping?action=loadLocal&localId=5065",
	async scrape(date) {
		const page = await fetchHtml(`${BASE}/ducale/`);
		const boxes = page.split('<div class="vw-post-box ').slice(1);
		if (!page.includes("In programmazione al Ducale")) {
			throw new Error("Ducale: programme section not found");
		}
		const [y, m, d] = date.split("-");
		const label = `${d}/${m}/${y}`;

		const found: { title: string; link: string | null; times: string[] }[] = [];
		for (const box of boxes) {
			const orari = box.match(
				/<div class="post-orari">([\s\S]*?)<\/div><\/div>/,
			)?.[1];
			if (orari === undefined) continue;
			const line = [...orari.matchAll(/<div>([\s\S]*?)<\/div>/g)]
				.map(([, l]) => l)
				.find((l) => l.includes(`<strong>${label}</strong>`));
			if (!line) continue;
			const times = [
				...line.matchAll(/<strong>(\d{1,2}[:.]\d{2})<\/strong>/g),
			].map(([, time]) => time);
			if (times.length === 0) continue;
			const rawTitle = box.match(
				/<h3 class="vw-post-box-title">\s*<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/,
			);
			if (!rawTitle) continue;
			found.push({
				link: rawTitle[1],
				title: decodeEntities(rawTitle[2])
					.replace(/\s*●.*$/, "")
					.replace(/\s+/g, " ")
					.trim(),
				times,
			});
		}

		return mapLimit(found, 6, async (f): Promise<FilmRow> => {
			let cover: string | null = null;
			try {
				cover = meta(await fetchHtml(f.link as string), "og:image");
			} catch {
				// a missing poster must not drop the film
			}
			return { title: f.title, cover, times: f.times };
		});
	},
};
