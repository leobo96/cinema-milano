import { m } from "#/paraglide/messages";

const largeTitle = "text-[34px] leading-[41px] font-bold tracking-tight";

export function LoadError() {
	return (
		<main className="mx-auto flex min-h-[200px] max-w-2xl flex-col items-center justify-center px-5 pt-[env(safe-area-inset-top)] text-center">
			<h1 className={largeTitle}>{m.page_heading()}</h1>
			<p className="text-muted-foreground mt-3 text-[15px] leading-5">
				{m.page_load_error()}
			</p>
			<a
				href="/"
				className="text-primary-ink flex min-h-11 items-center text-[15px] font-semibold"
			>
				{m.page_retry()}
			</a>
		</main>
	);
}
