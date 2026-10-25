// Usage: pnpm export-archive <from> [to] [--json | --files <dir>]
// Reads archived days from Redis (.env.local, or the environment in CI): CSV by default, rows as JSON, or one JSON file per day.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import type { ArchivedDay } from "#/lib/cinemas/internal/core/domain/archived-day.aggregate";
import { archivedDayToRow } from "#/lib/cinemas/internal/core/repos/programme-archive.serializer";
import { ProgrammeArchiveRedisRepo } from "#/lib/cinemas/internal/implementations/programme-archive.redisRepo";
import { addDays, isIsoDate, todayInRome } from "#/lib/time";

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: { json: { type: "boolean" }, files: { type: "string" } },
});
const [from, to = todayInRome()] = positionals;
if (from == null || !isIsoDate(from) || !isIsoDate(to) || from > to) {
	console.error(
		"Usage: pnpm export-archive <from YYYY-MM-DD> [to YYYY-MM-DD] [--json | --files <dir>]",
	);
	process.exit(1);
}

const dates: string[] = [];
for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);

const repo = new ProgrammeArchiveRedisRepo();
const days = (
	await Promise.all(dates.map((date) => repo.findById(date)))
).filter((day): day is ArchivedDay => day != null);

if (values.files != null) {
	for (const row of days.map(archivedDayToRow)) {
		const path = join(values.files, row.date.slice(0, 4), `${row.date}.json`);
		await mkdir(dirname(path), { recursive: true });
		await writeFile(path, `${JSON.stringify(row, null, 2)}\n`);
		console.log(path);
	}
} else if (values.json) {
	console.log(JSON.stringify(days.map(archivedDayToRow), null, 2));
} else {
	const csvField = (value: string) => `"${value.replaceAll('"', '""')}"`;
	const lines = days
		.flatMap((day) => day.screenings)
		.map((screening) =>
			[
				screening.date,
				screening.cinemaId,
				screening.titleRaw,
				screening.title,
				screening.tags.join("|"),
				screening.time ?? "",
				String(screening.announcedOnly),
			]
				.map(csvField)
				.join(","),
		);
	console.log(
		["date,cinema_id,title_raw,title,tags,time,announced_only", ...lines].join(
			"\n",
		),
	);
}
