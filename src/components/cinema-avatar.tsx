import { cn } from "cn";
import { shortCinemaName } from "#/lib/cinema-names";

export function CinemaAvatar({
	id,
	name,
	className,
}: {
	id: string;
	name: string;
	className?: string;
}) {
	return (
		<span
			aria-hidden
			className={cn(
				"bg-secondary text-muted-foreground flex flex-none items-center justify-center rounded-full font-semibold",
				className,
			)}
		>
			{shortCinemaName(id, name).slice(0, 2)}
		</span>
	);
}
