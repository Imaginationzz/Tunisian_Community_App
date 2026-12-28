import assert from "node:assert/strict";
import test from "node:test";
import { engagementStatement } from "./engagement";
import { createEventSchema } from "./validation";

test("community management requires a verified admin and valid bilingual notice", () => {
  const before = process.env.ADMIN_USER_IDS;
  try {
    process.env.ADMIN_USER_IDS = "admin";
    const form = new FormData();
    form.set("action", "publish");
    form.set("actor", "admin");
    form.set("en", "Community notice");
    form.set("days", "7");
    assert.equal(engagementStatement("admin", form), null);
    form.set("ar", "تنبيه للأعضاء");
    assert.equal(engagementStatement(undefined, form), null);
    assert.equal(engagementStatement("member", form), null);
    assert.ok(engagementStatement("admin", form));
    form.set("days", "91");
    assert.equal(engagementStatement("admin", form), null);
    form.set("action", "approve");
    assert.equal(engagementStatement("admin", form), null);
    form.set("id", "event");
    assert.equal(engagementStatement("member", form), null);
    assert.ok(engagementStatement("admin", form));
    form.set("action", "edit");
    assert.equal(engagementStatement("admin", form), null);
  } finally {
    if (before === undefined) delete process.env.ADMIN_USER_IDS;
    else process.env.ADMIN_USER_IDS = before;
  }
});

test("RSVP links must be web URLs or empty", () => {
  const url = createEventSchema.shape.rsvpUrl;
  assert.equal(url.parse(""), null);
  assert.equal(url.safeParse("https://example.org/register").success, true);
  assert.equal(url.safeParse("invalid link").success, false);
});
