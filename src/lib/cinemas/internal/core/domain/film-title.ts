/**
 * Cinema sites write the same film many ways ("NAZA", "Naza",
 * "DIGGER [2026] | ORIGINAL VERSION", "DIGGER (ov. sott. ita)").
 * Normalise for display: strip year brackets, pull version markers into tags,
 * and re-case ALL-CAPS titles.
 */

const versionPatterns = [
	/\(\s*v\.?\s*o\.?\s*s\.?\s*\)/i, // (V.O.S)
	/\(\s*o\.?\s*v\.?[^)]*\)/i, // (ov. sott. ita)
	/\(\s*v\.?\s*o\.?[^)]*\)/i, // (V.O. sott. ita)
	/\|?\s*original version\b/i,
	/\|?\s*versione originale\b/i,
];

export const isShouting = (text: string) => {
	const letters = text.replace(/[^\p{L}]/gu, "");
	if (letters.length < 2) return false;
	const upper = letters.replace(/[^\p{Lu}]/gu, "").length;
	return upper / letters.length > 0.8;
};

const smallWords = new Set(
	"a ad al alla alle ai agli col con da dal dalla dai dei del della delle degli di e ed in il la le lo gli i nel nella per su sul sulla tra fra un una uno and of the vs to on at".split(
		" ",
	),
);

/** Fallback for ALL-CAPS titles no other cinema spells in normal case. */
const titleCase = (text: string) =>
	text
		.toLocaleLowerCase("it-IT")
		.split(" ")
		.map((word, index, words) => {
			const afterBreak = index === 0 || /[:–-]$/.test(words[index - 1] ?? "");
			if (!afterBreak && smallWords.has(word)) return word;
			return word.replace(/\p{L}/u, (letter) =>
				letter.toLocaleUpperCase("it-IT"),
			);
		})
		.join(" ");

/** Key for matching the same film across cinemas regardless of case. */
export const titleKey = (title: string) =>
	title.toLocaleLowerCase("it-IT").replace(/[’']/g, "'").replace(/\s+/g, " ");

/**
 * `known` maps titleKey → a normal-case spelling seen elsewhere today, so
 * "MIO ZIO JENS" borrows "Mio zio Jens" instead of losing the capital J.
 */
export function cleanTitle(
	raw: string,
	known: Map<string, string> = new Map(),
): { title: string; tags: string[] } {
	let title = raw;
	const tags: string[] = [];

	for (const pattern of versionPatterns) {
		if (pattern.test(title)) {
			title = title.replace(pattern, " ");
			if (!tags.includes("V.O.")) tags.push("V.O.");
		}
	}

	title = title
		.replace(/\[\s*\d{4}\s*\]/g, " ") // [2026]
		.replace(/\s*\|\s*$/g, "")
		.replace(/\s{2,}/g, " ")
		.trim()
		.replace(/[\s|–-]+$/, "");

	if (isShouting(title)) title = known.get(titleKey(title)) ?? titleCase(title);
	return { title, tags };
}

/** titleKey → a normal-case spelling, to re-case ALL-CAPS titles elsewhere. */
export const normalCaseTitles = (rawTitles: string[]): Map<string, string> =>
	rawTitles.reduce((acc, raw) => {
		if (!isShouting(raw)) {
			const { title } = cleanTitle(raw);
			acc.set(titleKey(title), title);
		}
		return acc;
	}, new Map<string, string>());
