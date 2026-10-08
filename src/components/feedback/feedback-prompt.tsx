import { useState } from "react";
import { MessageForm } from "#/components/feedback/message-form";
import { Sent } from "#/components/feedback/sent";
import { TopicList } from "#/components/feedback/topic-list";
import { Card } from "#/components/ui/card";
import { Sheet, SheetContent } from "#/components/ui/sheet";
import { capture, type FeedbackCategory } from "#/lib/analytics";

type Step =
	| { kind: "topics" }
	| { kind: "message"; category: FeedbackCategory }
	| { kind: "sent" };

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
