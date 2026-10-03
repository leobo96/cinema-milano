import { createFileRoute } from "@tanstack/react-router";
import {
	AlertCircle,
	ArrowUpRight,
	Film as FilmIcon,
	Info,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Card, CardContent, CardHeader } from "#/components/ui/card";
import { hasStarted, isOver, upcomingFirst } from "#/lib/cinemas/schedule";
import type { CinemaResult } from "#/lib/cinemas/types";
import { isIsoDate, prettyDate, timeInRome } from "#/lib/time";
import { cn } from "#/lib/utils";
import { getShowtimes } from "#/server/showtimes";

type Search = { date?: string };
type ShownFilm = CinemaResult["films"][number];

const CLOCK_TICK_MS = 30_000;

export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): Search => ({
		...(typeof search.date === "string" && { date: search.date }),
	}),
	// Filter here, not in validateSearch: the router merges raw params back in.
	// An unusable ?date= falls back to today instead of failing the page.
	loaderDeps: ({ search }) => ({
		...(search.date != null && isIsoDate(search.date) && { date: search.date }),
	}),
	loader: ({ deps }) => getShowtimes({ data: { date: deps.date } }),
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
		<main className="mx-auto max-w-4xl px-4 py-14">
			<h1 className="text-3xl font-bold tracking-tight">Cinema Milano</h1>
			<p className="text-muted-foreground mt-4">
				Non è stato possibile caricare la programmazione.{" "}
				<a href="/" className="text-primary underline underline-offset-4">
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
	const data = Route.useLoaderData();
	const clock = useNow(data.now, data.isToday);
	// Nothing has started yet on a day other than today.
	const now = data.isToday ? clock : null;

	return (
		<>
			<header className="mx-auto max-w-4xl px-4 pt-10 pb-6 sm:pt-14">
				<h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
					Cinema Milano
					{data.isToday && <span className="text-primary"> oggi</span>}
				</h1>
				<p className="text-muted-foreground mt-2">
					<time dateTime={data.date}>{prettyDate(data.date)}</time>
					{now != null && (
						<>
							{" · "}sono le{" "}
							<time className="text-foreground font-medium tabular-nums">
								{now}
							</time>
						</>
					)}
				</p>
			</header>

			<nav
				aria-label="Vai al cinema"
				className="bg-background border-border sticky top-0 z-10 border-y sm:static"
			>
				<ul className="mx-auto flex max-w-4xl gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
					{data.cinemas.map((cinema) => (
						<li key={cinema.id} className="flex-none">
							<a
								href={`#${cinema.id}`}
								className={cn(
									"hover:bg-accent inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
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

			<main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
				{data.cinemas.map((cinema) => (
					<CinemaSection
						key={cinema.id}
						cinema={cinema}
						now={now}
						isToday={data.isToday}
					/>
				))}
			</main>

			<footer className="text-muted-foreground mx-auto max-w-4xl px-4 pb-12 text-sm">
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
	cinema: CinemaResult;
	now: string | null;
	isToday: boolean;
}) {
	const headingId = `${cinema.id}-title`;

	return (
		<section
			id={cinema.id}
			aria-labelledby={headingId}
			className="scroll-mt-20"
		>
			<Card className="gap-0 overflow-hidden py-0">
				<CardHeader className="border-b px-0 py-0 [.border-b]:pb-0">
					<h2 id={headingId} className="text-lg font-semibold tracking-tight">
						<a
							href={cinema.url}
							target="_blank"
							rel="noreferrer"
							className="group hover:text-primary flex min-h-14 items-center gap-2 px-6 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2"
						>
							{cinema.name}
							<ArrowUpRight
								aria-hidden
								className="text-muted-foreground group-hover:text-primary size-4 transition-colors"
							/>
							<span className="sr-only">(si apre in una nuova scheda)</span>
						</a>
					</h2>
				</CardHeader>
				<CardContent className="px-0">
					{cinema.error ? (
						<p className="flex items-start gap-3 px-6 py-5">
							<AlertCircle
								aria-hidden
								className="text-destructive mt-0.5 size-5 flex-none"
							/>
							<span>
								Programma non disponibile al momento.{" "}
								<a
									href={cinema.url}
									target="_blank"
									rel="noreferrer"
									className="text-primary underline underline-offset-4"
								>
									Controlla sul sito del cinema
								</a>
								.
							</span>
						</p>
					) : cinema.notice ? (
						<p className="text-muted-foreground flex items-start gap-3 px-6 py-5">
							<Info aria-hidden className="mt-0.5 size-5 flex-none" />
							{cinema.notice}
						</p>
					) : cinema.films.length === 0 ? (
						<p className="text-muted-foreground px-6 py-5">
							{isToday
								? "Nessuna proiezione oggi."
								: "Nessuna proiezione in questa data."}
						</p>
					) : (
						<ul className="divide-border divide-y">
							{upcomingFirst(cinema.films, now).map((film) => (
								<FilmItem
									key={`${film.title}|${film.tags.join()}|${film.times.join()}`}
									film={film}
									now={now}
								/>
							))}
						</ul>
					)}
				</CardContent>
			</Card>
		</section>
	);
}

function FilmItem({ film, now }: { film: ShownFilm; now: string | null }) {
	const over = isOver(film, now);

	return (
		<li className="grid grid-cols-[40px_1fr] items-center gap-x-4 gap-y-2 px-6 py-3 sm:grid-cols-[40px_1fr_auto]">
			<div
				className={cn(
					"bg-muted text-muted-foreground relative row-span-2 flex h-[60px] w-10 items-center justify-center overflow-hidden rounded sm:row-span-1",
					over && "opacity-50",
				)}
			>
				<FilmIcon aria-hidden className="size-4" />
				{film.cover && (
					<img
						src={film.cover}
						alt=""
						loading="lazy"
						decoding="async"
						width={40}
						height={60}
						className="absolute inset-0 size-full object-cover"
					/>
				)}
			</div>

			<div className="min-w-0">
				<h3
					className={cn(
						"font-medium text-pretty",
						over && "text-muted-foreground",
					)}
				>
					{film.title}
				</h3>
				{film.tags.length > 0 && (
					<ul className="mt-1 flex gap-1">
						{film.tags.map((tag) => (
							<li key={tag}>
								<Badge
									variant="outline"
									className="text-muted-foreground px-1.5 text-xs"
									title="Versione originale"
								>
									{tag}
									<span className="sr-only"> (versione originale)</span>
								</Badge>
							</li>
						))}
					</ul>
				)}
			</div>

			<ul
				aria-label={`Orari di ${film.title}`}
				className="col-start-2 flex flex-wrap gap-1.5 sm:col-start-3 sm:justify-end"
			>
				{film.times.map((time) => {
					const started = hasStarted(time, now);
					return (
						<li key={time}>
							<Badge
								variant={started ? "outline" : "default"}
								className={cn(
									"text-sm font-bold tabular-nums",
									started &&
										"text-muted-foreground font-medium line-through decoration-1",
								)}
							>
								<time>{time}</time>
								{started && <span className="sr-only">, già iniziato</span>}
							</Badge>
						</li>
					);
				})}
			</ul>
		</li>
	);
}
