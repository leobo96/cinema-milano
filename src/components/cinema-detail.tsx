import { Info } from "lucide-react";
import { Fragment, useState } from "react";
import { CalendarBar } from "#/components/calendar-bar";
import { CinemaAvatar } from "#/components/cinema-avatar";
import { CinemaFilmRow } from "#/components/cinema-film-row";
import { CinemaNotice } from "#/components/cinema-notice";
import {
	CalendarHint,
	DaySection,
	dayWords,
	WeekStatus,
} from "#/components/day-section";
import { DetailSheet } from "#/components/detail-sheet";
import { SheetTitle } from "#/components/ui/sheet";
import { useCalendarPick } from "#/hooks/use-calendar-pick";
import { cinemaWeek, type ListingSnapshot, type WeekDay } from "#/lib/cinemas";
import { placeLine } from "#/lib/place-line";
import { weekdayAndDay } from "#/lib/time";
import { m } from "#/paraglide/messages";

/** A cinema's week: today's films, then each coming day. */
export function CinemaDetail({
	cinema,
	now,
	today,
	horizon,
	week,
	weekStatus,
	onClose,
}: {
	cinema: ListingSnapshot | null;
	now: string | null;
	/** Today, YYYY-MM-DD. */
	today: string;
	horizon: string | null;
	week: WeekDay[];
	weekStatus: "pending" | "error" | "success";
	onClose: () => void;
}) {
	const [shown, setShown] = useState(cinema);
	const picker = useCalendarPick(today);
	if (cinema != null && cinema !== shown) {
		setShown(cinema);
		picker.reset();
	}

	const coming = shown == null ? null : cinemaWeek(shown.id, week);
	const days = [
		{ date: today, films: shown?.films ?? [] },
		...(coming?.days ?? []),
	];
	const area =
		shown == null
			? ""
			: placeLine(shown.neighbourhood, shown.ticketUrl == null);

	return (
		<DetailSheet
			open={cinema != null}
			onClose={onClose}
			resetKey={shown?.id}
			restoreFocus={() =>
				shown == null
					? null
					: document.querySelector<HTMLElement>(
							`[data-cinema-id="${CSS.escape(shown.id)}"]`,
						)
			}
			header={
				shown && (
					<>
						<CinemaAvatar
							id={shown.id}
							name={shown.name}
							className="size-16 text-xl"
						/>
						<div className="min-w-0 flex-1">
							<SheetTitle className="text-[22px] leading-7 font-bold tracking-tight text-pretty break-words">
								{shown.name}
							</SheetTitle>
							{area !== "" && (
								<p className="text-muted-foreground text-[15px] leading-5">
									{area}
								</p>
							)}
							{horizon != null && (
								<p className="text-muted-foreground text-[15px] leading-5">
									{m.film_detail_published_until({
										day: weekdayAndDay(horizon),
									})}
								</p>
							)}
						</div>
					</>
				)
			}
			footer={picker.pick == null ? null : <CalendarBar picker={picker} />}
		>
			{shown != null && (
				<>
					{days.map((day, index) => {
						const isToday = day.date === today;
						const words = dayWords(day.date, today);
						return (
							<Fragment key={day.date}>
								<DaySection date={day.date} today={today}>
									{day.films.length === 0 ? (
										<li>
											<CinemaNotice cinema={shown} isToday />
										</li>
									) : (
										day.films.map((film) => (
											<CinemaFilmRow
												key={`${film.title}|${film.tags.join()}|${film.times.join()}`}
												film={film}
												cinema={shown}
												date={day.date}
												dayLabel={words.spoken}
												now={isToday ? now : null}
												picker={picker}
											/>
										))
									)}
								</DaySection>
								{index === 0 && <CalendarHint />}
							</Fragment>
						);
					})}
					{coming?.notice != null && (
						<p className="text-muted-foreground mt-6 flex items-start gap-3 px-4 text-[15px]">
							<Info aria-hidden className="mt-0.5 size-5 flex-none" />
							<span className="min-w-0 break-words">{coming.notice}</span>
						</p>
					)}
					<WeekStatus status={weekStatus} />
				</>
			)}
		</DetailSheet>
	);
}
