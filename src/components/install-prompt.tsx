import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { Share, SquarePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { capture } from "#/lib/analytics";

import {
	type InstallPromptEvent,
	isInstallPromptEvent,
	isIos,
	isStandalone,
	rememberDismissal,
	wasDismissed,
} from "#/lib/home-screen";
import { m } from "#/paraglide/messages";

const inlineIcon =
	"text-foreground inline size-[1.1em] -translate-y-px align-middle";

type Platform = { kind: "prompt"; event: InstallPromptEvent } | { kind: "ios" };

/** Invites phone visitors to add the page to their home screen. */
export function InstallPrompt() {
	const [platform, setPlatform] = useState<Platform | null>(null);
	const ref = useRef<HTMLElement>(null);
	const method = platform?.kind;

	useEffect(() => {
		if (isStandalone()) {
			capture("home_screen_app_opened", {});
			return;
		}
		if (wasDismissed()) return;
		if (isIos()) {
			setPlatform({ kind: "ios" });
			return;
		}
		const onPrompt = (event: Event) => {
			if (!isInstallPromptEvent(event)) return;
			event.preventDefault();
			setPlatform({ kind: "prompt", event });
		};
		const onInstalled = () => {
			capture("home_screen_app_installed", {});
			setPlatform(null);
		};
		window.addEventListener("beforeinstallprompt", onPrompt);
		window.addEventListener("appinstalled", onInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", onPrompt);
			window.removeEventListener("appinstalled", onInstalled);
		};
	}, []);

	useEffect(() => {
		const element = ref.current;
		if (method == null || element == null) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) return;
				capture("home_screen_prompt_viewed", { method });
				observer.disconnect();
			},
			{ threshold: 0.5 },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [method]);

	if (platform == null) return null;

	const dismiss = () => {
		capture("home_screen_prompt_dismissed", { method: platform.kind });
		rememberDismissal();
		setPlatform(null);
	};

	return (
		<aside ref={ref} aria-labelledby="install-prompt-title">
			<Card className="flex-row items-center gap-3.5 rounded-2xl border-0 py-0 pl-4 shadow-none">
				<img
					src="/apple-touch-icon.png"
					alt=""
					width={56}
					height={56}
					className="my-3.5 size-14 flex-none self-start rounded-[13px] outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10"
				/>
				<div className="min-w-0 flex-1 py-3.5">
					<h2
						id="install-prompt-title"
						className="text-[17px] leading-[22px] font-semibold"
					>
						{m.install_title()}
					</h2>
					{platform.kind === "ios" ? (
						<p className="text-muted-foreground mt-1 text-[15px] leading-snug">
							<ParaglideMessage
								message={m.install_ios_steps}
								markup={{
									share: () => <Share aria-hidden className={inlineIcon} />,
									add: () => <SquarePlus aria-hidden className={inlineIcon} />,
									strong: ({ children }) => (
										<span className="text-foreground font-medium">
											{children}
										</span>
									),
								}}
							/>
						</p>
					) : (
						<>
							<p className="text-muted-foreground mt-1 text-[15px] leading-snug">
								{m.install_pitch()}
							</p>
							<Button
								type="button"
								onClick={async () => {
									await platform.event.prompt();
									const { outcome } = await platform.event.userChoice;
									capture("home_screen_install_answered", { outcome });
									setPlatform(null);
								}}
								className="mt-2.5"
							>
								{m.install_action()}
							</Button>
						</>
					)}
				</div>
				<button
					type="button"
					onClick={dismiss}
					aria-label={m.install_dismiss()}
					className="text-muted-foreground hover:text-foreground flex size-11 flex-none items-center justify-center self-start rounded-full transition-colors focus-visible:-outline-offset-2"
				>
					<X aria-hidden className="size-5" />
				</button>
			</Card>
		</aside>
	);
}
