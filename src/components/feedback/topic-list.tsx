import { ChevronRight } from "lucide-react";
import { SheetHeading } from "#/components/feedback/sheet-heading";
import { topicOrder, topics } from "#/components/feedback/topics";
import { SheetDescription } from "#/components/ui/sheet";
import type { FeedbackCategory } from "#/lib/analytics";

export function TopicList({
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
