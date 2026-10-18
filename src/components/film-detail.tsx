import { cn } from "cn";
import { ArrowUpRight, Film as FilmIcon, XIcon } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { Badge } from "#/components/ui/badge";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetTitle,
} from "#/components/ui/sheet";
import { useMediaQuery } from "#/hooks/use-media-query";
import { capture } from "#/lib/analytics";
import {
	countdown,
	type GalleryFilm,
	nextScreening,
	showStatus,
} from "#/lib/cinemas";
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
	onClose,
}: {
	film: GalleryFilm | null;
	now: string | null;
	onClose: () => void;
}) {
	const [shown, setShown] = useState(film);
	if (film != null && film !== shown) setShown(film);
	const isWide = useMediaQuery("(min-width: 640px)");
	const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
	const sheetRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const opener = useRef<Element | null>(null);

	const openKey = film?.key;
	const cinemaCount =
		shown == null
			? 0
			: new Set(shown.screenings.map((screening) => screening.cinemaId)).size;
	useEffect(() => {
		if (openKey != null) {
			capture("film_opened", { film_key: openKey, cinema_count: cinemaCount });
		}
	}, [openKey, cinemaCount]);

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

	const soonest = shown == null ? null : nextScreening(shown.screenings, now);

	return (
		<Sheet open={film != null} onOpenChange={(open) => !open && onClose()}>
			<SheetContent
				ref={sheetRef}
				side={isWide ? "right" : "bottom"}
				showCloseButton={false}
				aria-describedby={undefined}
				onOpenAutoFocus={() => {
					opener.current = document.activeElement;
				}}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					if (opener.current instanceof HTMLElement) opener.current.focus();
				}}
				className={cn(
					"gap-0 border-white/70 bg-[rgba(242,242,247,0.86)] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] backdrop-blur-[28px] backdrop-saturate-[180%] data-[state=closed]:duration-300 data-[state=open]:duration-300 dark:border-white/15 dark:bg-[rgba(28,28,30,0.86)]",
					"motion-reduce:data-[state=closed]:fade-out-0 motion-reduce:data-[state=closed]:slide-out-to-bottom-0 motion-reduce:data-[state=closed]:slide-out-to-right-0 motion-reduce:data-[state=open]:fade-in-0 motion-reduce:data-[state=open]:slide-in-from-bottom-0 motion-reduce:data-[state=open]:slide-in-from-right-0",
					isWide ? "w-[420px] sm:max-w-none" : "max-h-[88dvh] rounded-t-[22px]",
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
							<div className="bg-muted text-muted-foreground relative flex h-[72px] w-12 flex-none items-center justify-center overflow-hidden rounded-lg outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10">
								<FilmIcon aria-hidden className="size-5" />
								{shown.cover && (
									<img
										src={shown.cover}
										alt=""
										decoding="async"
										className="absolute inset-0 size-full object-cover"
									/>
								)}
							</div>
							<div className="min-w-0 flex-1">
								<SheetTitle className="text-[22px] leading-7 font-bold tracking-tight text-pretty break-words">
									{shown.title}
								</SheetTitle>
								<p className="text-muted-foreground text-[15px] leading-5">
									{m.film_detail_cinemas_today({ count: cinemaCount })}
								</p>
							</div>
							<SheetClose className="bg-secondary text-muted-foreground hover:text-foreground flex size-11 flex-none items-center justify-center rounded-full transition-colors">
								<XIcon aria-hidden className="size-5" />
								<span className="sr-only">{m.film_detail_close()}</span>
							</SheetClose>
						</header>
						<ul className="bg-card mx-4 mb-[max(env(safe-area-inset-bottom),1rem)] min-h-0 divide-y divide-border overflow-y-auto rounded-[14px]">
							{shown.screenings.map((screening) => {
								const next = soonest?.film === screening ? soonest.time : null;
								return (
									<li
										key={`${screening.cinemaId}|${screening.tags.join()}|${screening.times.join()}`}
										className="px-4 pt-3"
									>
										<div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
											<h3 className="min-w-0 text-[17px] leading-[22px] font-semibold text-pretty break-words">
												{screening.cinemaName}
											</h3>
											{screening.neighbourhood !== "" && (
												<span className="text-muted-foreground text-[13px]">
													{screening.neighbourhood}
												</span>
											)}
											{screening.tags.map((tag) => (
												<Badge
													key={tag}
													variant="secondary"
													className="text-muted-foreground flex-none rounded-[5px] px-1.5 py-0 text-xs font-semibold"
													title={m.film_original_version()}
												>
													{tag}
													<span className="sr-only">
														{" "}
														{m.film_original_version_hint()}
													</span>
												</Badge>
											))}
										</div>
										<ul
											aria-label={m.film_times_label({ title: shown.title })}
											className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-2"
										>
											{screening.times.map((time) => {
												const status = showStatus(time, now, next);
												const minutes =
													status === "next" ? countdown(time, now) : null;
												return (
													<li key={time} className="flex items-center gap-1.5">
														<Badge
															variant={
																status === "next" ? "default" : "secondary"
															}
															className={cn(
																"h-8 rounded-full px-3 text-[15px] font-semibold tabular-nums",
																status === "started" &&
																	"text-muted-foreground font-normal line-through decoration-1",
															)}
														>
															<time>{time}</time>
															{status === "next" && (
																<span className="sr-only">
																	{m.film_next_show()}
																</span>
															)}
															{status === "started" && (
																<span className="sr-only">
																	{m.film_started()}
																</span>
															)}
														</Badge>
														{minutes != null && (
															<span className="text-primary-ink text-[13px] font-semibold">
																{m.film_starts_in({ minutes })}
															</span>
														)}
													</li>
												);
											})}
										</ul>
										{screening.ticketUrl != null ? (
											<a
												href={screening.ticketUrl}
												onClick={() =>
													capture("booking_link_opened", {
														cinema_id: screening.cinemaId,
														film_key: shown.key,
														scope: screening.scope,
													})
												}
												target="_blank"
												rel="noreferrer"
												className="text-primary-ink inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold"
											>
												{m.cinema_tickets()}
												<ArrowUpRight aria-hidden className="size-4" />
												<span className="sr-only">{m.cinema_new_tab()}</span>
											</a>
										) : (
											<p className="text-muted-foreground flex min-h-11 items-center text-[13px]">
												{m.film_detail_no_booking()}
											</p>
										)}
									</li>
								);
							})}
						</ul>
					</>
				)}
			</SheetContent>
		</Sheet>
	);
}
