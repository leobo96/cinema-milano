import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CalendarBar } from "#/components/calendar-bar";
import { CompactTitleBar } from "#/components/compact-title-bar";
import { FeedbackPrompt } from "#/components/feedback/feedback-prompt";
import { FilmDetail } from "#/components/film-detail";
import { FilmGallery } from "#/components/film-gallery";
import { InfoPopover } from "#/components/info-popover";
import { InstallPrompt } from "#/components/install-prompt";
import { LoadError } from "#/components/load-error";
import { NewsletterInterest } from "#/components/newsletter-interest";
import { ViewBar } from "#/components/view-bar";
import { WeekView } from "#/components/week-view";
import { useCalendarPick } from "#/hooks/use-calendar-pick";
import { useNow } from "#/hooks/use-now";
import { useScrolledPast } from "#/hooks/use-scrolled-past";
import { useViewPreference } from "#/hooks/use-view-preference";
import {
	filmDays,
	filmFromDays,
	groupFilms,
	publishedUntil,
	unavailableCinemas,
	weekDays,
} from "#/lib/cinemas";
import { showtimesQuery, upcomingQuery } from "#/lib/showtimes-query";
import { isIsoDate, prettyDate, weekdayAndDay } from "#/lib/time";
import { updatedMessage } from "#/lib/updated-message";
import { m } from "#/paraglide/messages";

type Search = { date?: string; film?: string };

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
	errorComponent: LoadError,
});

const weekHintSeenKey = "week-hint-seen";

function Home() {
	const { date } = Route.useLoaderDeps();
	const { data } = useSuspenseQuery(showtimesQuery(date));
	const clock = useNow(data.now, data.isToday);
	// Nothing has started yet on a day other than today.
	const now = data.isToday ? clock : null;
	const films = groupFilms(data.cinemas);
	const unavailable = unavailableCinemas(data.cinemas);
	const { film: filmParam } = Route.useSearch();
	const navigate = Route.useNavigate();
	const router = useRouter();
	const [preferred, setPreferred] = useViewPreference();
	const [query, setQuery] = useState("");
	const [searching, setSearching] = useState(false);
	const [infoOpen, setInfoOpen] = useState(false);
	const displayEnd = useRef<HTMLSpanElement>(null);
	const pastDisplay = useScrolledPast(displayEnd);
	const picker = useCalendarPick(data.date);
	const upcoming = useQuery({ ...upcomingQuery, enabled: data.isToday });
	const week = upcoming.data ?? null;
	const view = data.isToday ? preferred : "oggi";
	const openFilm =
		!data.isToday || filmParam == null
			? null
			: (films.find((film) => film.key === filmParam) ??
				(week == null ? null : filmFromDays(filmParam, week)));
	const openKey = openFilm?.key;
	const allDays = [{ date: data.date, cinemas: data.cinemas }, ...(week ?? [])];
	const horizon = week == null ? null : publishedUntil(allDays);
	const tomorrow = week?.[0];
	const tomorrowFilms =
		tomorrow == null
			? null
			: { date: tomorrow.date, films: groupFilms(tomorrow.cinemas) };

	useEffect(() => {
		if (view !== "settimana") return;
		try {
			if (localStorage.getItem(weekHintSeenKey) != null) return;
			localStorage.setItem(weekHintSeenKey, "1");
			setInfoOpen(true);
		} catch {}
	}, [view]);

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
		if (router.history.canGoBack()) router.history.back();
		else setFilm(undefined);
	};

	const title = !data.isToday
		? m.page_heading()
		: view === "settimana"
			? m.week_title()
			: m.page_heading_oggi();
	const collapsed = searching && data.isToday;

	return (
		<>
			{data.isToday && (
				<CompactTitleBar title={title} visible={pastDisplay || collapsed} />
			)}
			<header
				className={cn(
					"relative mx-auto flex min-h-[200px] max-w-5xl flex-col items-center justify-center px-5 pt-[env(safe-area-inset-top)] text-center sm:min-h-0 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-6 sm:gap-y-4 sm:pt-[max(env(safe-area-inset-top),2.5rem)] sm:pb-4 sm:text-left",
					collapsed && "max-sm:min-h-24",
				)}
			>
				<span
					ref={displayEnd}
					aria-hidden
					className="absolute top-[100px] h-px w-px sm:hidden"
				/>
				<div className={cn(collapsed && "max-sm:sr-only")}>
					<h1 className={cn(largeTitle, "text-balance")}>{title}</h1>
					<p className="text-muted-foreground mt-1 text-[17px] first-letter:uppercase">
						{view === "settimana" ? (
							horizon != null && (
								<span className="inline-flex items-center gap-0.5">
									{m.film_detail_published_until({
										day: weekdayAndDay(horizon),
									})}
									<InfoPopover
										label={m.week_hint_label()}
										open={infoOpen}
										onOpenChange={setInfoOpen}
									>
										{m.week_hint()}
									</InfoPopover>
								</span>
							)
						) : (
							<>
								<time dateTime={data.date}>{prettyDate(data.date)}</time>
								{now != null && (
									<>
										{" · "}
										<time className="tabular-nums">{now}</time>
									</>
								)}
							</>
						)}
					</p>
				</div>
				{data.isToday && (
					<ViewBar
						view={view}
						onViewChange={setPreferred}
						query={query}
						onQueryChange={setQuery}
						searching={searching}
						onSearchingChange={setSearching}
					/>
				)}
			</header>

			<main className="mx-auto max-w-5xl px-4 pt-4 pb-6">
				<div className="space-y-7">
					{view === "settimana" ? (
						<div className="mx-auto max-w-2xl">
							<WeekView
								days={weekDays(allDays)}
								today={data.date}
								now={now}
								query={query}
								weekStatus={upcoming.status}
								onOpenFilm={setFilm}
								picker={picker}
							/>
						</div>
					) : (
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
							tomorrow={tomorrowFilms}
							onOpenWeek={() => setPreferred("settimana")}
						/>
					)}
					{view === "settimana" && openFilm != null && (
						<FilmDetail
							film={openFilm}
							now={now}
							today={data.date}
							horizon={horizon}
							coming={
								week == null || openKey == null ? [] : filmDays(openKey, week)
							}
							weekStatus={upcoming.status}
							onClose={closeFilm}
						/>
					)}
					{view === "oggi" && data.isToday && (
						<Link
							to="/cinema"
							className="bg-card flex min-h-14 items-center gap-3 rounded-2xl px-4 py-2.5"
						>
							<span className="min-w-0 flex-1">
								<span className="block text-[17px] leading-[22px] font-semibold">
									{m.esplora_title()}
								</span>
								<span className="text-muted-foreground block text-[13px] leading-[18px]">
									{m.esplora_state({ count: data.cinemas.length })}
								</span>
							</span>
							<ChevronRight
								aria-hidden
								className="text-muted-foreground size-[18px] flex-none"
							/>
						</Link>
					)}
					<FeedbackPrompt />
				</div>
			</main>

			{view === "settimana" && picker.pick != null && (
				<div className="fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-20 sm:bottom-0">
					<div className="mx-auto max-w-2xl">
						<CalendarBar picker={picker} />
					</div>
				</div>
			)}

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
