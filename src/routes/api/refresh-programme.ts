import { createFileRoute } from "@tanstack/react-router";
import { refreshProgrammes } from "#/server/refresh-programme";

export const Route = createFileRoute("/api/refresh-programme")({
	server: {
		handlers: {
			POST: ({ request }) => refreshProgrammes(request),
		},
	},
});
