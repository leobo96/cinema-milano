import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { runInBackground } from "#/server/run-in-background";

describe("runInBackground", () => {
	it("hands the task to waitUntil when the request has it", () => {
		const waitUntil = mock.fn((_task: Promise<unknown>) => {});
		const request = Object.assign(new Request("https://example.com"), {
			waitUntil,
		});
		const task = Promise.resolve();
		runInBackground(request)(task);
		assert.equal(waitUntil.mock.callCount(), 1);
		assert.equal(waitUntil.mock.calls[0].arguments[0], task);
	});

	it("lets the task run when there is no waitUntil", async () => {
		let ran = false;
		const task = (async () => {
			ran = true;
		})();
		runInBackground(new Request("https://example.com"))(task);
		await task;
		assert.equal(ran, true);
	});
});
