import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Analytics } from "@vercel/analytics/react";
import { PostHogErrorBoundary, PostHogProvider } from "posthog-js/react";

import { m } from "#/paraglide/messages";
import { getLocale } from "#/paraglide/runtime";

import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		head: () => ({
			meta: [
				{ charSet: "utf-8" },
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1, viewport-fit=cover",
				},
				{ title: m.app_title() },
				{
					name: "theme-color",
					content: "#f2f2f7",
					media: "(prefers-color-scheme: light)",
				},
				{
					name: "theme-color",
					content: "#000000",
					media: "(prefers-color-scheme: dark)",
				},
				{ name: "apple-mobile-web-app-capable", content: "yes" },
				{ name: "mobile-web-app-capable", content: "yes" },
				{ name: "apple-mobile-web-app-title", content: m.app_short_name() },
				{ name: "apple-mobile-web-app-status-bar-style", content: "default" },
			],
			links: [
				{ rel: "stylesheet", href: appCss },
				{ rel: "manifest", href: "/manifest.webmanifest" },
				{ rel: "icon", href: "/icon.svg", type: "image/svg+xml" },
				{ rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
			],
		}),
		shellComponent: RootDocument,
	},
);

function RootDocument({ children }: { children: React.ReactNode }) {
	const posthogProjectToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
	const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

	if (!posthogProjectToken || !posthogHost) {
		if (import.meta.env.DEV) {
			const missingVariable = posthogProjectToken
				? "VITE_PUBLIC_POSTHOG_HOST"
				: "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN";
			throw new Error(
				`${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`,
			);
		}

		return <RootDocumentContents>{children}</RootDocumentContents>;
	}

	return (
		<PostHogProvider
			apiKey={posthogProjectToken}
			options={{
				api_host: posthogHost,
				capture_exceptions: true,
				debug: import.meta.env.DEV,
				defaults: "2025-05-24",
			}}
		>
			<RootDocumentContents captureErrors>{children}</RootDocumentContents>
		</PostHogProvider>
	);
}

function RootDocumentContents({
	children,
	captureErrors = false,
}: {
	children: React.ReactNode;
	captureErrors?: boolean;
}) {
	return (
		<html lang={getLocale()} suppressHydrationWarning>
			<head>
				<HeadContent />
			</head>
			<body>
				{captureErrors ? (
					<PostHogErrorBoundary fallback={<ApplicationErrorFallback />}>
						{children}
					</PostHogErrorBoundary>
				) : (
					children
				)}
				<TanStackDevtools
					config={{ position: "bottom-right" }}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Analytics />
				<Scripts />
			</body>
		</html>
	);
}

function ApplicationErrorFallback() {
	return (
		<main className="mx-auto max-w-2xl px-5 pt-12">
			<h1 className="text-[34px] leading-[41px] font-bold tracking-tight">
				{m.app_error_title()}
			</h1>
			<p className="text-muted-foreground mt-3 text-[17px]">
				{m.app_error_body()}
			</p>
		</main>
	);
}
