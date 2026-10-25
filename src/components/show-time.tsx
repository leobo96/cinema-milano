import { cn } from "cn";
import { Check } from "lucide-react";
import { hasStarted } from "#/lib/cinemas";
import { m } from "#/paraglide/messages";

type Props = {
	time: string;
	now: string | null;
	/** Makes an upcoming time a button; omit for a plain pill. */
	pick?: {
		label: string;
		selected: boolean;
		opened: boolean;
		onSelect: () => void;
	};
};

const pill =
	"inline-flex h-8 items-center rounded-full px-[11px] text-[15px] font-semibold tabular-nums";

export function ShowTime({ time, now, pick }: Props) {
	if (hasStarted(time, now)) {
		return (
			<li className="flex h-8 items-center">
				<span
					className={cn(
						pill,
						"bg-secondary text-muted-foreground font-normal line-through decoration-1",
					)}
				>
					<time>{time}</time>
					<span className="sr-only">{m.film_started()}</span>
				</span>
			</li>
		);
	}

	const tone = pick?.selected
		? "bg-primary text-primary-foreground"
		: "bg-secondary text-foreground";

	return (
		<li className="flex h-8 items-center">
			{pick == null ? (
				<span className={cn(pill, tone)}>
					<time>{time}</time>
				</span>
			) : (
				<button
					type="button"
					aria-pressed={pick.selected}
					aria-label={pick.label}
					onClick={pick.onSelect}
					className={cn(
						pill,
						tone,
						"relative before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-['']",
					)}
				>
					<time>{time}</time>
					{pick.opened && <Check aria-hidden className="ml-1 size-3" />}
				</button>
			)}
		</li>
	);
}
