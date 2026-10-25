import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	dateInRome,
	dayOfMonth,
	daysBetween,
	shortWeekdayAndDay,
	weekdayAndDay,
	weekdayShort,
} from "#/lib/time";

describe("dateInRome", () => {
	it("is the same day at 23:30 in Milan", () => {
		assert.equal(dateInRome(Date.UTC(2026, 9, 25, 22, 30)), "2026-10-25");
	});

	it("rolls over at midnight in Milan, not UTC", () => {
		assert.equal(dateInRome(Date.UTC(2026, 9, 25, 23, 30)), "2026-10-26");
	});
});

describe("daysBetween", () => {
	it("is 0 on the same day", () => {
		assert.equal(daysBetween("2026-10-25", "2026-10-25"), 0);
	});

	it("counts whole days", () => {
		assert.equal(daysBetween("2026-10-24", "2026-10-25"), 1);
		assert.equal(daysBetween("2026-10-23", "2026-10-25"), 2);
	});

	it("is not thrown off by the DST change", () => {
		assert.equal(daysBetween("2026-10-24", "2026-10-26"), 2);
	});
});

describe("weekdayAndDay", () => {
	it("writes the weekday and the day of the month", () => {
		assert.equal(weekdayAndDay("2026-10-26"), "lunedì 26");
	});
});

describe("shortWeekdayAndDay", () => {
	it("abbreviates the weekday", () => {
		assert.equal(shortWeekdayAndDay("2026-10-26"), "lun 26");
	});
});

describe("weekdayShort and dayOfMonth", () => {
	it("split a date for the day label", () => {
		assert.equal(weekdayShort("2026-10-26"), "lun");
		assert.equal(dayOfMonth("2026-10-26"), 26);
		assert.equal(dayOfMonth("2026-11-02"), 2);
	});
});
