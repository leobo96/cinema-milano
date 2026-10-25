import type { ReactNode } from "react";
import { FilmDetail } from "#/components/film-detail";
import { Poster } from "#/components/poster";
import { VersionTag } from "#/components/version-tag";
import { useMediaQuery } from "#/hooks/use-media-query";
import { shortCinemaName } from "#/lib/cinema-names";
import {
	allOver,
	type FilmDay,
	type FilmGroup,
	filmPlace,
	filmTags,
	matchesQuery,
} from "#/lib/cinemas";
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

	const tile = (film: FilmGroup) => {
		const place = filmPlace(film, now);
		return (
			<li key={film.key}>
				<button
					type="button"
					data-film-key={film.key}
					onClick={() => onOpen(film.key)}
					className="block w-full rounded-[10px] text-left"
				>
					<Poster
						cover={film.cover}
						iconClassName="size-8"
						className="aspect-[2/3] rounded-[10px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10"
					/>
					<span className="mt-2 flex items-start gap-1.5 text-[15px] leading-5 font-semibold">
						<span className="line-clamp-2 text-pretty break-words">
							{film.title}
						</span>
						{filmTags(film).map((tag) => (
							<VersionTag key={tag} tag={tag} />
						))}
					</span>
					{place != null && (
						<span className="text-muted-foreground block text-[13px] leading-[18px]">
							{place.time != null && (
								<>
									<span className="tabular-nums">{place.time}</span>
									{" · "}
								</>
							)}
							{shortCinemaName(
								place.screening.cinemaId,
								place.screening.cinemaName,
							)}
							{place.others > 0 && ` +${place.others}`}
						</span>
					)}
				</button>
			</li>
		);
	};

	const tiles = (row: FilmGroup[]) =>
		row.length > 0 && <ul className={grid}>{row.map(tile)}</ul>;

	return (
		<section>
			{finished ? (
				<output className={emptyState}>{m.gallery_over()}</output>
			) : shown.length === 0 ? (
				<output className={emptyState}>{m.gallery_none_found()}</output>
			) : (
				<div className="flex flex-col gap-5">
					{tiles(segments[0])}
					{!searching && install}
					{tiles(segments[1])}
					{!searching && feature}
					{tiles(segments[2])}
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
