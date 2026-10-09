import type { FeedbackCategory } from "#/lib/analytics";
import { m } from "#/paraglide/messages";
import type { Locale } from "#/paraglide/runtime";

type Message = (
	inputs?: Record<string, never>,
	options?: { locale?: Locale },
) => string;

export type Topic = {
	title: Message;
	hint: Message;
	question: Message;
	example: Message;
};

export const topics = {
	missing_cinema: {
		title: m.feedback_topic_missing_cinema_title,
		hint: m.feedback_topic_missing_cinema_hint,
		question: m.feedback_topic_missing_cinema_question,
		example: m.feedback_topic_missing_cinema_example,
	},
	broken_page: {
		title: m.feedback_topic_broken_page_title,
		hint: m.feedback_topic_broken_page_hint,
		question: m.feedback_topic_broken_page_question,
		example: m.feedback_topic_broken_page_example,
	},
	idea: {
		title: m.feedback_topic_idea_title,
		hint: m.feedback_topic_idea_hint,
		question: m.feedback_topic_idea_question,
		example: m.feedback_topic_idea_example,
	},
} satisfies Record<FeedbackCategory, Topic>;

export const topicOrder: FeedbackCategory[] = [
	"missing_cinema",
	"broken_page",
	"idea",
];
