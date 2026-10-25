import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	calendarEvent,
	googleCalendarUrl,
	icsFile,
	isAppleDevice,
} from "#/lib/calendar";

const show = {
	filmKey: "heat",
	title: "Heat",
	cinemaId: "eliseo",
	cinemaName: "Cinema Eliseo",
	neighbourhood: "Porta Romana",
	ticketUrl: null,
	date: "2026-10-26",
	time: "21:30",
};

describe("calendarEvent", () => {
	it("starts at the Milan wall-clock time, in UTC (CET in winter)", () => {
		const event = calendarEvent(show);
		assert.equal(event.startsAt, Date.UTC(2026, 9, 26, 20, 30));
		assert.equal(event.endsAt, Date.UTC(2026, 9, 26, 22, 30));
	});

	it("uses summer time in summer", () => {
		const event = calendarEvent({ ...show, date: "2026-07-10" });
		assert.equal(event.startsAt, Date.UTC(2026, 6, 10, 19, 30));
	});

	it("puts a show before 05:00 on the next calendar date", () => {
		const event = calendarEvent({ ...show, time: "00:30" });
		assert.equal(event.localStart, "20261027T003000");
		assert.equal(event.localEnd, "20261027T023000");
	});

	it("names the cinema, its neighbourhood and Milano, and carries the booking link", () => {
		const event = calendarEvent({
			...show,
			ticketUrl: "https://tickets.test/1",
		});
		assert.equal(event.title, "Heat");
		assert.equal(event.location, "Cinema Eliseo, Porta Romana, Milano");
		assert.equal(event.description, "https://tickets.test/1");
		assert.equal(calendarEvent(show).description, "");
	});

	it("skips an empty neighbourhood", () => {
		assert.equal(
			calendarEvent({ ...show, neighbourhood: "" }).location,
			"Cinema Eliseo, Milano",
		);
	});
});

describe("googleCalendarUrl", () => {
	it("passes local times with the Milan time zone", () => {
		const url = new URL(googleCalendarUrl(calendarEvent(show)));
		assert.equal(
			url.origin + url.pathname,
			"https://calendar.google.com/calendar/render",
		);
		assert.equal(url.searchParams.get("action"), "TEMPLATE");
		assert.equal(url.searchParams.get("text"), "Heat");
		assert.equal(
			url.searchParams.get("dates"),
			"20261026T213000/20261026T233000",
		);
		assert.equal(url.searchParams.get("ctz"), "Europe/Rome");
		assert.equal(
			url.searchParams.get("location"),
			"Cinema Eliseo, Porta Romana, Milano",
		);
	});
});

describe("icsFile", () => {
	const lines = icsFile(calendarEvent(show)).split("\r\n");

	it("is a single UTC event with CRLF line ends", () => {
		assert.equal(lines[0], "BEGIN:VCALENDAR");
		assert.ok(lines.includes("BEGIN:VEVENT"));
		assert.ok(lines.includes("DTSTART:20261026T203000Z"));
		assert.ok(lines.includes("DTEND:20261026T223000Z"));
		assert.ok(lines.includes("SUMMARY:Heat"));
		assert.equal(lines.at(-2), "END:VCALENDAR");
	});

	it("escapes commas in the location", () => {
		assert.ok(
			lines.includes("LOCATION:Cinema Eliseo\\, Porta Romana\\, Milano"),
		);
	});

	it("escapes semicolons and backslashes in the title", () => {
		const event = calendarEvent({ ...show, title: "Heat; Ran \\ 2" });
		assert.ok(icsFile(event).includes("SUMMARY:Heat\\; Ran \\\\ 2\r\n"));
	});

	it("gives the event a stable id", () => {
		assert.ok(lines.includes("UID:2026-10-26T21:30-eliseo-heat@cinema-milano"));
	});
});

describe("isAppleDevice", () => {
	it("is true on iPhone, iPad and Mac", () => {
		assert.equal(isAppleDevice("iPhone"), true);
		assert.equal(isAppleDevice("iPad"), true);
		assert.equal(isAppleDevice("MacIntel"), true);
	});

	it("is false elsewhere", () => {
		assert.equal(isAppleDevice("Linux armv8l"), false);
		assert.equal(isAppleDevice("Win32"), false);
	});
});
