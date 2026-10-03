import {
	type Cinema,
	type CinemaResult,
	type Film,
	SourceLimit,
} from "./cinema.types";
import { byFirstShow } from "./schedule";
import { cleanTitle, isShouting, titleKey } from "./title";

type Source = Pick<Cinema, "id" | "name" | "url">;

/** titleKey → a normal-case spelling, to re-case ALL-CAPS titles elsewhere. */
const normalCaseTitles = (films: Film[]) =>
	films.reduce((acc, film) => {
		if (!isShouting(film.title)) {
			const { title } = cleanTitle(film.title);
			acc.set(titleKey(title), title);
		}
		return acc;
	}, new Map<string, string>());

const rank = (cinema: CinemaResult) =>
	cinema.error ? 2 : cinema.films.length ? 0 : 1;

/**
 * Turns each cinema's settled scrape into a CinemaResult: cleaned titles,
 * SourceLimit as a notice, failures as an error. Cinemas with films come first.
 */
export function buildProgramme(
	sources: Source[],
	settled: PromiseSettledResult<Film[]>[],
): CinemaResult[] {
	const known = normalCaseTitles(
		settled.flatMap((result) =>
			result.status === "fulfilled" ? result.value : [],
		),
	);

	const cinemas = sources.map((source, index): CinemaResult => {
		const result = settled[index];
		const base = { id: source.id, name: source.name, url: source.url };
		if (result.status === "fulfilled") {
			const films = result.value
				.map((film) => ({ ...film, ...cleanTitle(film.title, known) }))
				.sort(byFirstShow);
			return { ...base, films, notice: null, error: null };
		}
		if (result.reason instanceof SourceLimit) {
			return { ...base, films: [], notice: result.reason.message, error: null };
		}
		const error = String(result.reason?.message ?? result.reason);
		return { ...base, films: [], notice: null, error };
	});

	return cinemas.sort((left, right) => rank(left) - rank(right));
}
