import { Badge } from "#/components/ui/badge";
import { m } from "#/paraglide/messages";

export function VersionTag({ tag }: { tag: string }) {
	return (
		<Badge
			variant="secondary"
			className="text-muted-foreground flex-none rounded-[5px] px-1.5 py-0 text-xs font-semibold"
			title={m.film_original_version()}
		>
			{tag}
			<span className="sr-only"> {m.film_original_version_hint()}</span>
		</Badge>
	);
}
