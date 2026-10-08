export type InstallPromptEvent = Event & {
	prompt: () => Promise<unknown>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const dismissedKey = "install-prompt-dismissed";

export function isInstallPromptEvent(
	event: Event,
): event is InstallPromptEvent {
	return (
		"prompt" in event &&
		typeof event.prompt === "function" &&
		"userChoice" in event
	);
}

export function isStandalone(): boolean {
	return (
		window.matchMedia("(display-mode: standalone)").matches ||
		("standalone" in navigator && navigator.standalone === true)
	);
}

// iPadOS reports itself as a Mac; the touch points give it away.
export function isIos(): boolean {
	const agent = navigator.userAgent;
	return (
		/iPhone|iPad|iPod/.test(agent) ||
		(agent.includes("Macintosh") && navigator.maxTouchPoints > 1)
	);
}

export function wasDismissed(): boolean {
	try {
		return localStorage.getItem(dismissedKey) != null;
	} catch {
		return false;
	}
}

export function rememberDismissal() {
	try {
		localStorage.setItem(dismissedKey, new Date().toISOString());
	} catch {}
}
