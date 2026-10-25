import { Info } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

/** A small info button whose popover closes on a tap anywhere or Escape. */
export function InfoPopover({
	label,
	open,
	onOpenChange,
	children,
}: {
	label: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
}) {
	const root = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (event: PointerEvent) => {
			if (event.target instanceof Node && root.current?.contains(event.target))
				return;
			onOpenChange(false);
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onOpenChange(false);
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open, onOpenChange]);

	return (
		<span ref={root} className="relative inline-flex items-center">
			<button
				type="button"
				aria-expanded={open}
				aria-label={label}
				onClick={() => onOpenChange(!open)}
				className="text-muted-foreground -my-3 -mr-3 flex size-11 items-center justify-center"
			>
				<Info aria-hidden className="size-[18px]" />
			</button>
			{open && (
				<output className="bg-card text-foreground absolute top-[calc(100%+0.5rem)] right-[-1.5rem] z-30 block w-60 rounded-2xl px-3.5 py-2.5 text-left text-[15px] leading-5 font-normal shadow-[0_0_0_1px_var(--border),0_8px_24px_rgba(0,0,0,0.12)]">
					<span
						aria-hidden
						className="bg-card absolute -top-1.5 right-[31px] size-3 rotate-45 shadow-[-1px_-1px_0_var(--border)]"
					/>
					{children}
				</output>
			)}
		</span>
	);
}
