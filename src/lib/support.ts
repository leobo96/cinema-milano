import posthog, { type ConversationsUnavailableReason } from "posthog-js";

export type SupportTicketFailure =
	| ConversationsUnavailableReason
	| "request_failed";

export type SupportTicketResult =
	| { sent: true }
	| { sent: false; reason: SupportTicketFailure };

/** Opens a ticket in PostHog Support; the PostHog widget itself stays hidden. */
export async function openSupportTicket(
	message: string,
	email: string,
): Promise<SupportTicketResult> {
	const conversations = posthog.conversations;
	if (conversations == null) {
		return { sent: false, reason: "extensions_unavailable" };
	}
	const unavailable = conversations.getUnavailableReason();
	if (unavailable != null) return { sent: false, reason: unavailable };
	try {
		const response = await conversations.sendMessage(
			message,
			email === "" ? undefined : { email },
			true,
		);
		return response == null
			? { sent: false, reason: "not_loaded" }
			: { sent: true };
	} catch {
		return { sent: false, reason: "request_failed" };
	}
}
