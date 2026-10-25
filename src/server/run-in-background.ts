/** Keeps `task` alive after the response via the platform's `waitUntil` (Vercel through Nitro); elsewhere it just runs. */
export const runInBackground =
	(request: Request) =>
	(task: Promise<void>): void => {
		if ("waitUntil" in request && typeof request.waitUntil === "function") {
			request.waitUntil(task);
		}
	};
