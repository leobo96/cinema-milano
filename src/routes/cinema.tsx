import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Fragment, useRef, useState } from "react";
import { CalendarBar } from "#/components/calendar-bar";
import { CinemaCard } from "#/components/cinema-card";
import { CinemaDetail } from "#/components/cinema-detail";
import { CompactTitleBar } from "#/components/compact-title-bar";
import { CalendarHint } from "#/components/day-section";
import { LoadError } from "#/components/load-error";
import { useCalendarPick } from "#/hooks/use-calendar-pick";
import { useNow } from "#/hooks/use-now";
import { useScrolledPast } from "#/hooks/use-scrolled-past";
import { bySoonestShow, publishedUntil } from "#/lib/cinemas";
import { showtimesQuery, upcomingQuery } from "#/lib/showtimes-query";
import { prettyDate } from "#/lib/time";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/cinema")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(showtimesQuery(undefined)),
	head: () => ({ meta: [{ title: m.esplora_title() }] }),
	component: Esplora,
	errorComponent: LoadError,
});

function Esplora() {
	const { data } = useSuspenseQuery(showtimesQuery(undefined));
	const upcoming = useQuery(upcomingQuery);
	const now = useNow(data.now, true);
	const cinemas = bySoonestShow(data.cinemas, data.now);
	const [openId, setOpenId] = useState<string | null>(null);
	const picker = useCalendarPick(data.date);
	const displayEnd = useRef<HTMLSpanElement>(null);
	const pastDisplay = useScrolledPast(displayEnd);
	const week = upcoming.data ?? [];
	const horizon =
		upcoming.data == null
			? null
			: publishedUntil([{ date: data.date, cinemas: data.cinemas }, ...week]);

	return (
		<>
			<CompactTitleBar title={m.esplora_title()} visible={pastDisplay} />
			<Link
				to="/"
				aria-label={m.esplora_back()}
				className="bg-secondary text-foreground fixed top-[calc(env(safe-area-inset-top)+0.5rem)] left-3 z-20 flex size-11 items-center justify-center rounded-full"
			>
				<ChevronLeft aria-hidden className="size-6" />
			</Link>
			<header className="relative mx-auto flex min-h-[200px] max-w-2xl flex-col items-center justify-center px-5 pt-[env(safe-area-inset-top)] text-center">
				<span
					ref={displayEnd}
					aria-hidden
					className="absolute top-[100px] h-px w-px"
				/>
				<h1 className="text-[34px] leading-[41px] font-bold tracking-tight">
					{m.esplora_title()}
				</h1>
				<p className="text-muted-foreground mt-1 text-[17px]">
					{m.esplora_state({ count: data.cinemas.length })}
				</p>
				<p className="sr-only">{prettyDate(data.date)}</p>
			</header>
			<main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 pt-4 pb-40">
				{cinemas.map((cinema, index) => (
					<Fragment key={cinema.id}>
						<CinemaCard
							cinema={cinema}
							today={data.date}
							now={now}
							picker={picker}
							onOpen={() => setOpenId(cinema.id)}
						/>
						{index === 0 && <CalendarHint />}
					</Fragment>
				))}
			</main>
			{picker.pick != null && (
				<div className="from-background fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t to-transparent pt-4">
					<div className="mx-auto max-w-2xl">
						<CalendarBar picker={picker} />
					</div>
				</div>
			)}
			<CinemaDetail
				cinema={data.cinemas.find((cinema) => cinema.id === openId) ?? null}
				now={now}
				today={data.date}
				horizon={horizon}
				week={week}
				weekStatus={upcoming.status}
				onClose={() => setOpenId(null)}
			/>
		</>
	);
}
