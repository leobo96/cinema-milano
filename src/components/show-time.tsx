import { cn } from "cn";
import { hasStarted } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

export function ShowTime({ time, now }: { time: string; now: string | null }) {
	const started = hasStarted(time, now);

	return (
		<li className="flex h-8 items-center">
			<span
				className={cn(
					"bg-secondary text-foreground inline-flex h-8 items-center rounded-full px-[11px] text-[15px] font-semibold tabular-nums",
					started &&
						"text-muted-foreground font-normal line-through decoration-1",
				)}
			>
				<time>{time}</time>
				{started && <span className="sr-only">{m.film_started()}</span>}
			</span>
		</li>
	);
}
