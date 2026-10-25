import { cn } from "cn";
import { ArrowUpRight } from "lucide-react";
import { CinemaNotice } from "#/components/cinema-notice";
import { Poster } from "#/components/poster";
import { ShowTime } from "#/components/show-time";
import { Card } from "#/components/ui/card";
import { VersionTag } from "#/components/version-tag";
import { type AnalyticsEvents, capture } from "#/lib/analytics";
import { isOver, type ListingSnapshot, upcomingFirst } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

type ShownFilm = ListingSnapshot["films"][number];

export function CinemaSection({
	cinema,
	now,
	isToday,
}: {
	cinema: ListingSnapshot;
	now: string | null;
	isToday: boolean;
}) {
	const headingId = `${cinema.id}-title`;
	const hasFilms = !cinema.error && !cinema.notice && cinema.films.length > 0;
	const captureCinemaWebsiteOpen = (
		entryPoint: AnalyticsEvents["cinema_website_opened"]["entry_point"],
	) => {
		capture("cinema_website_opened", {
			cinema_id: cinema.id,
			entry_point: entryPoint,
		});
	};

	return (
		<section
			id={cinema.id}
			aria-labelledby={headingId}
			className="scroll-mt-16"
		>
			<div className="bg-background sticky top-[60px] z-[5] -mx-4 flex items-start justify-between gap-3 px-5 sm:static sm:mx-0 sm:bg-transparent sm:px-1">
				<div className="min-w-0">
					<h2
						id={headingId}
						className="min-w-0 text-[22px] leading-7 font-bold tracking-tight"
					>
						<a
							href={cinema.url}
							onClick={() => captureCinemaWebsiteOpen("cinema_heading")}
							target="_blank"
							rel="noreferrer"
							className="group hover:text-primary-ink inline-flex min-h-11 items-center gap-1 rounded-md transition-colors"
						>
							{cinema.name}
							<ArrowUpRight
								aria-hidden
								className="text-muted-foreground group-hover:text-primary-ink size-5 transition-colors"
							/>
							<span className="sr-only">{m.cinema_new_tab()}</span>
						</a>
					</h2>
					{cinema.neighbourhood !== "" && (
						<p className="text-muted-foreground -mt-1.5 pb-1 text-[13px] leading-4">
							{cinema.neighbourhood}
						</p>
					)}
				</div>
				{cinema.ticketUrl != null && (
					<a
						href={cinema.ticketUrl}
						onClick={() =>
							capture("ticket_link_opened", { cinema_id: cinema.id })
						}
						target="_blank"
						rel="noreferrer"
						className="text-primary-ink inline-flex min-h-11 flex-none items-center gap-1 rounded-md text-[15px] font-semibold"
					>
						{m.cinema_tickets()}
						<ArrowUpRight aria-hidden className="size-4" />
						<span className="sr-only">{m.cinema_new_tab()}</span>
					</a>
				)}
			</div>
			<Card className="gap-0 overflow-hidden rounded-2xl border-0 py-0 shadow-none">
				{hasFilms ? (
					<ul>
						{upcomingFirst(cinema.films, now).map((film) => (
							<FilmItem
								key={`${film.title}|${film.tags.join()}|${film.times.join()}`}
								film={film}
								now={now}
							/>
						))}
					</ul>
				) : (
					<CinemaNotice cinema={cinema} isToday={isToday} />
				)}
			</Card>
		</section>
	);
}

function FilmItem({ film, now }: { film: ShownFilm; now: string | null }) {
	const over = isOver(film, now);

	return (
		<li className="group/row flex gap-3.5 pl-4">
			<Poster
				cover={film.cover}
				className={cn(
					"my-3 h-24 w-16 rounded-[10px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10",
					over && "opacity-50",
				)}
			/>

			<div className="border-border flex min-w-0 flex-1 flex-col justify-center border-t py-3 pr-4 group-first/row:border-t-0">
				<div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
					<h3
						className={cn(
							"min-w-0 text-[17px] leading-[22px] font-semibold text-pretty break-words",
							over && "text-muted-foreground",
						)}
					>
						{film.title}
					</h3>
					{film.tags.map((tag) => (
						<VersionTag key={tag} tag={tag} />
					))}
				</div>

				<ul
					aria-label={m.film_times_label({ title: film.title })}
					className="mt-2 flex flex-wrap items-center gap-2"
				>
					{film.times.map((time) => (
						<ShowTime key={time} time={time} now={now} />
					))}
				</ul>
			</div>
		</li>
	);
}
