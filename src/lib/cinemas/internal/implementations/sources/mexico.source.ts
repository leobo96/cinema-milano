import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
	monthNames,
} from "#/lib/cinemas/internal/implementations/html";

const PAGE = "https://www.progettolumiere.it/mexico/home.php";
const TABS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/**
 * Cinema Mexico (Progetto Lumière, hand-made PHP site).
 * The page shows one week (header: "Programmazione da giovedì 01 a mercoledì
 * 07 ottobre 2026") as weekday tabs `<div id="mon">…</div>`; each film has an
 * `<h3>` title, a poster and `.time` spans ("VO 16:00" for original language).
 * The header's end date anchors the 7-day window so weekdays map to real dates.
 */
export const mexico: CinemaSource = {
	id: "mexico",
	name: "Cinema Mexico",
	url: PAGE,
	async scrape(date) {
		const page = await fetchHtml(PAGE);
		const header = page.match(
			/Programmazione da[^<]*?(\d{1,2})\s+([a-zà]+)\s+(\d{4})/i,
		);
		const month = header ? monthNames.indexOf(header[2].toLowerCase()) : -1;
		if (!header || month < 0 || !page.includes('id="main-nav-tabs"')) {
			throw new Error("Mexico: programme header or day tabs not found");
		}
		const end = Date.UTC(+header[3], month, +header[1]);
		const day = Date.parse(`${date}T00:00:00Z`);
		const diff = (end - day) / 86_400_000;
		if (diff < 0 || diff > 6) return [];

		const tab = TABS[new Date(day).getUTCDay()];
		const open = page.indexOf(`<div id="${tab}">`);
		if (open < 0) throw new Error(`Mexico: tab #${tab} not found`);
		const after = page.slice(open + 1);
		const close = after.search(
			/<div id="(?:sun|mon|tue|wed|thu|fri|sat)">|<\/form>|<footer/,
		);
		const section = close < 0 ? after : after.slice(0, close);

		const films: FilmRow[] = [];
		for (const block of section
			.split('<div class="row movie-tabs">')
			.slice(1)) {
			const title = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1];
			if (!title) continue;
			const times = [
				...block.matchAll(
					/<span class="time"[^>]*>[^<]*?(\d{1,2})[:.](\d{2})\s*</g,
				),
			].map(([, h, min]) => `${h.padStart(2, "0")}:${min}`);
			if (times.length === 0) continue;
			const img = block.match(/<img src="([^"]+)"/)?.[1];
			films.push({
				title: decodeEntities(title.replace(/<[^>]+>/g, "")).trim(),
				cover: img ? new URL(img, PAGE).href : null,
				times: [...new Set(times)].sort(),
			});
		}
		return films;
	},
};
