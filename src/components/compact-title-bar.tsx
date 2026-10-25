import { cn } from "cn";

/** The title that fades in over the top of a phone screen once its display has scrolled away. */
export function CompactTitleBar({
	title,
	visible,
}: {
	title: string;
	visible: boolean;
}) {
	return (
		<div
			aria-hidden
			className={cn(
				"bg-background/85 border-border fixed inset-x-0 top-0 z-10 flex h-24 items-end justify-center border-b pb-3 text-[17px] font-semibold backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-200 motion-reduce:transition-none sm:hidden",
				visible ? "opacity-100" : "pointer-events-none opacity-0",
			)}
		>
			{title}
		</div>
	);
}
