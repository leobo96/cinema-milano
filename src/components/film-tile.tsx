import { Poster } from "#/components/poster";
import { VersionTag } from "#/components/version-tag";
import { shortCinemaName } from "#/lib/cinema-names";
import { type FilmGroup, filmPlace, filmTags } from "#/lib/cinemas";

/** A poster with its title and where to catch it first ("19:25 · Eliseo +3"). */
export function FilmTile({
	film,
	now,
	onOpen,
}: {
	film: FilmGroup;
	now: string | null;
	onOpen: (key: string) => void;
}) {
	const place = filmPlace(film, now);

	return (
		<li>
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
}
