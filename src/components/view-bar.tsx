import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { Search, XIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import type { View } from "#/hooks/use-view-preference";
import { m } from "#/paraglide/messages";

const glass =
	"border border-white/70 bg-[rgba(255,255,255,0.72)] shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-[20px] backdrop-saturate-[180%] dark:border-white/15 dark:bg-[rgba(28,28,30,0.72)]";

const views = [
	{ value: "settimana", label: m.view_week },
	{ value: "oggi", label: m.view_today },
] satisfies { value: View; label: () => string }[];

export function ViewBar({
	view,
	onViewChange,
	query,
	onQueryChange,
	searching,
	onSearchingChange,
}: {
	view: View;
	onViewChange: (view: View) => void;
	query: string;
	onQueryChange: (query: string) => void;
	searching: boolean;
	onSearchingChange: (searching: boolean) => void;
}) {
	const setSearching = onSearchingChange;
	const input = useRef<HTMLInputElement>(null);
	const bar = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (searching) input.current?.focus();
	}, [searching]);

	useEffect(() => {
		const viewport = window.visualViewport;
		const element = bar.current;
		if (!searching || viewport == null || element == null) return;
		const follow = () =>
			element.style.setProperty(
				"--keyboard-inset",
				`${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`,
			);
		follow();
		viewport.addEventListener("resize", follow);
		viewport.addEventListener("scroll", follow);
		return () => {
			viewport.removeEventListener("resize", follow);
			viewport.removeEventListener("scroll", follow);
			element.style.removeProperty("--keyboard-inset");
		};
	}, [searching]);

	const closeSearch = () => {
		setSearching(false);
		onQueryChange("");
	};

	return (
		<>
			<div
				aria-hidden
				className="from-background pointer-events-none fixed inset-x-0 bottom-0 z-10 h-[150px] bg-gradient-to-t to-transparent sm:hidden"
			/>
			<div
				ref={bar}
				data-view-bar
				data-searching={searching || undefined}
				className="fixed inset-x-4 top-[calc(100svh-84px-env(safe-area-inset-bottom)-var(--keyboard-inset,0px))] z-20 flex items-center gap-2 sm:static sm:inset-auto sm:ml-auto sm:flex-row-reverse sm:justify-start"
			>
				<Link
					to="/cinema"
					className={cn(
						glass,
						"text-foreground order-first h-14 flex-none items-center rounded-full px-3.5 text-[15px] font-semibold sm:order-last sm:h-13.5",
						searching ? "hidden sm:flex" : "flex",
					)}
				>
					{m.esplora_button()}
				</Link>
				<nav
					aria-label={m.view_label()}
					className={cn(
						glass,
						"h-14 flex-1 gap-1 rounded-full p-1 sm:h-13.5 sm:w-[260px] sm:flex-none",
						searching ? "hidden sm:flex" : "flex",
					)}
				>
					{views.map(({ value, label }) => (
						<button
							key={value}
							type="button"
							aria-current={view === value ? "page" : undefined}
							onClick={() => onViewChange(value)}
							className={cn(
								"flex-1 rounded-full px-2 text-[15px] font-semibold whitespace-nowrap transition-colors",
								view === value
									? "bg-primary text-primary-foreground"
									: "text-foreground",
							)}
						>
							{label()}
						</button>
					))}
				</nav>
				<label
					className={cn(
						glass,
						"h-14 flex-1 items-center gap-2 rounded-full px-4 sm:h-13.5 sm:w-[240px] sm:flex-none",
						searching ? "flex" : "hidden sm:flex",
					)}
				>
					<Search
						aria-hidden
						className="text-muted-foreground size-5 flex-none"
					/>
					<input
						ref={input}
						type="search"
						value={query}
						onChange={(event) => onQueryChange(event.target.value)}
						placeholder={m.search_placeholder()}
						aria-label={m.search_placeholder()}
						enterKeyHint="search"
						className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-[17px] outline-none [&::-webkit-search-cancel-button]:appearance-none"
					/>
				</label>
				<button
					type="button"
					onClick={searching ? closeSearch : () => setSearching(true)}
					className={cn(
						glass,
						"text-foreground flex size-14 flex-none items-center justify-center rounded-full sm:hidden",
					)}
				>
					{searching ? (
						<XIcon aria-hidden className="size-5" />
					) : (
						<Search aria-hidden className="size-5" />
					)}
					<span className="sr-only">
						{searching ? m.search_close() : m.search_placeholder()}
					</span>
				</button>
			</div>
		</>
	);
}
