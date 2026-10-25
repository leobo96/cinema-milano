import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { cn } from "cn";
import { Fragment, useEffect, useRef, useState } from "react";
import { CinemaSection } from "#/components/cinema-section";
import { FeedbackPrompt } from "#/components/feedback/feedback-prompt";
import { FilmGallery } from "#/components/film-gallery";
import { InstallPrompt } from "#/components/install-prompt";
import { NewsletterInterest } from "#/components/newsletter-interest";
import { ViewBar } from "#/components/view-bar";
import { useNow } from "#/hooks/use-now";
import { useScrolledPast } from "#/hooks/use-scrolled-past";
import { useViewPreference, type View } from "#/hooks/use-view-preference";
import {
	bySoonestShow,
	filmDays,
	filmFromDays,
	groupFilms,
	publishedUntil,
	unavailableCinemas,
} from "#/lib/cinemas";
import { showtimesQuery, upcomingQuery } from "#/lib/showtimes-query";
import { isIsoDate, prettyDate } from "#/lib/time";
import { updatedMessage } from "#/lib/updated-message";
import { m } from "#/paraglide/messages";

type Search = { date?: string; film?: string };

const INSTALL_PROMPT_AFTER_CINEMAS = 3;
const withFilm = (previous: Search, key: string | undefined): Search => ({
	...(previous.date != null && { date: previous.date }),
	...(key != null && { film: key }),
});
const largeTitle = "text-[34px] leading-[41px] font-bold tracking-tight";

export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): Search => ({
		...(typeof search.date === "string" && { date: search.date }),
		// The router JSON-parses values, so ?film=1917 arrives as a number.
		...((typeof search.film === "string" ||
			typeof search.film === "number") && {
			film: String(search.film),
		}),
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
						? m.app_title()
						: m.app_title_on_date({ date: prettyDate(loaderData.date) }),
			},
		],
	}),
	component: Home,
	errorComponent: () => (
		<main className="mx-auto flex min-h-[200px] max-w-2xl flex-col items-center justify-center px-5 pt-[env(safe-area-inset-top)] text-center">
			<h1 className={largeTitle}>{m.page_heading()}</h1>
			<p className="text-muted-foreground mt-3 text-[15px] leading-5">
				{m.page_load_error()}
			</p>
			<a
				href="/"
				className="text-primary-ink flex min-h-11 items-center text-[15px] font-semibold"
			>
				{m.page_retry()}
			</a>
		</main>
	),
});

function Home() {
	const { date } = Route.useLoaderDeps();
	const { data } = useSuspenseQuery(showtimesQuery(date));
	const clock = useNow(data.now, data.isToday);
	// Nothing has started yet on a day other than today.
	const now = data.isToday ? clock : null;
	// Ordered by the load-time clock so sections don't jump while reading.
	const cinemas = bySoonestShow(data.cinemas, data.isToday ? data.now : null);
	const films = groupFilms(data.cinemas);
	const unavailable = unavailableCinemas(data.cinemas);
	const { film: filmParam } = Route.useSearch();
	const navigate = Route.useNavigate();
	const router = useRouter();
	const [preferred, setPreferred] = useViewPreference();
	const [visitView, setVisitView] = useState<View | null>(null);
	const [query, setQuery] = useState("");
	const displayEnd = useRef<HTMLSpanElement>(null);
	const pastDisplay = useScrolledPast(displayEnd);
	const upcoming = useQuery({ ...upcomingQuery, enabled: data.isToday });
	const week = upcoming.data ?? null;
	const openFilm =
		!data.isToday || filmParam == null
			? null
			: (films.find((film) => film.key === filmParam) ??
				(week == null ? null : filmFromDays(filmParam, week)));
	const openKey = openFilm?.key;
	const horizon =
		week == null
			? null
			: publishedUntil([{ date: data.date, cinemas: data.cinemas }, ...week]);
	const view = !data.isToday
		? "cinema"
		: openKey != null
			? "film"
			: (visitView ?? preferred);

	const setFilm = (key: string | undefined) =>
		navigate({
			search: (previous) => withFilm(previous, key),
			replace: key == null || openKey != null,
			resetScroll: false,
		});

	useEffect(() => {
		if (filmParam != null && openKey == null && !upcoming.isPending) {
			navigate({
				search: (previous) => withFilm(previous, undefined),
				replace: true,
			});
		}
	}, [filmParam, openKey, upcoming.isPending, navigate]);

	const closeFilm = () => {
		setVisitView("film");
		if (router.history.canGoBack()) router.history.back();
		else setFilm(undefined);
	};

	const changeView = (next: View) => {
		setVisitView(null);
		setQuery("");
		setPreferred(next);
	};

	const changeQuery = (next: string) => {
		setQuery(next);
		if (next !== "") setVisitView("film");
	};

	return (
		<>
			{data.isToday && view === "film" && (
				<div
					aria-hidden
					className={cn(
						"bg-background/85 border-border fixed inset-x-0 top-0 z-10 flex h-24 items-end justify-center border-b pb-3 text-[17px] font-semibold backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-200 motion-reduce:transition-none sm:hidden",
						pastDisplay ? "opacity-100" : "pointer-events-none opacity-0",
					)}
				>
					{m.page_heading_oggi()}
				</div>
			)}
			<header className="relative mx-auto flex min-h-[200px] max-w-5xl flex-col items-center justify-center px-5 pt-[env(safe-area-inset-top)] text-center sm:min-h-0 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-6 sm:gap-y-4 sm:pt-[max(env(safe-area-inset-top),2.5rem)] sm:pb-4 sm:text-left">
				<span
					ref={displayEnd}
					aria-hidden
					className="absolute top-[100px] h-px w-px sm:hidden"
				/>
				<div>
					<h1 className={cn(largeTitle, "text-balance")}>
						{data.isToday ? m.page_heading_oggi() : m.page_heading()}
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
				</div>
				{data.isToday && (
					<ViewBar
						view={view}
						onViewChange={changeView}
						query={query}
						onQueryChange={changeQuery}
					/>
				)}
			</header>

			{view === "cinema" && (
				<nav
					aria-label={m.page_nav_label()}
					className="bg-background/85 sticky top-0 z-10 backdrop-blur-xl backdrop-saturate-150 sm:static sm:bg-transparent sm:backdrop-blur-none"
				>
					<ul className="relative mx-auto flex max-w-2xl gap-2 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
						{cinemas.map((cinema) => (
							<li key={cinema.id} className="flex-none">
								<a
									href={`#${cinema.id}`}
									className={cn(
										"bg-card hover:bg-accent inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[15px] font-medium transition-colors",
										cinema.films.length === 0 && "text-muted-foreground",
									)}
								>
									{cinema.name}
									<span className="text-muted-foreground tabular-nums">
										<ParaglideMessage
											message={m.page_nav_film_count}
											inputs={{ count: cinema.films.length }}
											markup={{
												hidden: ({ children }) => (
													<span className="sr-only">{children}</span>
												),
											}}
										/>
									</span>
								</a>
							</li>
						))}
					</ul>
				</nav>
			)}

			<main className="mx-auto max-w-5xl px-4 pt-4 pb-6">
				<div
					className={cn("space-y-7", view === "cinema" && "mx-auto max-w-2xl")}
				>
					{view === "film" ? (
						<FilmGallery
							films={films}
							query={query}
							open={openFilm}
							horizon={horizon}
							coming={
								week == null || openKey == null ? [] : filmDays(openKey, week)
							}
							weekStatus={upcoming.status}
							onOpen={setFilm}
							unavailable={unavailable}
							now={now}
							today={data.date}
							onClose={closeFilm}
							install={<InstallPrompt />}
							feature={<NewsletterInterest />}
						/>
					) : (
						cinemas.map((cinema, index) => (
							<Fragment key={cinema.id}>
								<CinemaSection
									cinema={cinema}
									now={now}
									isToday={data.isToday}
								/>
								{index ===
									Math.min(INSTALL_PROMPT_AFTER_CINEMAS, cinemas.length) -
										1 && <InstallPrompt />}
							</Fragment>
						))
					)}
					{view === "cinema" && <NewsletterInterest />}
					<FeedbackPrompt />
				</div>
			</main>

			<footer
				className={cn(
					"text-muted-foreground mx-auto max-w-5xl px-5 text-[13px] leading-[18px]",
					data.isToday
						? "pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pb-[max(env(safe-area-inset-bottom),2.5rem)]"
						: "pb-[max(env(safe-area-inset-bottom),2.5rem)]",
				)}
			>
				<UpdatedNote
					updatedAt={data.updatedAt}
					updatedOn={data.updatedOn}
					daysAgo={data.updatedDaysAgo}
				/>
				{now != null && view === "cinema" && <> {m.page_footer_started()}</>}
			</footer>
		</>
	);
}

const updatedTime = {
	time: ({ children }: { children?: React.ReactNode }) => (
		<time className="tabular-nums">{children}</time>
	),
};

function UpdatedNote({
	updatedAt,
	updatedOn,
	daysAgo,
}: {
	updatedAt: string;
	updatedOn: string;
	daysAgo: number;
}) {
	const inputs = { updatedAt, date: prettyDate(updatedOn) };
	return (
		<ParaglideMessage
			message={updatedMessage(daysAgo)}
			inputs={inputs}
			markup={updatedTime}
		/>
	);
}
