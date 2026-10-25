import { cn } from "cn";
import { CalendarPlus, XIcon } from "lucide-react";
import {
	Fragment,
	type PointerEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { CalendarBar } from "#/components/calendar-bar";
import { Poster } from "#/components/poster";
import { ScreeningRow } from "#/components/screening-row";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetTitle,
} from "#/components/ui/sheet";
import { useCalendarPick } from "#/hooks/use-calendar-pick";
import { useMediaQuery } from "#/hooks/use-media-query";
import { capture } from "#/lib/analytics";
import {
	cinemaCount,
	type FilmDay,
	type FilmGroup,
	filmSections,
} from "#/lib/cinemas";
import { openInCalendar } from "#/lib/open-in-calendar";
import { shortWeekdayAndDay, weekdayAndDay } from "#/lib/time";
import { m } from "#/paraglide/messages";

const DISMISS_DISTANCE_PX = 90;
const DISMISS_VELOCITY_PX_PER_MS = 0.5;
const DISMISS_MS = 200;
const SPRING_BACK_MS = 250;
const springEase = "cubic-bezier(0.32, 0.72, 0, 1)";

type Drag = { startY: number; lastY: number; lastTime: number; speed: number };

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
	const [expanded, setExpanded] = useState(false);
	const picker = useCalendarPick();
	if (film != null && film !== shown) {
		setShown(film);
		setExpanded(false);
		picker.reset();
	}
	const isWide = useMediaQuery("(min-width: 640px)");
	const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
	const sheetRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);

	const openKey = film?.key;
	const shownCinemas = shown == null ? 0 : cinemaCount(shown);
	useEffect(() => {
		if (openKey != null) {
			capture("film_opened", { film_key: openKey, cinema_count: shownCinemas });
		}
	}, [openKey, shownCinemas]);

	const startDrag = (event: PointerEvent<HTMLDivElement>) => {
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = {
			startY: event.clientY,
			lastY: event.clientY,
			lastTime: event.timeStamp,
			speed: 0,
		};
	};

	const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
		const sheet = sheetRef.current;
		const current = drag.current;
		if (sheet == null || current == null) return;
		const elapsed = event.timeStamp - current.lastTime;
		if (elapsed > 0) current.speed = (event.clientY - current.lastY) / elapsed;
		current.lastY = event.clientY;
		current.lastTime = event.timeStamp;
		sheet.style.transition = "none";
		sheet.style.transform = `translateY(${Math.max(0, event.clientY - current.startY)}px)`;
	};

	const endDrag = (event: PointerEvent<HTMLDivElement>) => {
		const sheet = sheetRef.current;
		const current = drag.current;
		drag.current = null;
		if (sheet == null || current == null) return;
		const distance = Math.max(0, event.clientY - current.startY);
		const dismiss =
			distance > DISMISS_DISTANCE_PX ||
			(distance > 0 && current.speed > DISMISS_VELOCITY_PX_PER_MS);
		if (!dismiss) {
			sheet.style.transition = reducedMotion
				? "none"
				: `transform ${SPRING_BACK_MS}ms ${springEase}`;
			sheet.style.transform = "translateY(0)";
			return;
		}
		if (reducedMotion) {
			onClose();
			return;
		}
		sheet.style.transition = `transform ${DISMISS_MS}ms ease-out`;
		sheet.style.transform = "translateY(100%)";
		setTimeout(() => {
			sheet.style.visibility = "hidden";
			onClose();
		}, DISMISS_MS);
	};

	const sections = shown == null ? [] : filmSections(shown.screenings, coming);
	const { pick } = picker;
	const whenOf = (date: string, time: string) =>
		m.calendar_when({
			day: date === today ? m.calendar_today() : shortWeekdayAndDay(date),
			time,
		});
	const openPick = () => {
		if (pick == null) return;
		const method = openInCalendar(pick);
		capture("calendar_added", {
			cinema_id: pick.cinemaId,
			film_key: pick.filmKey,
			method,
		});
		picker.markOpened(pick);
	};

	return (
		<Sheet open={film != null} onOpenChange={(open) => !open && onClose()}>
			<SheetContent
				ref={sheetRef}
				side={isWide ? "right" : "bottom"}
				showCloseButton={false}
				aria-describedby={undefined}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					if (shown == null) return;
					document
						.querySelector<HTMLElement>(
							`[data-film-key="${CSS.escape(shown.key)}"]`,
						)
						?.focus();
				}}
				className={cn(
					"gap-0 border-white/70 bg-[rgba(242,242,247,0.86)] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] backdrop-blur-[28px] backdrop-saturate-[180%] data-[state=closed]:duration-300 data-[state=open]:duration-300 dark:border-white/15 dark:bg-[rgba(28,28,30,0.86)]",
					"motion-reduce:data-[state=closed]:fade-out-0 motion-reduce:data-[state=closed]:slide-out-to-bottom-0 motion-reduce:data-[state=closed]:slide-out-to-right-0 motion-reduce:data-[state=open]:fade-in-0 motion-reduce:data-[state=open]:slide-in-from-bottom-0 motion-reduce:data-[state=open]:slide-in-from-right-0",
					isWide
						? "w-[420px] sm:max-w-none"
						: cn(
								"rounded-t-[22px] transition-[max-height] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
								expanded
									? "max-h-[calc(100dvh-72px)]"
									: "max-h-[calc(100dvh-184px)]",
							),
				)}
			>
				{!isWide && (
					<div
						onPointerDown={startDrag}
						onPointerMove={moveDrag}
						onPointerUp={endDrag}
						onPointerCancel={endDrag}
						className="flex h-6 flex-none touch-none items-center justify-center"
					>
						<div
							aria-hidden
							className="bg-foreground/25 h-[5px] w-9 rounded-full"
						/>
					</div>
				)}
				{shown != null && (
					<>
						<header
							className={cn(
								"flex flex-none items-center gap-3 px-4 pb-3",
								isWide ? "pt-5" : "pt-1",
							)}
						>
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
							<SheetClose className="bg-secondary text-muted-foreground hover:text-foreground flex size-11 flex-none items-center justify-center self-start rounded-full transition-colors">
								<XIcon aria-hidden className="size-5" />
								<span className="sr-only">{m.film_detail_close()}</span>
							</SheetClose>
						</header>
						<div
							onScroll={(event) =>
								setExpanded(event.currentTarget.scrollTop > 0)
							}
							className={cn(
								"min-h-0 overflow-y-auto px-4",
								pick == null
									? "pb-[max(env(safe-area-inset-bottom),1rem)]"
									: "pb-2",
							)}
						>
							{sections.map((section, index) => {
								const date = section.date ?? today;
								const label =
									section.date == null
										? m.film_detail_today()
										: weekdayAndDay(section.date);
								return (
									<Fragment key={section.date ?? "today"}>
										<section aria-label={label}>
											<h3 className="text-muted-foreground px-4 pt-6 pb-2 text-[13px] leading-[18px] font-semibold tracking-[0.02em] uppercase first:pt-0">
												{label}
											</h3>
											<ul className="bg-card divide-border divide-y overflow-hidden rounded-2xl">
												{section.screenings.map(({ first, ...screening }) => (
													<ScreeningRow
														key={`${screening.cinemaId}|${screening.tags.join()}|${screening.times.join()}`}
														screening={screening}
														filmKey={shown.key}
														title={shown.title}
														date={date}
														dayLabel={
															section.date == null
																? m.calendar_today()
																: weekdayAndDay(section.date)
														}
														now={section.date == null ? now : null}
														first={first}
														picker={picker}
													/>
												))}
											</ul>
										</section>
										{index === 0 && (
											<p className="text-muted-foreground flex items-center gap-1.5 pl-4 text-[13px] leading-[18px]">
												<CalendarPlus aria-hidden className="size-3.5" />
												{m.calendar_hint()}
											</p>
										)}
									</Fragment>
								);
							})}
							{weekStatus === "pending" && (
								<div
									aria-hidden
									className="bg-card mt-4 h-[104px] animate-pulse rounded-2xl motion-reduce:animate-none"
								/>
							)}
							{weekStatus === "error" && (
								<output className="text-muted-foreground block px-6 pt-6 text-center text-[15px] leading-5">
									{m.film_detail_week_unavailable()}
								</output>
							)}
						</div>
						{pick != null && (
							<CalendarBar
								pick={pick}
								when={whenOf(pick.date, pick.time)}
								opened={picker.isOpened(pick)}
								onOpen={openPick}
							/>
						)}
					</>
				)}
			</SheetContent>
		</Sheet>
	);
}
