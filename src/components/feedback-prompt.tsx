import { useMutation } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Card } from "#/components/ui/card";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetTitle,
} from "#/components/ui/sheet";
import { capture, type FeedbackCategory } from "#/lib/analytics";
import { openSupportTicket, SupportTicketError } from "#/lib/support";

type Topic = {
	title: string;
	hint: string;
	question: string;
	example: string;
};

const topics = {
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

const topicOrder: FeedbackCategory[] = [
	"missing_cinema",
	"broken_page",
	"idea",
];

type Step =
	| { kind: "topics" }
	| { kind: "message"; category: FeedbackCategory }
	| { kind: "sent" };

const iconButton =
	"text-muted-foreground bg-secondary flex size-8 flex-none items-center justify-center rounded-full transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2";
const field =
	"bg-secondary text-foreground placeholder:text-muted-foreground w-full rounded-[10px] px-3.5 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2";
const fieldLabel = "text-muted-foreground mx-1 mb-1.5 block text-[13px]";
const primaryButton =
	"bg-foreground text-background inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-[15px] font-semibold transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40";

/** Invites visitors to ask for a cinema, report a broken page or share an idea. */
export function FeedbackPrompt() {
	const [open, setOpen] = useState(false);
	const [step, setStep] = useState<Step>({ kind: "topics" });

	const onOpenChange = (next: boolean) => {
		setOpen(next);
		if (next) {
			capture("feedback_opened", {});
			setStep({ kind: "topics" });
		}
	};

	return (
		<aside aria-labelledby="feedback-prompt-title">
			<Card className="gap-1 rounded-2xl border-0 p-4 shadow-none">
				<h2
					id="feedback-prompt-title"
					className="text-[17px] leading-[22px] font-semibold"
				>
					Manca qualcosa?
				</h2>
				<p className="text-muted-foreground text-[15px] leading-snug">
					Un cinema che vorresti, qualcosa che non va, un’idea. Leggiamo tutto.
				</p>
				<button
					type="button"
					onClick={() => onOpenChange(true)}
					className="bg-foreground text-background mt-2.5 inline-flex min-h-11 items-center self-start rounded-full px-5 text-[15px] font-semibold transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					Scrivici
				</button>
			</Card>

			<Sheet open={open} onOpenChange={onOpenChange}>
				<SheetContent
					side="bottom"
					showCloseButton={false}
					className="bg-card mx-auto max-h-[88dvh] max-w-lg gap-0 overflow-y-auto rounded-t-2xl border-0 px-4 pt-2 pb-[max(env(safe-area-inset-bottom),1.75rem)] shadow-none"
				>
					<div
						aria-hidden
						className="bg-border mx-auto mb-2.5 h-[5px] w-9 rounded-full"
					/>
					{step.kind === "topics" && (
						<TopicList
							onPick={(category) => setStep({ kind: "message", category })}
						/>
					)}
					{step.kind === "message" && (
						<MessageForm
							category={step.category}
							onBack={() => setStep({ kind: "topics" })}
							onSent={() => setStep({ kind: "sent" })}
						/>
					)}
					{step.kind === "sent" && <Sent />}
				</SheetContent>
			</Sheet>
		</aside>
	);
}

function SheetHeading({
	title,
	onBack,
}: {
	title: string;
	onBack?: () => void;
}) {
	return (
		<div className="mb-1 flex min-h-11 items-center gap-2">
			{onBack == null ? (
				<span aria-hidden className="size-8 flex-none" />
			) : (
				<button
					type="button"
					onClick={onBack}
					aria-label="Indietro"
					className={`${iconButton} bg-transparent`}
				>
					<ChevronLeft aria-hidden className="size-5" />
				</button>
			)}
			<SheetTitle className="flex-1 text-center text-[17px] leading-[22px]">
				{title}
			</SheetTitle>
			<SheetClose aria-label="Chiudi" className={iconButton}>
				<X aria-hidden className="size-4" />
			</SheetClose>
		</div>
	);
}

function TopicList({
	onPick,
}: {
	onPick: (category: FeedbackCategory) => void;
}) {
	return (
		<>
			<SheetHeading title="Cosa vuoi dirci?" />
			<SheetDescription className="sr-only">
				Scegli un argomento per il tuo messaggio.
			</SheetDescription>
			<ul className="bg-secondary divide-border divide-y overflow-hidden rounded-[10px]">
				{topicOrder.map((category) => (
					<li key={category}>
						<button
							type="button"
							onClick={() => onPick(category)}
							className="hover:bg-accent flex min-h-[52px] w-full items-center gap-3 px-3.5 py-2 text-left text-[15px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2"
						>
							<span className="flex min-w-0 flex-1 flex-col">
								<span className="font-medium">{topics[category].title}</span>
								<span className="text-muted-foreground text-[13px]">
									{topics[category].hint}
								</span>
							</span>
							<ChevronRight
								aria-hidden
								className="text-muted-foreground size-[18px] flex-none"
							/>
						</button>
					</li>
				))}
			</ul>
			<p className="text-muted-foreground mx-1 mt-3 text-[13px] leading-[18px]">
				Ogni messaggio lo legge una persona.
			</p>
		</>
	);
}

function MessageForm({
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

function Sent() {
	return (
		<>
			<SheetHeading title="" />
			<div className="px-2 pt-2 pb-1 text-center">
				<div className="bg-secondary text-primary-ink mx-auto mb-3 flex size-14 items-center justify-center rounded-full">
					<Check aria-hidden className="size-7" strokeWidth={2.6} />
				</div>
				<p className="text-xl font-semibold">Ricevuto, grazie</p>
				<SheetDescription className="text-muted-foreground mt-1 mb-4 text-[15px]">
					Se hai lasciato l’email ti rispondiamo lì.
				</SheetDescription>
				<SheetClose className="bg-secondary inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2">
					Chiudi
				</SheetClose>
			</div>
		</>
	);
}
