import { ChevronLeft, X } from "lucide-react";
import { SheetClose, SheetTitle } from "#/components/ui/sheet";

const iconButton =
	"text-muted-foreground bg-secondary flex size-8 flex-none items-center justify-center rounded-full transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2";

export function SheetHeading({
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
