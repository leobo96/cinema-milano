import { Film as FilmIcon } from "lucide-react";
import { FilmDetail } from "#/components/film-detail";
import { cinemaCount, type GalleryFilm, matchesQuery } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

export function FilmGallery({
	films,
	query,
	openKey,
	onOpen,
	unavailable,
	now,
	onClose,
}: {
	films: GalleryFilm[];
	query: string;
	openKey: string | undefined;
	onOpen: (key: string) => void;
	unavailable: string[];
	now: string | null;
	onClose: () => void;
}) {
	const shown = films.filter((film) => matchesQuery(film, query));
	const open = films.find((film) => film.key === openKey) ?? null;

	return (
		<section>
			{shown.length === 0 ? (
				<p className="text-muted-foreground px-1 text-[17px]">
					{m.gallery_none_found()}
				</p>
			) : (
				<ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
					{shown.map((film) => (
						<li key={film.key}>
							<button
								type="button"
								data-film-key={film.key}
								onClick={() => onOpen(film.key)}
								className="block w-full rounded-[14px] text-left"
							>
								<span className="bg-muted text-muted-foreground relative flex aspect-[2/3] items-center justify-center overflow-hidden rounded-[14px] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
									<FilmIcon aria-hidden className="size-8" />
									{film.cover && (
										<img
											src={film.cover}
											alt=""
											loading="lazy"
											decoding="async"
											className="absolute inset-0 size-full object-cover"
										/>
									)}
								</span>
								<span className="mt-2 block text-[17px] leading-[22px] font-semibold text-pretty break-words">
									{film.title}
								</span>
								<span className="text-muted-foreground block text-[13px] leading-[18px]">
									{m.gallery_cinema_count({ count: cinemaCount(film) })}
								</span>
							</button>
						</li>
					))}
				</ul>
			)}
			{unavailable.length > 0 && (
				<p className="text-muted-foreground mt-6 px-1 text-[15px]">
					{m.gallery_unavailable({ names: unavailable.join(", ") })}
				</p>
			)}
			<FilmDetail film={open} now={now} onClose={onClose} />
		</section>
	);
}
