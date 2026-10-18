import { cn } from "cn";
import { Badge } from "#/components/ui/badge";
import { countdown, showStatus } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

type Props = {
	time: string;
	now: string | null;
	next: string | null;
	pill?: boolean;
};

export function ShowTime({ time, now, next, pill = false }: Props) {
	const status = showStatus(time, now, next);
	const minutes = status === "next" ? countdown(time, now) : null;
	const label = (
		<>
			<time>{time}</time>
			{status === "next" && (
				<span className="sr-only">{m.film_next_show()}</span>
			)}
			{status === "started" && (
				<span className="sr-only">{m.film_started()}</span>
			)}
		</>
	);
	const started =
		status === "started" &&
		"text-muted-foreground font-normal line-through decoration-1";

	return (
		<li className="flex h-8 items-center gap-1.5">
			{pill || status === "next" ? (
				<Badge
					variant={status === "next" ? "default" : "secondary"}
					className={cn(
						"h-8 rounded-full px-3 text-[15px] font-semibold tabular-nums",
						started,
					)}
				>
					{label}
				</Badge>
			) : (
				<span className={cn("text-[15px] font-semibold tabular-nums", started)}>
					{label}
				</span>
			)}
			{minutes != null && (
				<span className="text-primary-ink text-[13px] font-semibold">
					{m.film_starts_in({ minutes })}
				</span>
			)}
		</li>
	);
}
