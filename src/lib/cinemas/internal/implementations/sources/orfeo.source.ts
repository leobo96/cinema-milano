import {
	type CinemaSource,
	type FilmRow,
	SourceLimit,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
} from "#/lib/cinemas/internal/implementations/html";

const BASE = "https://www.orfeomultisala.com";

/** Today's date as YYYY-MM-DD in Europe/Rome. */
function todayRome(): string {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(
		new Date(),
	);
}

/**
 * Orfeo Multisala (WordPress, Avada). The homepage lists only the CURRENT day's
 * programme, one column per sala: `<p>Orari “Titolo”: 16:15 – 18:55</p>` plus a
 * MasterSlider whose `data-src` posters follow the same order as the titles.
 * The site publishes no other days, so any date but today throws SourceLimit.
 */
export const orfeo: CinemaSource = {
	id: "orfeo",
	name: "Orfeo Multisala",
	url: `${BASE}/`,
	async scrape(date) {
		if (date !== todayRome()) {
			throw new SourceLimit("Orfeo pubblica solo la programmazione di oggi.");
		}
		const page = await fetchHtml(`${BASE}/`);
		if (!page.includes("Film In Programmazione")) {
			throw new Error("Orfeo: 'Film In Programmazione' section not found");
		}

		const byTitle = new Map<string, FilmRow>();
		for (const column of page.split("fusion-layout-column").slice(1)) {
			const slides = [...column.matchAll(/data-src="([^"]+)"/g)].map(
				([, src]) => src,
			);
			const entries = [
				...column.matchAll(/<p[^>]*>\s*Orari\s*([\s\S]*?)<\/p>/g),
			]
				.map(([, body]) => decodeEntities(body).replace(/<[^>]+>/g, ""))
				.map((text) => text.match(/^[“"](.+?)[”"]\s*:\s*(.+)$/))
				.filter((m): m is RegExpMatchArray => m !== null);

			entries.forEach((m, i) => {
				const times = [...m[2].matchAll(/(\d{1,2})[:.](\d{2})/g)].map(
					([, h, min]) => `${h.padStart(2, "0")}:${min}`,
				);
				if (times.length === 0) return;
				const title = m[1].trim();
				const poster = slides.length === entries.length ? slides[i] : null;
				const prev = byTitle.get(title);
				if (prev) {
					prev.times = [...new Set([...prev.times, ...times])].sort();
					prev.cover ??= poster;
				} else {
					byTitle.set(title, { title, cover: poster, times: times.sort() });
				}
			});
		}
		return [...byTitle.values()];
	},
};
