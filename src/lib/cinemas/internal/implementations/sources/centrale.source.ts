import type {
	CinemaSource,
	FilmRow,
} from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import {
	decodeEntities,
	fetchHtml,
	monthNames,
} from "#/lib/cinemas/internal/implementations/html";

const FEED = "https://www.multisalacentrale.it/blog-feed.xml";

const TIMES = String.raw`((?:[\s\-–]*\d{1,2}[:.]\d{2})+)`;
const MONTH = `(${monthNames.join("|")})`;
const DAY = String.raw`(?:[A-Za-zì']+\s*)?(\d{1,2})`;
// "Da Giovedì 1 a Mercoledì 7 Ottobre 16:45 - 21:00", "Da Giovedì 30 Luglio a Domenica 02 Agosto 14:30"
const RANGE = new RegExp(
	`\\b(?:Da|Dal)\\s+${DAY}(?:\\s+${MONTH})?\\s+[Aa]l?\\s*${DAY}\\s+${MONTH}\\s*${TIMES}`,
	"gi",
);
// "Il 24, 26 e 27 Settembre 17:30", "Dal 28, 29 e 30 Settembre 14:30 - 16:45"
const LIST = new RegExp(
	String.raw`\b(?:Il|Dal)\s+(\d{1,2}(?:\s*(?:,|e|-)\s*\d{1,2})+)\s+${MONTH}\s*${TIMES}`,
	"gi",
);

function parseTimes(raw: string): string[] {
	return raw.match(/\d{1,2}[:.]\d{2}/g) ?? [];
}

/**
 * Multisala Centrale (Wix blog). The Wix RSS feed lists one post per film
 * whose description starts with a free-text schedule such as
 * "Da Giovedì 1 a Mercoledì 7 Ottobre 16:45 - 21:00". Date ranges and day
 * lists are parsed from that text; the post enclosure is the cover.
 */
export const centrale: CinemaSource = {
	id: "centrale",
	name: "Multisala Centrale",
	url: "https://www.multisalacentrale.it/blog",
	neighbourhood: "Centro",
	ticketUrl:
		"https://www.webtic.it/index.htm#/home?action=loadLocal&localId=5742",
	async scrape(date) {
		const xml = await fetchHtml(FEED);
		const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];
		if (!xml.includes("<rss") || items.length === 0)
			throw new Error("Centrale: RSS feed not recognised");
		const [, m, d] = date.split("-").map(Number);
		const key = m * 100 + d;
		const films: FilmRow[] = [];

		for (const [, item] of items) {
			const cdata = (tag: string) =>
				item.match(
					new RegExp(
						`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`,
					),
				)?.[1];
			const title = decodeEntities(cdata("title") ?? "").trim();
			const desc = decodeEntities(cdata("description") ?? "");
			if (!title || !desc) continue;
			const mon = (s: string) => monthNames.indexOf(s.toLowerCase()) + 1;
			const times: string[] = [];

			for (const r of desc.matchAll(RANGE)) {
				const endM = mon(r[4]);
				const startM = r[2] ? mon(r[2]) : endM;
				const from = startM * 100 + Number(r[1]);
				const to = endM * 100 + Number(r[3]);
				if (key >= from && key <= to) times.push(...parseTimes(r[5]));
			}
			for (const r of desc.matchAll(LIST)) {
				const days = r[1].match(/\d{1,2}/g)?.map(Number) ?? [];
				const lo = days[0];
				const hi = days[days.length - 1];
				const isRange = /^\s*\d+\s*-\s*\d+\s*$/.test(r[1]);
				const hit = isRange ? d >= lo && d <= hi : days.includes(d);
				if (hit && mon(r[2]) === m) times.push(...parseTimes(r[3]));
			}
			if (times.length === 0) continue;
			films.push({
				title,
				cover: item.match(/<enclosure url="([^"]+)"/)?.[1] ?? null,
				times,
			});
		}
		return films;
	},
};
