import { type RefObject, useEffect, useState } from "react";

/** True once `ref` has scrolled above the top of the viewport. */
export function useScrolledPast(ref: RefObject<Element | null>): boolean {
	const [past, setPast] = useState(false);

	useEffect(() => {
		const element = ref.current;
		if (element == null) return;
		const observer = new IntersectionObserver(([entry]) =>
			setPast(
				entry != null &&
					!entry.isIntersecting &&
					entry.boundingClientRect.top < 0,
			),
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);

	return past;
}
