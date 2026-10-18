import posthog from "posthog-js";
import type { SupportTicketFailure } from "#/lib/support";

type HomeScreenMethod = "prompt" | "ios";
type NoProperties = Record<string, never>;

export type AnalyticsEvents = {
	cinema_website_opened: {
		cinema_id: string;
		entry_point: "cinema_heading" | "unavailable_programme";
	};
	ticket_link_opened: { cinema_id: string };
	film_opened: { film_key: string; cinema_count: number };
	booking_link_opened: {
		cinema_id: string;
		film_key: string;
		scope: "film" | "cinema";
	};
	home_screen_prompt_viewed: { method: HomeScreenMethod };
	home_screen_prompt_dismissed: { method: HomeScreenMethod };
	home_screen_install_answered: { outcome: "accepted" | "dismissed" };
	home_screen_app_installed: NoProperties;
	home_screen_app_opened: NoProperties;
	newsletter_interest_viewed: NoProperties;
	newsletter_interest_tapped: NoProperties;
	feedback_opened: NoProperties;
	feedback_sent: { category: FeedbackCategory };
	feedback_send_failed: {
		category: FeedbackCategory;
		reason: SupportTicketFailure;
	};
};

export type FeedbackCategory = "missing_cinema" | "broken_page" | "idea";

const isEnabled = Boolean(
	import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN &&
		import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
);

export function capture<Event extends keyof AnalyticsEvents>(
	event: Event,
	properties: AnalyticsEvents[Event],
) {
	if (!isEnabled) return;
	posthog.capture(event, properties);
}
