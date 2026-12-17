const UA =
	"Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/128 Safari/537.36";

export const monthNames = [
	"gennaio",
	"febbraio",
	"marzo",
	"aprile",
	"maggio",
	"giugno",
	"luglio",
	"agosto",
	"settembre",
	"ottobre",
	"novembre",
	"dicembre",
];

export async function fetchHtml(url: string): Promise<string> {
	const res = await fetch(url, {
		headers: { "User-Agent": UA },
		signal: AbortSignal.timeout(20_000),
	});
	if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
	return res.text();
}

const NAMED: Record<string, string> = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
};

export function decodeEntities(s: string): string {
	return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code: string) => {
		if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? m;
		const hex = code[1] === "x" || code[1] === "X";
		return String.fromCodePoint(
			Number.parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10),
		);
	});
}

export function meta(page: string, property: string): string | null {
	const m = page.match(
		new RegExp(`<meta property="${property}" content="([^"]*)"`),
	);
	return m ? decodeEntities(m[1]) : null;
}

/** Runs `fn` over `items` with at most `limit` in flight. */
export async function mapLimit<T, R>(
	items: T[],
	limit: number,
	fn: (item: T) => Promise<R>,
): Promise<R[]> {
	const out: R[] = Array.from({ length: items.length });
	let next = 0;
	const worker = async () => {
		while (next < items.length) {
			const i = next++;
			out[i] = await fn(items[i]);
		}
	};
	await Promise.all(
		Array.from({ length: Math.min(limit, items.length) }, worker),
	);
	return out;
}
