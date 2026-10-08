import posthog, { type ConversationsUnavailableReason } from "posthog-js";

export type SupportTicketFailure =
	| ConversationsUnavailableReason
	| "request_failed";

export class SupportTicketError extends Error {
	constructor(readonly reason: SupportTicketFailure) {
		super(`Support ticket not sent: ${reason}`);
	}
}

/** Opens a ticket in PostHog Support; the PostHog widget itself stays hidden. */
export async function openSupportTicket({
	message,
	email,
}: {
	message: string;
	email: string;
}): Promise<void> {
	const conversations = posthog.conversations;
	if (conversations == null) {
		throw new SupportTicketError("extensions_unavailable");
	}
	const unavailable = conversations.getUnavailableReason();
	if (unavailable != null) throw new SupportTicketError(unavailable);
	const response = await conversations
		.sendMessage(message, email === "" ? undefined : { email }, true)
		.catch(() => {
			throw new SupportTicketError("request_failed");
		});
	if (response == null) throw new SupportTicketError("not_loaded");
}
