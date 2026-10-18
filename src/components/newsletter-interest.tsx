import { useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { useOnFirstView } from "#/hooks/use-on-first-view";
import { capture } from "#/lib/analytics";
import { m } from "#/paraglide/messages";

/** Measures interest in a daily email: counts views and taps, collects nothing. */
export function NewsletterInterest() {
	const [tapped, setTapped] = useState(false);
	const ref = useRef<HTMLElement>(null);

	useOnFirstView(ref, () => capture("newsletter_interest_viewed", {}));

	return (
		<aside ref={ref} aria-labelledby="newsletter-interest-title">
			<Card className="gap-1 rounded-2xl border-0 p-4 shadow-none">
				<h2
					id="newsletter-interest-title"
					className="text-[17px] leading-[22px] font-semibold"
				>
					{tapped
						? m.newsletter_interest_thanks_title()
						: m.newsletter_interest_title()}
				</h2>
				<p className="text-muted-foreground text-[15px] leading-snug">
					{tapped
						? m.newsletter_interest_thanks_body()
						: m.newsletter_interest_body()}
				</p>
				{!tapped && (
					<Button
						type="button"
						onClick={() => {
							capture("newsletter_interest_tapped", {});
							setTapped(true);
						}}
						className="mt-2.5 self-start"
					>
						{m.newsletter_interest_action()}
					</Button>
				)}
			</Card>
		</aside>
	);
}
