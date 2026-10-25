import { ChevronRight } from "lucide-react";
import { CinemaAvatar } from "#/components/cinema-avatar";
import { CinemaFilmRow } from "#/components/cinema-film-row";
import { CinemaNotice } from "#/components/cinema-notice";
import type { CalendarPicker } from "#/hooks/use-calendar-pick";
import { type ListingSnapshot, upcomingFirst } from "#/lib/cinemas";
import { placeLine } from "#/lib/place-line";
import { m } from "#/paraglide/messages";

/** A cinema with today's films; its header opens the cinema's week. */
export function CinemaCard({
	cinema,
	today,
	now,
	picker,
	onOpen,
}: {
	cinema: ListingSnapshot;
	today: string;
	now: string | null;
	picker: CalendarPicker;
	onOpen: () => void;
}) {
	const hasFilms = !cinema.error && !cinema.notice && cinema.films.length > 0;
	const area = placeLine(cinema.neighbourhood, cinema.ticketUrl == null);

	return (
		<section
			aria-label={cinema.name}
			className="bg-card overflow-hidden rounded-2xl"
		>
			<button
				type="button"
				data-cinema-id={cinema.id}
				onClick={onOpen}
				className="flex w-full items-center gap-3 px-4 py-3 text-left"
			>
				<CinemaAvatar
					id={cinema.id}
					name={cinema.name}
					className="size-10 text-[15px]"
				/>
				<span className="min-w-0 flex-1">
					<span className="block text-[17px] leading-[22px] font-semibold text-pretty break-words">
						{cinema.name}
					</span>
					{area !== "" && (
						<span className="text-muted-foreground block text-[13px] leading-[18px]">
							{area}
						</span>
					)}
				</span>
				<ChevronRight
					aria-hidden
					className="text-muted-foreground size-[18px] flex-none"
				/>
			</button>
			<div className="border-border border-t">
				{hasFilms ? (
					<ul className="divide-border divide-y">
						{upcomingFirst(cinema.films, now).map((film) => (
							<CinemaFilmRow
								key={`${film.title}|${film.tags.join()}|${film.times.join()}`}
								film={film}
								cinema={cinema}
								date={today}
								dayLabel={m.calendar_today()}
								now={now}
								picker={picker}
							/>
						))}
					</ul>
				) : (
					<CinemaNotice cinema={cinema} isToday />
				)}
			</div>
		</section>
	);
}
