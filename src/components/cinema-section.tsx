import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { cn } from "cn";
import {
	AlertCircle,
	ArrowUpRight,
	Film as FilmIcon,
	Info,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Card } from "#/components/ui/card";
import { type AnalyticsEvents, capture } from "#/lib/analytics";
import {
	countdown,
	isOver,
	type ListingSnapshot,
	nextScreening,
	showStatus,
	upcomingFirst,
} from "#/lib/cinemas";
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
	const soonest = nextScreening(cinema.films, now);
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
				{cinema.error ? (
					<p className="flex items-start gap-3 px-4 py-3.5 text-[15px]">
						<AlertCircle
							aria-hidden
							className="text-destructive mt-0.5 size-5 flex-none"
						/>
						<span>
							<ParaglideMessage
								message={m.cinema_unavailable}
								markup={{
									link: ({ children }) => (
										<a
											href={cinema.url}
											onClick={() =>
												captureCinemaWebsiteOpen("unavailable_programme")
											}
											target="_blank"
											rel="noreferrer"
											className="text-primary-ink font-medium underline underline-offset-4"
										>
											{children}
										</a>
									),
								}}
							/>
						</span>
					</p>
				) : cinema.notice ? (
					<p className="text-muted-foreground flex items-start gap-3 px-4 py-3.5 text-[15px]">
						<Info aria-hidden className="mt-0.5 size-5 flex-none" />
						<span className="min-w-0 break-words">{cinema.notice}</span>
					</p>
				) : cinema.films.length === 0 ? (
					<p className="text-muted-foreground px-4 py-3.5 text-[15px]">
						{isToday ? m.cinema_no_shows_today() : m.cinema_no_shows_on_date()}
					</p>
				) : (
					<ul>
						{upcomingFirst(cinema.films, now).map((film) => (
							<FilmItem
								key={`${film.title}|${film.tags.join()}|${film.times.join()}`}
								film={film}
								now={now}
								next={soonest?.film === film ? soonest.time : null}
							/>
						))}
					</ul>
				)}
			</Card>
		</section>
	);
}

function FilmItem({
	film,
	now,
	next,
}: {
	film: ShownFilm;
	now: string | null;
	next: string | null;
}) {
	const over = isOver(film, now);

	return (
		<li className="group/row flex gap-3.5 pl-4">
			<div
				className={cn(
					"bg-muted text-muted-foreground relative my-3 flex h-24 w-16 flex-none items-center justify-center overflow-hidden rounded-[10px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10",
					over && "opacity-50",
				)}
			>
				<FilmIcon aria-hidden className="size-5" />
				{film.cover && (
					<img
						src={film.cover}
						alt=""
						loading="lazy"
						decoding="async"
						className="absolute inset-0 size-full object-cover"
					/>
				)}
			</div>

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
						<Badge
							key={tag}
							variant="secondary"
							className="text-muted-foreground flex-none rounded-[5px] px-1.5 py-0 text-xs font-semibold"
							title={m.film_original_version()}
						>
							{tag}
							<span className="sr-only"> {m.film_original_version_hint()}</span>
						</Badge>
					))}
				</div>

				<ul
					aria-label={m.film_times_label({ title: film.title })}
					className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5"
				>
					{film.times.map((time) => {
						const status = showStatus(time, now, next);
						const minutes = status === "next" ? countdown(time, now) : null;
						return (
							<li key={time} className="flex h-8 items-center gap-1.5">
								{status === "next" ? (
									<Badge className="h-8 rounded-full px-3 text-[15px] font-semibold tabular-nums">
										<time>{time}</time>
										<span className="sr-only">{m.film_next_show()}</span>
									</Badge>
								) : (
									<time
										className={cn(
											"text-[15px] font-semibold tabular-nums",
											status === "started" &&
												"text-muted-foreground font-normal line-through decoration-1",
										)}
									>
										{time}
										{status === "started" && (
											<span className="sr-only">{m.film_started()}</span>
										)}
									</time>
								)}
								{minutes != null && (
									<span className="text-primary-ink text-[13px] font-semibold">
										{m.film_starts_in({ minutes })}
									</span>
								)}
							</li>
						);
					})}
				</ul>
			</div>
		</li>
	);
}
