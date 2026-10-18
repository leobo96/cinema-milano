import { useEffect, useState } from "react";

export type View = "cinema" | "film";

const storageKey = "view";

const isView = (value: string | null): value is View =>
	value === "cinema" || value === "film";

export const useViewPreference = (): [View, (view: View) => void] => {
	const [view, setView] = useState<View>("cinema");

	useEffect(() => {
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
