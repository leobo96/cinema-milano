import { CalendarPlus } from "lucide-react";
import type { ReactNode } from "react";
import { weekdayAndDay } from "#/lib/time";
import { m } from "#/paraglide/messages";

/** A day as a list heading and as it is spoken in an accessible name. */
export const dayWords = (
	date: string,
	today: string,
): { heading: string; spoken: string } =>
	date === today
		? { heading: m.film_detail_today(), spoken: m.calendar_today() }
		: { heading: weekdayAndDay(date), spoken: weekdayAndDay(date) };

/** One day of a drawer's list: a heading over a grouped card of rows. */
export function DaySection({
	date,
	today,
	children,
}: {
	date: string;
	today: string;
	children: ReactNode;
}) {
	const { heading } = dayWords(date, today);
	return (
		<section aria-label={heading}>
			<h3 className="text-muted-foreground px-4 pt-6 pb-2 text-[13px] leading-[18px] font-semibold tracking-[0.02em] uppercase first:pt-0">
				{heading}
			</h3>
			<ul className="bg-card divide-border divide-y overflow-hidden rounded-2xl">
				{children}
			</ul>
		</section>
	);
}

/** Teaches in place that a time can be tapped; sits below the first card of a list. */
export function CalendarHint() {
	return (
		<p className="text-muted-foreground flex items-center gap-1.5 pl-4 text-[13px] leading-[18px]">
			<CalendarPlus aria-hidden className="size-3.5" />
			{m.calendar_hint()}
		</p>
	);
}

/** The coming days are still loading, or could not load. */
export function WeekStatus({
	status,
}: {
	status: "pending" | "error" | "success";
}) {
	if (status === "pending") {
		return (
			<div
				aria-hidden
				className="bg-card mt-4 h-[104px] animate-pulse rounded-2xl motion-reduce:animate-none"
			/>
		);
	}
	if (status === "error") {
		return (
			<output className="text-muted-foreground block px-6 pt-6 text-center text-[15px] leading-5">
				{m.film_detail_week_unavailable()}
			</output>
		);
	}
	return null;
}
