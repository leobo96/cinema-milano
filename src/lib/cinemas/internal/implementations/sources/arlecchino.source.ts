import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
	monthNames,
} from "#/lib/cinemas/internal/implementations/html";

const PAGE = "https://www.cinetecamilano.it/luogo/cineteca-milano-arlecchino/";
const LOOP = "e-page-a027ef2";

/**
 * Cineteca Milano Arlecchino (WordPress + Elementor loop grid).
 * The venue page lists one card per screening ("Sabato 3 Ottobre 2026, 19:00"),
 * ordered by date and paginated via `?e-page-a027ef2=N`. Pages are walked
 * until one starts after the requested day. Sticky undated cards are skipped,
 * and screenings of the same title are merged. The cover comes from the
 * card's background image in its inline `loop-dynamic` style.
 * Both the title link and the cover link go to the cinetecamilano.it film page.
 * Ticketed cards also hold `<div class="dkrcma-ticket-link-cta"><a href=...>Acquista`,
 * a per-film `arlecchino.cinetecadimilano.18tickets.it/film/<id>` URL. Event
 * cards (masterclasses, undated entries) have no such link.
 */
export const arlecchino: CinemaSource = {
	id: "arlecchino",
	name: "Cineteca Milano Arlecchino",
	url: `${PAGE}#film`,
	neighbourhood: "Duomo",
	ticketUrl: "https://arlecchino.cinetecadimilano.18tickets.it/",
	async scrape(date) {
		const [y, m, d] = date.split("-").map(Number);
		const target = Date.UTC(y, m - 1, d);
		const byTitle = new Map<string, FilmRow>();
		const seen = new Set<string>();
		let max = 1;

		for (let page = 1; page <= max; page++) {
			const html = await fetchHtml(`${PAGE}?${LOOP}=${page}`);
			if (page === 1) {
				const mp = html.match(/data-max-page="(\d+)"/);
				if (!mp || !html.includes('data-elementor-type="loop-item"'))
					throw new Error("Arlecchino: loop grid not found");
				max = Number(mp[1]);
			}
			const covers = new Map<string, string>();
			for (const [, id, url] of html.matchAll(
				/\.e-loop-item-(\d+) [^{]*\{[^}]*?url\(["']?([^"')]+)/g,
			))
				covers.set(id, url);

			let minDay = Number.POSITIVE_INFINITY;
			const items = html.split('<div data-elementor-type="loop-item"').slice(1);
			for (const item of items) {
				const when = item.match(
					/>\s*(?:[A-Za-zì]+ )?(\d{1,2}) ([A-Za-zì]+) (\d{4}), (\d{1,2}):(\d{2})\s*</,
				);
				if (!when) continue;
				const mi = monthNames.indexOf(when[2].toLowerCase());
				if (mi < 0) continue;
				const day = Date.UTC(Number(when[3]), mi, Number(when[1]));
				minDay = Math.min(minDay, day);
				if (day !== target) continue;
				if (!/luogo-cineteca-milano-arlecchino/.test(item.slice(0, 800)))
					continue;
				const id = item.match(/e-loop-item-(\d+)/)?.[1] ?? "";
				if (seen.has(id)) continue;
				seen.add(id);
				const title = decodeEntities(
					item.match(/<h3[^>]*><a [^>]*>([^<]*)<\/a>/)?.[1] ?? "",
				).trim();
				if (!title) continue;
				const time = `${when[4]}:${when[5]}`;
				const ticketUrl = item.match(
					/class="dkrcma-ticket-link-cta">\s*<a href="([^"]+)"/,
				)?.[1];
				const film = byTitle.get(title) ?? {
					title,
					cover: covers.get(id) ?? null,
					times: [],
				};
				if (film.ticketUrl == null && ticketUrl != null)
					film.ticketUrl = ticketUrl;
				film.times.push(time);
				byTitle.set(title, film);
			}
			if (minDay > target) break;
		}
		return [...byTitle.values()];
	},
};
