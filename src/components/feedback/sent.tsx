import { Check } from "lucide-react";
import { SheetHeading } from "#/components/feedback/sheet-heading";
import { SheetClose, SheetDescription } from "#/components/ui/sheet";

export function Sent() {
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
