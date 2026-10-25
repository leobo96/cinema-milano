import { m } from "#/paraglide/messages";

/** The footer's "updated …" sentence for a programme scraped `daysAgo` days before today. */
export const updatedMessage = (daysAgo: number) =>
	daysAgo === 0
		? m.page_footer_source
		: daysAgo === 1
			? m.page_footer_source_yesterday
			: m.page_footer_source_on_date;
