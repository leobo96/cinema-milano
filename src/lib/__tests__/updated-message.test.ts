import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { updatedMessage } from "#/lib/updated-message";
import { m } from "#/paraglide/messages";

describe("updatedMessage", () => {
	it("gives just the time for today", () => {
		assert.equal(updatedMessage(0), m.page_footer_source);
	});

	it("says yesterday for one day ago", () => {
		assert.equal(updatedMessage(1), m.page_footer_source_yesterday);
	});

	it("names the date for anything older", () => {
		assert.equal(updatedMessage(2), m.page_footer_source_on_date);
		assert.equal(updatedMessage(5), m.page_footer_source_on_date);
	});
});
