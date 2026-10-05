import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
	BatchLogRecordProcessor,
	LoggerProvider,
} from "@opentelemetry/sdk-logs";

const loggerName = "cinema-milano-posthog";
let provider: LoggerProvider | undefined;

function getLogger() {
	const projectToken = process.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
	const host = process.env.VITE_PUBLIC_POSTHOG_HOST;
	if (!projectToken || !host) {
		if (process.env.NODE_ENV !== "production") {
			const variable = projectToken
				? "VITE_PUBLIC_POSTHOG_HOST"
				: "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN";
			throw new Error(
				`${variable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variable} is configured`,
			);
		}
		return;
	}

	if (provider == null) {
		let logsUrl: string;
		try {
			logsUrl = new URL("/i/v1/logs", host).toString();
		} catch {
			if (process.env.NODE_ENV !== "production") {
				throw new Error(
					"VITE_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_HOST is configured",
				);
			}
			return;
		}

		provider = new LoggerProvider({
			resource: resourceFromAttributes({
				"service.name": "cinema-milano-refresh",
			}),
			processors: [
				new BatchLogRecordProcessor({
					exporter: new OTLPLogExporter({
						url: logsUrl,
						headers: { Authorization: `Bearer ${projectToken}` },
					}),
				}),
			],
		});
	}

	return provider.getLogger(loggerName);
}

// Serverless functions can freeze once the response is sent, dropping unexported batches.
export async function flushLogs(): Promise<void> {
	await provider?.forceFlush();
}

export function logProgrammeRefreshCompleted(durationMs: number): void {
	getLogger()?.emit({
		severityText: "INFO",
		body: "Programme refresh completed",
		attributes: {
			event: "programme_refresh_completed",
			duration_ms: durationMs,
		},
	});
}

export function logProgrammeRefreshFailed(durationMs: number): void {
	getLogger()?.emit({
		severityText: "ERROR",
		body: "Programme refresh failed",
		attributes: {
			event: "programme_refresh_failed",
			duration_ms: durationMs,
		},
	});
}
