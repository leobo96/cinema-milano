import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	AlertCircle,
	ArrowUpRight,
	Film as FilmIcon,
	Info,
} from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { FeedbackPrompt } from "#/components/feedback-prompt";
import { InstallPrompt } from "#/components/install-prompt";
import { Badge } from "#/components/ui/badge";
import { Card } from "#/components/ui/card";
import { type AnalyticsEvents, capture } from "#/lib/analytics";
import {
	bySoonestShow,
	countdown,
	isOver,
	type ListingSnapshot,
	nextScreening,
	showStatus,
	upcomingFirst,
} from "#/lib/cinemas";
import { showtimesQuery } from "#/lib/showtimes-query";
import { isIsoDate, prettyDate, timeInRome } from "#/lib/time";
import { cn } from "#/lib/utils";

type Search = { date?: string };
type ShownFilm = ListingSnapshot["films"][number];

const CLOCK_TICK_MS = 30_000;
const INSTALL_PROMPT_AFTER_CINEMAS = 3;
const largeTitle = "text-[34px] leading-[41px] font-bold tracking-tight";

export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): Search => ({
		...(typeof search.date === "string" && { date: search.date }),
	}),
	// Filter here, not in validateSearch: the router merges raw params back in.
	// An unusable ?date= falls back to today instead of failing the page.
	loaderDeps: ({ search }) => ({
		...(search.date != null && isIsoDate(search.date) && { date: search.date }),
	}),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(showtimesQuery(deps.date)),
	head: ({ loaderData }) => ({
		meta: [
			{
				title:
					!loaderData || loaderData.isToday
						? "Cinema Milano oggi"
						: `Cinema Milano · ${prettyDate(loaderData.date)}`,
			},
		],
	}),
	component: Home,
	errorComponent: () => (
		<main className="mx-auto max-w-2xl px-5 pt-12">
			<h1 className={largeTitle}>Cinema Milano</h1>
			<p className="text-muted-foreground mt-3 text-[17px]">
				Non è stato possibile caricare la programmazione.{" "}
				<a
					href="/"
					className="text-primary-ink font-medium underline underline-offset-4"
				>
					Riprova
				</a>
				.
			</p>
		</main>
	),
});

/** Milan HH:MM, seeded by the server so hydration matches, then kept live. */
function useNow(initial: string, live: boolean): string {
	const [now, setNow] = useState(initial);
	useEffect(() => {
		if (!live) return;
		setNow(timeInRome());
		const timer = setInterval(() => setNow(timeInRome()), CLOCK_TICK_MS);
		return () => clearInterval(timer);
	}, [live]);
	return now;
}

function Home() {
	const { date } = Route.useLoaderDeps();
	const { data } = useSuspenseQuery(showtimesQuery(date));
	const clock = useNow(data.now, data.isToday);
	// Nothing has started yet on a day other than today.
	const now = data.isToday ? clock : null;
	// Ordered by the load-time clock so sections don't jump while reading.
	const cinemas = bySoonestShow(data.cinemas, data.isToday ? data.now : null);

	return (
		<>
			<header className="mx-auto max-w-2xl px-5 pt-[max(env(safe-area-inset-top),2.5rem)] pb-4">
				<h1 className={cn(largeTitle, "text-balance")}>
					Cinema Milano
					{data.isToday && <span className="text-primary-display"> oggi</span>}
				</h1>
				<p className="text-muted-foreground mt-1 text-[17px] first-letter:uppercase">
					<time dateTime={data.date}>{prettyDate(data.date)}</time>
					{now != null && (
						<>
							{" · "}
							<time className="tabular-nums">{now}</time>
						</>
					)}
				</p>
			</header>

			<nav
				aria-label="Vai al cinema"
				className="bg-background/85 sticky top-0 z-10 backdrop-blur-xl backdrop-saturate-150 sm:static sm:bg-transparent sm:backdrop-blur-none"
			>
				<ul className="relative mx-auto flex max-w-2xl gap-2 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
					{cinemas.map((cinema) => (
						<li key={cinema.id} className="flex-none">
							<a
								href={`#${cinema.id}`}
								className={cn(
									"bg-card hover:bg-accent inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
									cinema.films.length === 0 && "text-muted-foreground",
								)}
							>
								{cinema.name}
								<span className="text-muted-foreground tabular-nums">
									{cinema.films.length}
									<span className="sr-only"> film</span>
								</span>
							</a>
						</li>
					))}
				</ul>
			</nav>

			<main className="mx-auto max-w-2xl space-y-7 px-4 pt-4 pb-6">
				{cinemas.map((cinema, index) => (
					<Fragment key={cinema.id}>
						<CinemaSection cinema={cinema} now={now} isToday={data.isToday} />
						{index ===
							Math.min(INSTALL_PROMPT_AFTER_CINEMAS, cinemas.length) - 1 && (
							<InstallPrompt />
						)}
					</Fragment>
				))}
				<FeedbackPrompt />
			</main>

			<footer className="text-muted-foreground mx-auto max-w-2xl px-5 pb-[max(env(safe-area-inset-bottom),2.5rem)] text-[13px] leading-[18px]">
				Orari presi dai siti dei cinema, aggiornati alle{" "}
				<time className="tabular-nums">{data.updatedAt}</time>.
				{now != null && " Gli orari barrati sono già iniziati."}
			</footer>
		</>
	);
}

function CinemaSection({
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
			<h2
				id={headingId}
				className="bg-background sticky top-[60px] z-[5] -mx-4 px-5 text-[22px] leading-7 font-bold tracking-tight sm:static sm:mx-0 sm:bg-transparent sm:px-1"
			>
				<a
					href={cinema.url}
					onClick={() => captureCinemaWebsiteOpen("cinema_heading")}
					target="_blank"
					rel="noreferrer"
					className="group hover:text-primary-ink inline-flex min-h-11 items-center gap-1 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					{cinema.name}
					<ArrowUpRight
						aria-hidden
						className="text-muted-foreground group-hover:text-primary-ink size-5 transition-colors"
					/>
					<span className="sr-only">(si apre in una nuova scheda)</span>
				</a>
			</h2>
			<Card className="gap-0 overflow-hidden rounded-2xl border-0 py-0 shadow-none">
				{cinema.error ? (
					<p className="flex items-start gap-3 px-4 py-3.5 text-[15px]">
						<AlertCircle
							aria-hidden
							className="text-destructive mt-0.5 size-5 flex-none"
						/>
						<span>
							Programma non disponibile al momento.{" "}
							<a
								href={cinema.url}
								onClick={() =>
									captureCinemaWebsiteOpen("unavailable_programme")
								}
								target="_blank"
								rel="noreferrer"
								className="text-primary-ink font-medium underline underline-offset-4"
							>
								Controlla sul sito del cinema
							</a>
							.
						</span>
					</p>
				) : cinema.notice ? (
					<p className="text-muted-foreground flex items-start gap-3 px-4 py-3.5 text-[15px]">
						<Info aria-hidden className="mt-0.5 size-5 flex-none" />
						<span className="min-w-0 break-words">{cinema.notice}</span>
					</p>
				) : cinema.films.length === 0 ? (
					<p className="text-muted-foreground px-4 py-3.5 text-[15px]">
						{isToday
							? "Nessuna proiezione oggi."
							: "Nessuna proiezione in questa data."}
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
							title="Versione originale"
						>
							{tag}
							<span className="sr-only"> (versione originale)</span>
						</Badge>
					))}
				</div>

				<ul
					aria-label={`Orari di ${film.title}`}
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
										<span className="sr-only">, il prossimo</span>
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
											<span className="sr-only">, già iniziato</span>
										)}
									</time>
								)}
								{minutes != null && (
									<span className="text-primary-ink text-[13px] font-semibold">
										tra {minutes} min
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
