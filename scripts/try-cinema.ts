// Usage: pnpm try-cinema <module> [YYYY-MM-DD]
// Runs one adapter from src/lib/cinemas/internal/implementations/sources/<module>.source.ts and prints its films as JSON.
const [mod, date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date())] =
	process.argv.slice(2);
const exports = await import(`../src/lib/cinemas/internal/implementations/sources/${mod}.source.ts`);
const cinema = Object.values(exports).find(
	(v): v is { name: string; scrape: (d: string) => Promise<unknown> } =>
		typeof v === "object" && v !== null && "scrape" in v,
);
if (!cinema) throw new Error(`no Cinema export in ${mod}.ts`);
console.log(`${cinema.name} — ${date}`);
console.log(JSON.stringify(await cinema.scrape(date), null, 2));
export {};
