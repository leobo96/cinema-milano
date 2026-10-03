import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Film as FilmIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Badge } from "#/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import type { CinemaResult } from "#/lib/cinemas/types";
import { getShowtimes } from "#/server/showtimes";

type Search = { date?: string };

export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): Search => ({
		date: typeof search.date === "string" ? search.date : undefined,
	}),
	loaderDeps: ({ search }) => ({ date: search.date }),
	loader: ({ deps }) => getShowtimes({ data: { date: deps.date } }),
	component: Home,
});

const prettyDate = (iso: string) =>
	new Intl.DateTimeFormat("it-IT", {
		weekday: "long",
		day: "numeric",
		month: "long",
		timeZone: "UTC",
	}).format(new Date(`${iso}T00:00:00Z`));

function Home() {
	const { date, cinemas } = Route.useLoaderData();

	return (
		<main className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
			<header className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
					Cinema Milano <span className="text-primary">oggi</span>
				</h1>
				<p className="text-muted-foreground font-medium capitalize">
					{prettyDate(date)}
				</p>
			</header>

			<div className="space-y-6">
				{cinemas.map((c) => (
					<CinemaCard key={c.id} cinema={c} />
				))}
			</div>
		</main>
	);
}

function CinemaCard({ cinema }: { cinema: CinemaResult }) {
	return (
		<Card className="gap-0 overflow-hidden py-0">
			<CardHeader className="border-b py-4 [.border-b]:pb-4">
				<CardTitle>
					<a
						href={cinema.url}
						target="_blank"
						rel="noreferrer"
						className="hover:text-primary rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
					>
						{cinema.name}
					</a>
				</CardTitle>
			</CardHeader>
			<CardContent className="px-0">
				{cinema.error ? (
					<Alert variant="destructive" className="m-4 w-auto">
						<AlertCircle />
						<AlertTitle>Dati non disponibili</AlertTitle>
						<AlertDescription>{cinema.error}</AlertDescription>
					</Alert>
				) : cinema.films.length === 0 ? (
					<p className="text-muted-foreground px-6 py-5">
						Nessuna proiezione oggi.
					</p>
				) : (
					<Table>
						<TableHeader>
							<TableRow className="text-muted-foreground bg-muted/50 text-xs tracking-wider uppercase hover:bg-muted/50">
								<TableHead className="pl-6">Film</TableHead>
								<TableHead className="pr-6 text-right">Orari</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{cinema.films.map((f) => (
								<TableRow key={f.title}>
									<TableCell className="pl-6">
										<div className="flex items-center gap-4">
											{f.cover ? (
												<img
													src={f.cover}
													alt=""
													loading="lazy"
													width={60}
													height={90}
													className="bg-muted h-[90px] w-[60px] flex-none rounded-md object-cover"
												/>
											) : (
												<div className="bg-muted text-muted-foreground flex h-[90px] w-[60px] flex-none items-center justify-center rounded-md">
													<FilmIcon className="size-5" aria-hidden />
												</div>
											)}
											<span className="font-semibold whitespace-normal">
												{f.title}
											</span>
										</div>
									</TableCell>
									<TableCell className="pr-6 text-right">
										<div className="flex flex-wrap justify-end gap-1.5">
											{f.times.map((t) => (
												<Badge
													key={t}
													className="text-sm font-bold tabular-nums"
												>
													{t}
												</Badge>
											))}
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</CardContent>
		</Card>
	);
}
