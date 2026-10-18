import { cn } from "cn";
import { Film as FilmIcon } from "lucide-react";

export function Poster({
	cover,
	lazy = true,
	iconClassName = "size-5",
	className,
}: {
	cover: string | null;
	lazy?: boolean;
	iconClassName?: string;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"bg-muted text-muted-foreground relative flex flex-none items-center justify-center overflow-hidden",
				className,
			)}
		>
			<FilmIcon aria-hidden className={iconClassName} />
			{cover && (
				<img
					src={cover}
					alt=""
					loading={lazy ? "lazy" : undefined}
					decoding="async"
					className="absolute inset-0 size-full object-cover"
				/>
			)}
		</span>
	);
}
