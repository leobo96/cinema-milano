import { useLayoutEffect, useState } from "react";

export type View = "oggi" | "settimana";

const storageKey = "view";

const isView = (value: string | null): value is View =>
	value === "oggi" || value === "settimana";

/** The view used last; Oggi on a first visit and for any other stored value. */
export const useViewPreference = (): [View, (view: View) => void] => {
	const [view, setView] = useState<View>("oggi");

	useLayoutEffect(() => {
		try {
			const stored = localStorage.getItem(storageKey);
			if (isView(stored)) setView(stored);
		} catch {}
	}, []);

	const update = (next: View) => {
		setView(next);
		try {
			localStorage.setItem(storageKey, next);
		} catch {}
	};

	return [view, update];
};
