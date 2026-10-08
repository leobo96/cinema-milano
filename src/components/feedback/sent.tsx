import { Check } from "lucide-react";
import { SheetHeading } from "#/components/feedback/sheet-heading";
import { Button } from "#/components/ui/button";
import { SheetClose, SheetDescription } from "#/components/ui/sheet";
import { m } from "#/paraglide/messages";

export function Sent() {
	return (
		<>
			<SheetHeading title="" />
			<div className="px-2 pt-2 pb-1 text-center">
				<div className="bg-secondary text-primary-ink mx-auto mb-3 flex size-14 items-center justify-center rounded-full">
					<Check aria-hidden className="size-7" strokeWidth={2.6} />
				</div>
				<p className="text-xl font-semibold">{m.feedback_sent_title()}</p>
				<SheetDescription className="text-muted-foreground mt-1 mb-4 text-[15px]">
					{m.feedback_sent_reply_note()}
				</SheetDescription>
				<SheetClose asChild>
					<Button variant="secondary" className="w-full">
						{m.feedback_sent_close()}
					</Button>
				</SheetClose>
			</div>
		</>
	);
}
