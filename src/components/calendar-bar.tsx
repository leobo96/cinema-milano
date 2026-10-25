import { CalendarPlus, Check, ChevronRight } from "lucide-react";
import type { PickedShow } from "#/hooks/use-calendar-pick";
import { capture } from "#/lib/analytics";
import { m } from "#/paraglide/messages";

/** The primary action once a time is picked: calendar first, booking beside it when the cinema sells online. */
export function CalendarBar({
	pick,
	when,
	opened,
	onOpen,
}: {
	pick: PickedShow;
	/** "oggi, 21:30" or "lun 26, 21:30". */
	when: string;
	opened: boolean;
	onOpen: () => void;
}) {
	const withTickets = pick.ticketUrl != null;

	return (
		<div className="flex flex-none gap-2.5 px-4 pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
			<output className="sr-only">
				{opened
					? m.calendar_opened_status({ summary: `${pick.title} · ${when}` })
					: ""}
			</output>
			{pick.ticketUrl != null && (
				<a
					href={pick.ticketUrl}
					onClick={() =>
						capture("booking_link_opened", {
							cinema_id: pick.cinemaId,
							film_key: pick.filmKey,
							scope: pick.scope,
						})
					}
					target="_blank"
					rel="noreferrer"
					className="bg-card border-border text-foreground flex min-h-14 flex-none items-center gap-1 rounded-full border pr-3 pl-[18px] text-[17px] font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
				>
					{m.cinema_tickets()}
					<ChevronRight aria-hidden className="size-[18px]" />
					<span className="sr-only">{m.cinema_new_tab()}</span>
				</a>
			)}
			<button
				type="button"
				onClick={onOpen}
				className="bg-primary text-primary-foreground flex min-h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[17px] font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
			>
				{opened ? (
					<Check aria-hidden className="size-[18px] flex-none" />
				) : (
					!withTickets && (
						<CalendarPlus aria-hidden className="size-[18px] flex-none" />
					)
				)}
				<span className="flex min-w-0 flex-col items-start leading-[1.2]">
					<span className="whitespace-nowrap">
						{opened ? m.calendar_opened() : m.calendar_add()}
					</span>
					<span className="flex max-w-full text-[13px] font-medium opacity-85">
						<span className="min-w-0 truncate">{pick.title}</span>
						<span className="flex-none whitespace-pre"> · {when}</span>
					</span>
				</span>
			</button>
		</div>
	);
}
