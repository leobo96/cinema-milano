import { ArrowUpRight } from "lucide-react";
import { ShowTime } from "#/components/show-time";
import { VersionTag } from "#/components/version-tag";
import { capture } from "#/lib/analytics";
import { shortCinemaName } from "#/lib/cinema-names";
import type { FilmScreening } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

/** A cinema's times for one film on one day; `first` rows also say how to book. */
export function ScreeningRow({
	screening,
	filmKey,
	title,
	now,
	first,
}: {
	screening: FilmScreening;
	filmKey: string;
	title: string;
	now: string | null;
	first: boolean;
}) {
	const name = shortCinemaName(screening.cinemaId, screening.cinemaName);
	const noBooking = first && screening.ticketUrl == null;
	const place = [
		screening.neighbourhood,
		noBooking ? m.film_detail_no_booking() : "",
	]
		.filter((part) => part !== "")
		.join(" · ");

	return (
		<li className="flex flex-col gap-2 px-4 py-3">
			<div className="flex items-center gap-3">
				<span
					aria-hidden
					className="bg-secondary text-muted-foreground flex size-8 flex-none items-center justify-center rounded-full text-[13px] font-semibold"
				>
					{name.slice(0, 2)}
				</span>
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
						<h4 className="min-w-0 text-[15px] leading-5 font-semibold text-pretty break-words">
							{name}
						</h4>
						{screening.tags.map((tag) => (
							<VersionTag key={tag} tag={tag} />
						))}
					</div>
					{place !== "" && (
						<p className="text-muted-foreground text-[13px] leading-[18px]">
							{place}
						</p>
					)}
				</div>
				{first && screening.ticketUrl != null && (
					<a
						href={screening.ticketUrl}
						onClick={() =>
							capture("booking_link_opened", {
								cinema_id: screening.cinemaId,
								film_key: filmKey,
								scope: screening.scope,
							})
						}
						target="_blank"
						rel="noreferrer"
						className="text-primary-ink inline-flex min-h-11 flex-none items-center gap-1 text-[15px] font-semibold"
					>
						{m.cinema_tickets()}
						<ArrowUpRight aria-hidden className="size-4" />
						<span className="sr-only">{m.cinema_new_tab()}</span>
					</a>
				)}
			</div>
			<ul
				aria-label={m.film_times_label({ title })}
				className="flex flex-wrap items-center gap-2"
			>
				{screening.times.map((time) => (
					<ShowTime key={time} time={time} now={now} />
				))}
			</ul>
		</li>
	);
}
