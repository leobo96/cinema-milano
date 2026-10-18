import { type RefObject, useEffect, useRef } from "react";

const VISIBLE_RATIO = 0.5;

/** Calls `onView` once, the first time `ref` is at least half on screen. */
export function useOnFirstView(
	ref: RefObject<Element | null>,
	onView: () => void,
	enabled = true,
) {
	const latest = useRef(onView);
	latest.current = onView;

	useEffect(() => {
		const element = ref.current;
		if (!enabled || element == null) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) return;
				latest.current();
				observer.disconnect();
			},
			{ threshold: VISIBLE_RATIO },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref, enabled]);
}
