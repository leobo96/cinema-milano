import { timingSafeEqual } from "node:crypto";
import { cinemas } from "#/server/cinemas";
import {
	flushLogs,
	logProgrammeRefreshCompleted,
	logProgrammeRefreshFailed,
} from "#/server/posthog-logs";

const isAuthorized = (request: Request): boolean => {
	const secret = process.env.CRON_SECRET;
	if (!secret) return false;
	const given = Buffer.from(request.headers.get("authorization") ?? "");
	const expected = Buffer.from(`Bearer ${secret}`);
	return given.length === expected.length && timingSafeEqual(given, expected);
};

/** Called by the scheduled GitHub workflow; the date range is server-owned. */
export async function refreshProgrammes(request: Request): Promise<Response> {
	if (!isAuthorized(request)) return new Response(null, { status: 401 });
	const startedAt = Date.now();
	try {
		await cinemas.refreshUpcomingProgrammes();
		const durationMs = Date.now() - startedAt;
		logProgrammeRefreshCompleted(durationMs);
		return Response.json({ ok: true, ms: durationMs });
	} catch (error) {
		logProgrammeRefreshFailed(Date.now() - startedAt);
		throw error;
	} finally {
		await flushLogs();
	}
}
