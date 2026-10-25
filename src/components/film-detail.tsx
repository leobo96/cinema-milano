import { Fragment, useEffect, useState } from "react";
import { CalendarBar } from "#/components/calendar-bar";
import {
	CalendarHint,
	DaySection,
	dayWords,
	WeekStatus,
} from "#/components/day-section";
import { DetailSheet } from "#/components/detail-sheet";
import { Poster } from "#/components/poster";
import { ScreeningRow } from "#/components/screening-row";
import { SheetTitle } from "#/components/ui/sheet";
import { useCalendarPick } from "#/hooks/use-calendar-pick";
import { capture } from "#/lib/analytics";
import {
	cinemaCount,
	type FilmDay,
	type FilmGroup,
	filmSections,
} from "#/lib/cinemas";
import { weekdayAndDay } from "#/lib/time";
import { m } from "#/paraglide/messages";

export function FilmDetail({
	film,
	now,
	today,
	horizon,
	coming,
	weekStatus,
	onClose,
}: {
	film: FilmGroup | null;
	now: string | null;
	/** Today, YYYY-MM-DD. */
	today: string;
	/** The last published day (YYYY-MM-DD), once the week has loaded. */
	horizon: string | null;
	/** The film's coming days, once the week has loaded. */
	coming: FilmDay[];
	weekStatus: "pending" | "error" | "success";
	onClose: () => void;
}) {
	const [shown, setShown] = useState(film);
	const picker = useCalendarPick(today);
	if (film != null && film !== shown) {
		setShown(film);
		picker.reset();
	}
	const openKey = film?.key;
	const shownCinemas = shown == null ? 0 : cinemaCount(shown);
	useEffect(() => {
		if (openKey != null) {
			capture("film_opened", { film_key: openKey, cinema_count: shownCinemas });
		}
	}, [openKey, shownCinemas]);

	const sections = shown == null ? [] : filmSections(shown.screenings, coming);
	return (
		<DetailSheet
			open={film != null}
			onClose={onClose}
			resetKey={shown?.key}
			restoreFocus={() =>
				shown == null
					? null
					: document.querySelector<HTMLElement>(
							`[data-film-key="${CSS.escape(shown.key)}"]`,
						)
			}
			header={
				shown && (
					<>
						<Poster
							cover={shown.cover}
							lazy={false}
							className="h-24 w-16 rounded-[10px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10"
						/>
						<div className="min-w-0 flex-1">
							<SheetTitle className="text-[22px] leading-7 font-bold tracking-tight text-pretty break-words">
								{shown.title}
							</SheetTitle>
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
					{sections.map((section, index) => {
						const date = section.date ?? today;
						return (
							<Fragment key={date}>
								<DaySection date={date} today={today}>
									{section.screenings.map(({ first, ...screening }) => (
										<ScreeningRow
											key={`${screening.cinemaId}|${screening.tags.join()}|${screening.times.join()}`}
											screening={screening}
											filmKey={shown.key}
											title={shown.title}
											date={date}
											dayLabel={dayWords(date, today).spoken}
											now={section.date == null ? now : null}
											first={first}
											picker={picker}
										/>
									))}
								</DaySection>
								{index === 0 && <CalendarHint />}
							</Fragment>
						);
					})}
					<WeekStatus status={weekStatus} />
				</>
			)}
		</DetailSheet>
	);
}
