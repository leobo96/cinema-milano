import type { ReactNode } from "react";
import { FilmDetail } from "#/components/film-detail";
import { FilmTile } from "#/components/film-tile";
import { useMediaQuery } from "#/hooks/use-media-query";
import {
	allOver,
	type FilmDay,
	type FilmGroup,
	matchesQuery,
} from "#/lib/cinemas";
import { weekdayAndDay } from "#/lib/time";
import { m } from "#/paraglide/messages";

const emptyState =
	"text-muted-foreground block px-6 pt-10 text-center text-[15px] leading-5";
const grid = "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5";

export function FilmGallery({
	films,
	query,
	open,
	horizon,
	coming,
	weekStatus,
	onOpen,
	unavailable,
	now,
	today,
	onClose,
	install,
	feature,
	tomorrow,
	onOpenWeek,
}: {
	films: FilmGroup[];
	query: string;
	open: FilmGroup | null;
	horizon: string | null;
	coming: FilmDay[];
	weekStatus: "pending" | "error" | "success";
	onOpen: (key: string) => void;
	unavailable: string[];
	now: string | null;
	today: string;
	onClose: () => void;
	install: ReactNode;
	feature: ReactNode;
	/** The next day's films, shown once today's shows are over. */
	tomorrow: { date: string; films: FilmGroup[] } | null;
	onOpenWeek: () => void;
}) {
	const isLarge = useMediaQuery("(min-width: 1024px)");
	const isWide = useMediaQuery("(min-width: 640px)");
	const columns = isLarge ? 5 : isWide ? 3 : 2;
	const shown = films.filter((film) => matchesQuery(film, query));
	const searching = query !== "";
	const finished = !searching && allOver(films, now);

	const installAt = Math.min(columns, shown.length);
	const lastRowAt = Math.max(
		installAt,
		shown.length - (shown.length % columns || columns),
	);
	const segments = [
		shown.slice(0, installAt),
		shown.slice(installAt, lastRowAt),
		shown.slice(lastRowAt),
	];

	const tiles = (row: FilmGroup[], rowNow: string | null) =>
		row.length > 0 && (
			<ul className={grid}>
				{row.map((film) => (
					<FilmTile key={film.key} film={film} now={rowNow} onOpen={onOpen} />
				))}
			</ul>
		);

	return (
		<section>
			{finished ? (
				<div className="flex flex-col gap-5">
					<div className="flex flex-col items-center pt-10 text-center">
						<output className="text-muted-foreground block px-6 text-[15px] leading-5">
							{m.gallery_over()}
						</output>
						<button
							type="button"
							onClick={onOpenWeek}
							className="text-primary-ink flex min-h-11 items-center text-[15px] font-semibold"
						>
							{m.gallery_open_week()}
						</button>
					</div>
					{tomorrow != null && tomorrow.films.length > 0 && (
						<section className="flex flex-col gap-2.5">
							<h2 className="text-muted-foreground pl-1 text-[13px] leading-[18px] font-semibold tracking-[0.02em] uppercase">
								{m.gallery_tomorrow({ day: weekdayAndDay(tomorrow.date) })}
							</h2>
							{tiles(tomorrow.films, null)}
						</section>
					)}
				</div>
			) : shown.length === 0 ? (
				<output className={emptyState}>{m.gallery_none_found()}</output>
			) : (
				<div className="flex flex-col gap-5">
					{tiles(segments[0], now)}
					{!searching && install}
					{tiles(segments[1], now)}
					{!searching && feature}
					{tiles(segments[2], now)}
				</div>
			)}
			{unavailable.length > 0 && (
				<p className="text-muted-foreground mt-6 px-1 text-[15px]">
					{m.gallery_unavailable({ names: unavailable.join(", ") })}
				</p>
			)}
			<FilmDetail
				film={open}
				now={now}
				today={today}
				horizon={horizon}
				coming={coming}
				weekStatus={weekStatus}
				onClose={onClose}
			/>
		</section>
	);
}
