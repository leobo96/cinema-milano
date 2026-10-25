const shortNames: Record<string, string> = {
	arlecchino: "Arlecchino",
	asteria: "Asteria",
	centrale: "Centrale",
	cinemino: "Cinemino",
	ducale: "Ducale",
	eliseo: "Eliseo",
	mexico: "Mexico",
	orfeo: "Orfeo",
	stella: "Stella",
};

export const shortCinemaName = (id: string, name: string): string =>
	shortNames[id] ?? name;
