import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { AlertCircle, Info } from "lucide-react";
import { type AnalyticsEvents, capture } from "#/lib/analytics";
import type { ListingSnapshot } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

/** Why a cinema has no films to list: it failed, it has a source limit, or it shows nothing. Null when it has films. */
export function CinemaNotice({
	cinema,
	isToday,
}: {
	cinema: ListingSnapshot;
	isToday: boolean;
}) {
	const captureCinemaWebsiteOpen = (
		entryPoint: AnalyticsEvents["cinema_website_opened"]["entry_point"],
	) => {
		capture("cinema_website_opened", {
			cinema_id: cinema.id,
			entry_point: entryPoint,
		});
	};

	if (cinema.error) {
		return (
			<p className="flex items-start gap-3 px-4 py-3.5 text-[15px]">
				<AlertCircle
					aria-hidden
					className="text-destructive mt-0.5 size-5 flex-none"
				/>
				<span>
					<ParaglideMessage
						message={m.cinema_unavailable}
						markup={{
							link: ({ children }) => (
								<a
									href={cinema.url}
									onClick={() =>
										captureCinemaWebsiteOpen("unavailable_programme")
									}
									target="_blank"
									rel="noreferrer"
									className="text-primary-ink font-medium underline underline-offset-4"
								>
									{children}
								</a>
							),
						}}
					/>
				</span>
			</p>
		);
	}
	if (cinema.notice) {
		return (
			<p className="text-muted-foreground flex items-start gap-3 px-4 py-3.5 text-[15px]">
				<Info aria-hidden className="mt-0.5 size-5 flex-none" />
				<span className="min-w-0 break-words">{cinema.notice}</span>
			</p>
		);
	}
	if (cinema.films.length === 0) {
		return (
			<p className="text-muted-foreground px-4 py-3.5 text-[15px]">
				{isToday ? m.cinema_no_shows_today() : m.cinema_no_shows_on_date()}
			</p>
		);
	}
	return null;
}
