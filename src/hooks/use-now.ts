import { useEffect, useState } from "react";
import { timeInRome } from "#/lib/time";

const CLOCK_TICK_MS = 30_000;

/** Milan HH:MM, seeded by the server so hydration matches, then kept live. */
export function useNow(initial: string, live: boolean): string {
	const [now, setNow] = useState(initial);
	useEffect(() => {
		if (!live) return;
		setNow(timeInRome());
		const timer = setInterval(() => setNow(timeInRome()), CLOCK_TICK_MS);
		return () => clearInterval(timer);
	}, [live]);
	return now;
}
