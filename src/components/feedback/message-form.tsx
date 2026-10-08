import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { SheetHeading } from "#/components/feedback/sheet-heading";
import { topics } from "#/components/feedback/topics";
import { SheetDescription } from "#/components/ui/sheet";
import { capture, type FeedbackCategory } from "#/lib/analytics";
import { openSupportTicket, SupportTicketError } from "#/lib/support";

const field =
	"bg-secondary text-foreground placeholder:text-muted-foreground w-full rounded-[10px] px-3.5 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2";
const fieldLabel = "text-muted-foreground mx-1 mb-1.5 block text-[13px]";
const primaryButton =
	"bg-foreground text-background inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-[15px] font-semibold transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40";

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
			message: `[${topic.title}] ${message.trim()}`,
			email: email.trim(),
		});
	};

	return (
		<>
			<SheetHeading title={topic.title} onBack={onBack} />
			<SheetDescription className="sr-only">
				Scrivi il tuo messaggio e, se vuoi una risposta, la tua email.
			</SheetDescription>
			<form onSubmit={submit} className="flex flex-col gap-3.5">
				<div>
					<label htmlFor="feedback-message" className={fieldLabel}>
						{topic.question}
					</label>
					<textarea
						id="feedback-message"
						value={message}
						onChange={(event) => setMessage(event.target.value)}
						placeholder={topic.example}
						rows={4}
						maxLength={2000}
						required
						// biome-ignore lint/a11y/noAutofocus: the visitor just picked a topic to write about
						autoFocus
						className={`${field} min-h-[120px] resize-none leading-snug`}
					/>
				</div>
				<div>
					<label htmlFor="feedback-email" className={fieldLabel}>
						Email, se vuoi una risposta
					</label>
					<input
						id="feedback-email"
						type="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						placeholder="nome@esempio.it"
						autoComplete="email"
						className={field}
					/>
					<p className="text-muted-foreground mx-1 mt-1.5 text-[13px] leading-[18px]">
						Facoltativa. La usiamo solo per risponderti.
					</p>
				</div>
				{send.isError && (
					<p
						role="alert"
						className="text-destructive mx-1 text-[13px] leading-[18px]"
					>
						Invio non riuscito. Riprova tra poco; se usi un blocco della
						pubblicità, disattivalo per questa pagina.
					</p>
				)}
				<button
					type="submit"
					disabled={send.isPending || message.trim() === ""}
					className={primaryButton}
				>
					{send.isPending ? "Invio…" : "Invia"}
				</button>
			</form>
		</>
	);
}
