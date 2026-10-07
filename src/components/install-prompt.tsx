import { Share, SquarePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Card } from "#/components/ui/card";
import { capture } from "#/lib/analytics";

type InstallPromptEvent = Event & {
	prompt: () => Promise<unknown>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type Platform = { kind: "prompt"; event: InstallPromptEvent } | { kind: "ios" };

const dismissedKey = "install-prompt-dismissed";

function isInstallPromptEvent(event: Event): event is InstallPromptEvent {
	return (
		"prompt" in event &&
		typeof event.prompt === "function" &&
		"userChoice" in event
	);
}

function isStandalone(): boolean {
	return (
		window.matchMedia("(display-mode: standalone)").matches ||
		("standalone" in navigator && navigator.standalone === true)
	);
}

// iPadOS reports itself as a Mac; the touch points give it away.
function isIos(): boolean {
	const agent = navigator.userAgent;
	return (
		/iPhone|iPad|iPod/.test(agent) ||
		(agent.includes("Macintosh") && navigator.maxTouchPoints > 1)
	);
}

function wasDismissed(): boolean {
	try {
		return localStorage.getItem(dismissedKey) != null;
	} catch {
		return false;
	}
}

function rememberDismissal() {
	try {
		localStorage.setItem(dismissedKey, new Date().toISOString());
	} catch {}
}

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
						Aggiungi alla Home
					</h2>
					{platform.kind === "ios" ? (
						<p className="text-muted-foreground mt-1 text-[15px] leading-snug">
							Tocca{" "}
							<Share
								aria-hidden
								className="text-foreground inline size-[1.1em] -translate-y-px align-middle"
							/>{" "}
							<span className="text-foreground font-medium">Condividi</span>,
							poi{" "}
							<SquarePlus
								aria-hidden
								className="text-foreground inline size-[1.1em] -translate-y-px align-middle"
							/>{" "}
							<span className="text-foreground font-medium">
								Aggiungi alla schermata Home
							</span>
							.
						</p>
					) : (
						<>
							<p className="text-muted-foreground mt-1 text-[15px] leading-snug">
								Gli orari di oggi a un tocco, come un’app.
							</p>
							<button
								type="button"
								onClick={async () => {
									await platform.event.prompt();
									const { outcome } = await platform.event.userChoice;
									capture("home_screen_install_answered", { outcome });
									setPlatform(null);
								}}
								className="bg-foreground text-background mt-2.5 inline-flex min-h-11 items-center rounded-full px-5 text-[15px] font-semibold transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2"
							>
								Installa
							</button>
						</>
					)}
				</div>
				<button
					type="button"
					onClick={dismiss}
					aria-label="Non ora"
					className="text-muted-foreground hover:text-foreground flex size-11 flex-none items-center justify-center self-start rounded-full transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2"
				>
					<X aria-hidden className="size-5" />
				</button>
			</Card>
		</aside>
	);
}
