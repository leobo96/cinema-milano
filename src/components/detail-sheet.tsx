import { cn } from "cn";
import { XIcon } from "lucide-react";
import { type PointerEvent, type ReactNode, useRef, useState } from "react";
import { Sheet, SheetClose, SheetContent } from "#/components/ui/sheet";
import { useMediaQuery } from "#/hooks/use-media-query";
import { m } from "#/paraglide/messages";

const DISMISS_DISTANCE_PX = 90;
const DISMISS_VELOCITY_PX_PER_MS = 0.5;
const DISMISS_MS = 200;
const SPRING_BACK_MS = 250;
const springEase = "cubic-bezier(0.32, 0.72, 0, 1)";

type Drag = { startY: number; lastY: number; lastTime: number; speed: number };

/**
 * A bottom sheet on phones (a side panel from 640px) whose header is the display
 * zone and whose list grows the sheet to full height once it scrolls.
 */
export function DetailSheet({
	open,
	onClose,
	resetKey,
	restoreFocus,
	header,
	footer,
	children,
}: {
	open: boolean;
	onClose: () => void;
	/** A new key starts the sheet collapsed again. */
	resetKey: string | undefined;
	/** The element to focus when the sheet closes. */
	restoreFocus: () => HTMLElement | null;
	header: ReactNode;
	footer: ReactNode;
	children: ReactNode;
}) {
	const [expanded, setExpanded] = useState(false);
	const [lastKey, setLastKey] = useState(resetKey);
	if (resetKey !== lastKey) {
		setLastKey(resetKey);
		setExpanded(false);
	}
	const isWide = useMediaQuery("(min-width: 640px)");
	const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
	const sheetRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);

	const startDrag = (event: PointerEvent<HTMLDivElement>) => {
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = {
			startY: event.clientY,
			lastY: event.clientY,
			lastTime: event.timeStamp,
			speed: 0,
		};
	};

	const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
		const sheet = sheetRef.current;
		const current = drag.current;
		if (sheet == null || current == null) return;
		const elapsed = event.timeStamp - current.lastTime;
		if (elapsed > 0) current.speed = (event.clientY - current.lastY) / elapsed;
		current.lastY = event.clientY;
		current.lastTime = event.timeStamp;
		sheet.style.transition = "none";
		sheet.style.transform = `translateY(${Math.max(0, event.clientY - current.startY)}px)`;
	};

	const endDrag = (event: PointerEvent<HTMLDivElement>) => {
		const sheet = sheetRef.current;
		const current = drag.current;
		drag.current = null;
		if (sheet == null || current == null) return;
		const distance = Math.max(0, event.clientY - current.startY);
		const dismiss =
			distance > DISMISS_DISTANCE_PX ||
			(distance > 0 && current.speed > DISMISS_VELOCITY_PX_PER_MS);
		if (!dismiss) {
			sheet.style.transition = reducedMotion
				? "none"
				: `transform ${SPRING_BACK_MS}ms ${springEase}`;
			sheet.style.transform = "translateY(0)";
			return;
		}
		if (reducedMotion) {
			onClose();
			return;
		}
		sheet.style.transition = `transform ${DISMISS_MS}ms ease-out`;
		sheet.style.transform = "translateY(100%)";
		setTimeout(() => {
			sheet.style.visibility = "hidden";
			onClose();
		}, DISMISS_MS);
	};

	return (
		<Sheet open={open} onOpenChange={(next) => !next && onClose()}>
			<SheetContent
				ref={sheetRef}
				side={isWide ? "right" : "bottom"}
				showCloseButton={false}
				aria-describedby={undefined}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					restoreFocus()?.focus();
				}}
				className={cn(
					"gap-0 border-white/70 bg-[rgba(242,242,247,0.86)] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] backdrop-blur-[28px] backdrop-saturate-[180%] data-[state=closed]:duration-300 data-[state=open]:duration-300 dark:border-white/15 dark:bg-[rgba(28,28,30,0.86)]",
					"motion-reduce:data-[state=closed]:fade-out-0 motion-reduce:data-[state=closed]:slide-out-to-bottom-0 motion-reduce:data-[state=closed]:slide-out-to-right-0 motion-reduce:data-[state=open]:fade-in-0 motion-reduce:data-[state=open]:slide-in-from-bottom-0 motion-reduce:data-[state=open]:slide-in-from-right-0",
					isWide
						? "w-[420px] sm:max-w-none"
						: cn(
								"rounded-t-[22px] transition-[max-height] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
								expanded
									? "max-h-[calc(100dvh-72px)]"
									: "max-h-[calc(100dvh-184px)]",
							),
				)}
			>
				{!isWide && (
					<div
						onPointerDown={startDrag}
						onPointerMove={moveDrag}
						onPointerUp={endDrag}
						onPointerCancel={endDrag}
						className="flex h-6 flex-none touch-none items-center justify-center"
					>
						<div
							aria-hidden
							className="bg-foreground/25 h-[5px] w-9 rounded-full"
						/>
					</div>
				)}
				<header
					className={cn(
						"flex flex-none items-center gap-3 px-4 pb-3",
						isWide ? "pt-5" : "pt-1",
					)}
				>
					{header}
					<SheetClose className="bg-secondary text-muted-foreground hover:text-foreground flex size-11 flex-none items-center justify-center self-start rounded-full transition-colors">
						<XIcon aria-hidden className="size-5" />
						<span className="sr-only">{m.film_detail_close()}</span>
					</SheetClose>
				</header>
				<div
					onScroll={(event) => setExpanded(event.currentTarget.scrollTop > 0)}
					className={cn(
						"min-h-0 overflow-y-auto px-4",
						footer == null
							? "pb-[max(env(safe-area-inset-bottom),1rem)]"
							: "pb-2",
					)}
				>
					{children}
				</div>
				{footer}
			</SheetContent>
		</Sheet>
	);
}
