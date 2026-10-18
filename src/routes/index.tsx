import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { cn } from "cn";
import { Fragment } from "react";
import { CinemaSection } from "#/components/cinema-section";
import { FeedbackPrompt } from "#/components/feedback/feedback-prompt";
import { InstallPrompt } from "#/components/install-prompt";
import { NewsletterInterest } from "#/components/newsletter-interest";
import { useNow } from "#/hooks/use-now";
import { bySoonestShow } from "#/lib/cinemas";
import { showtimesQuery } from "#/lib/showtimes-query";
import { isIsoDate, prettyDate } from "#/lib/time";
import { m } from "#/paraglide/messages";

type Search = { date?: string };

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
						? m.app_title()
						: m.app_title_on_date({ date: prettyDate(loaderData.date) }),
			},
		],
	}),
	component: Home,
	errorComponent: () => (
		<main className="mx-auto max-w-2xl px-5 pt-12">
			<h1 className={largeTitle}>{m.page_heading()}</h1>
			<p className="text-muted-foreground mt-3 text-[17px]">
				<ParaglideMessage
					message={m.page_load_error}
					markup={{
						retry: ({ children }) => (
							<a
								href="/"
								className="text-primary-ink font-medium underline underline-offset-4"
							>
								{children}
							</a>
						),
					}}
				/>
			</p>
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

	return (
		<>
			<header className="mx-auto max-w-2xl px-5 pt-[max(env(safe-area-inset-top),2.5rem)] pb-4">
				<h1 className={cn(largeTitle, "text-balance")}>
					{data.isToday ? (
						<ParaglideMessage
							message={m.page_heading_today}
							markup={{
								accent: ({ children }) => (
									<span className="text-primary-display">{children}</span>
								),
							}}
						/>
					) : (
						m.page_heading()
					)}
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
				<NewsletterInterest />
				<FeedbackPrompt />
			</main>

			<footer className="text-muted-foreground mx-auto max-w-2xl px-5 pb-[max(env(safe-area-inset-bottom),2.5rem)] text-[13px] leading-[18px]">
				<ParaglideMessage
					message={m.page_footer_source}
					inputs={{ updatedAt: data.updatedAt }}
					markup={{
						time: ({ children }) => (
							<time className="tabular-nums">{children}</time>
						),
					}}
				/>
				{now != null && <> {m.page_footer_started()}</>}
				<a
					href="https://www.plannix.co/"
					target="_blank"
					rel="noreferrer"
					className="hover:text-foreground mt-1 flex min-h-11 w-fit items-center gap-1.5 transition-colors"
				>
					<img
						src="/plannix-icon.png"
						alt=""
						width={18}
						height={18}
						className="size-[18px]"
					/>
					<ParaglideMessage
						message={m.page_footer_sponsor}
						markup={{
							name: ({ children }) => (
								<span className="text-foreground font-semibold">
									{children}
								</span>
							),
						}}
					/>
					<span className="sr-only">{m.cinema_new_tab()}</span>
				</a>
			</footer>
		</>
	);
}
