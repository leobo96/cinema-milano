import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { SheetHeading } from "#/components/feedback/sheet-heading";
import { topics } from "#/components/feedback/topics";
import { Button } from "#/components/ui/button";
import { SheetDescription } from "#/components/ui/sheet";
import { capture, type FeedbackCategory } from "#/lib/analytics";
import { openSupportTicket, SupportTicketError } from "#/lib/support";
import { m } from "#/paraglide/messages";
import { baseLocale } from "#/paraglide/runtime";

const field =
	"bg-secondary text-foreground placeholder:text-muted-foreground w-full rounded-[10px] px-3.5 py-3 text-base";
const fieldLabel = "text-muted-foreground mx-1 mb-1.5 block text-[13px]";

export function MessageForm({
	category,
	onBack,
	onSent,
}: {
	category: FeedbackCategory;
	onBack: () => void;
	onSent: () => void;
}) {
	const topic = topics[category];
	const [message, setMessage] = useState("");
	const [email, setEmail] = useState("");
	const send = useMutation({
		mutationFn: openSupportTicket,
		onSuccess: () => {
			capture("feedback_sent", { category });
			onSent();
		},
		onError: (error) => {
			capture("feedback_send_failed", {
				category,
				reason:
					error instanceof SupportTicketError ? error.reason : "request_failed",
			});
		},
	});

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		send.mutate({
			// Support reads every ticket in the base locale, whatever the visitor sees.
			message: `[${topic.title({}, { locale: baseLocale })}] ${message.trim()}`,
			email: email.trim(),
		});
	};

	return (
		<>
			<SheetHeading title={topic.title()} onBack={onBack} />
			<SheetDescription className="sr-only">
				{m.feedback_form_description()}
			</SheetDescription>
			<form onSubmit={submit} className="flex flex-col gap-3.5">
				<div>
					<label htmlFor="feedback-message" className={fieldLabel}>
						{topic.question()}
					</label>
					<textarea
						id="feedback-message"
						value={message}
						onChange={(event) => setMessage(event.target.value)}
						placeholder={topic.example()}
						rows={4}
						maxLength={2000}
						required
						// oxlint-disable-next-line jsx-a11y/no-autofocus -- the visitor just picked a topic to write about
						autoFocus
						className={`${field} min-h-[120px] resize-none leading-snug`}
					/>
				</div>
				<div>
					<label htmlFor="feedback-email" className={fieldLabel}>
						{m.feedback_email_label()}
					</label>
					<input
						id="feedback-email"
						type="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						placeholder={m.feedback_email_placeholder()}
						autoComplete="email"
						className={field}
					/>
					<p className="text-muted-foreground mx-1 mt-1.5 text-[13px] leading-[18px]">
						{m.feedback_email_note()}
					</p>
				</div>
				{send.isError && (
					<p
						role="alert"
						className="text-destructive mx-1 text-[13px] leading-[18px]"
					>
						{m.feedback_send_error()}
					</p>
				)}
				<Button
					type="submit"
					disabled={send.isPending || message.trim() === ""}
					className="w-full"
				>
					{send.isPending ? m.feedback_sending() : m.feedback_send()}
				</Button>
			</form>
		</>
	);
}
