import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
} from "#/lib/cinemas/internal/implementations/html";

const ACCENTS: Record<string, string> = {
	a: "àá",
	e: "èé",
	i: "ìí",
	o: "òó",
	u: "ùú",
};

/** decodeEntities plus the Latin accent entities (&Egrave;, &igrave;…) it lacks. */
function decode(s: string): string {
	return decodeEntities(
		s.replace(/&([aeiouAEIOU])(grave|acute);/g, (_, v: string, k: string) => {
			const c = ACCENTS[v.toLowerCase()][k === "grave" ? 0 : 1];
			return v === v.toUpperCase() ? c.toUpperCase() : c;
		}),
	);
}

const PAGE = "https://www.ilregnodelcinema.com/eliseo/index.php";

/**
 * Cinema Eliseo (Il Regno del Cinema, custom "cvu" CMS).
 * The programme page is server-rendered: each `.filmContainer` has a title,
 * a poster served by img_switcher.php and `<li class="hours">` rows such as
 * `<div class="dayName">Sabato 03/10</div><span class="orario_">15:00</span>…`.
 * Days are matched on dd/mm (the site shows no year).
 */
export const eliseo: CinemaSource = {
	id: "eliseo",
	name: "Cinema Eliseo",
	url: PAGE,
	neighbourhood: "Porta Romana",
	ticketUrl: null,
	async scrape(date) {
		const page = await fetchHtml(PAGE);
		if (!page.includes('id="programmazione"')) {
			throw new Error("Eliseo: programmazione section not found");
		}
		const [, m, d] = date.split("-");
		const label = `${d}/${m}`;

		const films: FilmRow[] = [];
		for (const block of page.split('<div class="filmContainer').slice(1)) {
			const title = block.match(/<div class="titolo">([\s\S]*?)<\/div>/)?.[1];
			if (title === undefined) continue;
			const row = [
				...block.matchAll(/<li class="hours[^"]*">([\s\S]*?)<\/li>/g),
			]
				.map(([, r]) => r)
				.find((r) =>
					r
						.match(/<div class="dayName">([^<]*)</)?.[1]
						.trim()
						.endsWith(label),
				);
			if (!row) continue;
			const times = [
				...row.matchAll(
					/<span class="orario_"[^>]*>\s*(\d{1,2}[:.]\d{2})\s*<\/span>/g,
				),
			].map(([, time]) => time);
			if (times.length === 0) continue;
			const src = block.match(
				/<div class="locandina">[\s\S]*?<img src="([^"]+)"/,
			)?.[1];
			films.push({
				title: decode(
					title
						.replace(/<span class="newMovie">.*?<\/span>/, "")
						.replace(/<[^>]+>/g, ""),
				)
					.replace(/\s+/g, " ")
					.trim(),
				cover: src ? new URL(decodeEntities(src), PAGE).href : null,
				times,
			});
		}
		return films;
	},
};
