import { cn } from "cn";
import { Fragment } from "react";
import { CinemaAvatar } from "#/components/cinema-avatar";
import { CalendarHint, dayWords, WeekStatus } from "#/components/day-section";
import { PickTimes } from "#/components/pick-times";
import { Poster } from "#/components/poster";
import { VersionTag } from "#/components/version-tag";
import type { CalendarPicker } from "#/hooks/use-calendar-pick";
import { shortCinemaName } from "#/lib/cinema-names";
import {
	type FilmGroup,
	filmTags,
	type WeekDay,
	weekFilms,
} from "#/lib/cinemas";
import { dayOfMonth, weekdayShort } from "#/lib/time";
import { m } from "#/paraglide/messages";

/** The week day by day: a card per day, its films, and each film's cinemas with their times. */
export function WeekView({
	days,
	today,
	now,
	query,
	weekStatus,
	onOpenFilm,
	picker,
}: {
	/** From today through the last day with any film. */
	days: WeekDay[];
	today: string;
	now: string | null;
	query: string;
	weekStatus: "pending" | "error" | "success";
	onOpenFilm: (key: string) => void;
	picker: CalendarPicker;
}) {
	const shown = weekFilms(days, query);
	const searching = query !== "";

	if (searching && shown.length === 0) {
		return (
			<output className="text-muted-foreground block px-6 pt-10 text-center text-[15px] leading-5">
				{m.gallery_none_found()}
			</output>
		);
	}

	return (
		<div className="flex flex-col gap-5">
			{shown.map((day, index) => {
				const isToday = day.date === today;
				const words = dayWords(day.date, today);
				return (
					<Fragment key={day.date}>
						<section
							aria-label={words.heading}
							className="flex items-start gap-3"
						>
							<div className="sticky top-28 flex w-11 flex-none flex-col items-center pt-2.5 sm:top-4">
								<span
									className={cn(
										"text-xs leading-[14px] font-semibold tracking-[0.04em] uppercase",
										isToday ? "text-foreground" : "text-muted-foreground",
									)}
								>
									{isToday ? m.film_detail_today() : weekdayShort(day.date)}
								</span>
								<span className="text-[22px] leading-7 font-bold tabular-nums">
									{dayOfMonth(day.date)}
								</span>
							</div>
							<ul className="bg-card divide-border min-w-0 flex-1 divide-y overflow-hidden rounded-2xl">
								{day.partial && !searching && (
									<li className="text-muted-foreground px-3.5 py-2.5 text-[13px] leading-[18px]">
										{m.week_partial()}
									</li>
								)}
								{day.films.length === 0 && (
									<li className="text-muted-foreground px-3.5 py-3 text-[13px] leading-[18px]">
										{m.week_day_empty()}
									</li>
								)}
								{day.films.map((film) => (
									<WeekFilm
										key={film.key}
										film={film}
										date={day.date}
										dayLabel={words.spoken}
										now={isToday ? now : null}
										onOpenFilm={onOpenFilm}
										picker={picker}
									/>
								))}
							</ul>
						</section>
						{index === 0 && <CalendarHint />}
					</Fragment>
				);
			})}
			<WeekStatus status={weekStatus} />
		</div>
	);
}

function WeekFilm({
	film,
	date,
	dayLabel,
	now,
	onOpenFilm,
	picker,
}: {
	film: FilmGroup;
	date: string;
	dayLabel: string;
	now: string | null;
	onOpenFilm: (key: string) => void;
	picker: CalendarPicker;
}) {
	return (
		<li className="flex flex-col gap-2 px-3.5 py-3">
			<button
				type="button"
				data-film-key={film.key}
				onClick={() => onOpenFilm(film.key)}
				className="flex min-h-12 items-center gap-3 text-left"
			>
				<Poster
					cover={film.cover}
					className="h-12 w-8 rounded-[5px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10"
				/>
				<span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 text-[17px] leading-[22px] font-semibold">
					<span className="min-w-0 text-pretty break-words">{film.title}</span>
					{filmTags(film).map((tag) => (
						<VersionTag key={tag} tag={tag} />
					))}
				</span>
			</button>
			<ul className="flex flex-col gap-2">
				{film.screenings.map((screening) => {
					const name = shortCinemaName(
						screening.cinemaId,
						screening.cinemaName,
					);
					return (
						<li
							key={`${screening.cinemaId}|${screening.tags.join()}|${screening.times.join()}`}
							className="grid grid-cols-[max-content_minmax(0,1fr)] items-start gap-x-3"
						>
							<span className="flex h-8 max-w-[120px] items-center gap-1.5 text-[13px] leading-[18px] font-semibold">
								<CinemaAvatar
									id={screening.cinemaId}
									name={screening.cinemaName}
									className="size-5 text-[9px]"
								/>
								<span className="truncate">{name}</span>
							</span>
							<PickTimes
								times={screening.times}
								now={now}
								show={{
									filmKey: film.key,
									title: film.title,
									cinemaId: screening.cinemaId,
									cinemaName: screening.cinemaName,
									neighbourhood: screening.neighbourhood,
									ticketUrl: screening.ticketUrl,
									scope: screening.scope,
									date,
								}}
								dayLabel={dayLabel}
								cinemaLabel={name}
								picker={picker}
							/>
						</li>
					);
				})}
			</ul>
		</li>
	);
}
