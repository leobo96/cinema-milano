// Usage: pnpm check-messages
// Fails on message keys no code reads, and on keys missing from or extra in a locale.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const settings = JSON.parse(readFileSync("project.inlang/settings.json", "utf8"));
const keysOf = (locale: string): string[] =>
	Object.keys(
		JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")),
	).filter((key) => key !== "$schema");

const sourceFiles = (dir: string): string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return path === "src/paraglide" ? [] : sourceFiles(path);
		return /\.tsx?$/.test(entry.name) ? [path] : [];
	});

const source = sourceFiles("src")
	.map((path) => readFileSync(path, "utf8"))
	.join("\n");
const baseKeys = keysOf(settings.baseLocale);

const problems = [
	...baseKeys
		.filter((key) => !new RegExp(`\\bm\\.${key}\\b`).test(source))
		.map((key) => `unused: ${key}`),
	...settings.locales
		.filter((locale: string) => locale !== settings.baseLocale)
		.flatMap((locale: string) => {
			const keys = keysOf(locale);
			return [
				...baseKeys
					.filter((key) => !keys.includes(key))
					.map((key) => `missing in ${locale}: ${key}`),
				...keys
					.filter((key) => !baseKeys.includes(key))
					.map((key) => `extra in ${locale}: ${key}`),
			];
		}),
];

for (const problem of problems) console.error(problem);
console.log(`${baseKeys.length} messages, ${problems.length} problems`);
process.exitCode = problems.length > 0 ? 1 : 0;
