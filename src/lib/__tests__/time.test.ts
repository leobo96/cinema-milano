import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dateInRome } from "#/lib/time";

describe("dateInRome", () => {
	it("is the same day at 23:30 in Milan", () => {
		assert.equal(dateInRome(Date.UTC(2026, 9, 25, 22, 30)), "2026-10-25");
	});

	it("rolls over at midnight in Milan, not UTC", () => {
		assert.equal(dateInRome(Date.UTC(2026, 9, 25, 23, 30)), "2026-10-26");
	});
});
