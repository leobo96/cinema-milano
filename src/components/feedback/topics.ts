import type { FeedbackCategory } from "#/lib/analytics";

export type Topic = {
	title: string;
	hint: string;
	question: string;
	example: string;
};

export const topics = {
	missing_cinema: {
		title: "Un cinema che vorresti qui",
		hint: "Dicci quale",
		question: "Quale cinema?",
		example: "Es. Anteo, Beltrade…",
	},
	broken_page: {
		title: "La pagina non funziona",
		hint: "Non carica, si vede male",
		question: "Cosa succede?",
		example: "Es. su iPhone i poster non si vedono",
	},
	idea: {
		title: "Un’idea per migliorare",
		hint: "Cosa ti servirebbe?",
		question: "Cosa ti servirebbe?",
		example: "Es. vedere anche gli orari di domani",
	},
} satisfies Record<FeedbackCategory, Topic>;

export const topicOrder: FeedbackCategory[] = [
	"missing_cinema",
	"broken_page",
	"idea",
];
