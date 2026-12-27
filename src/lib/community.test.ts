import assert from "node:assert/strict";
import test from "node:test";
import { listingAction, profileSchema } from "./community";

test("profile only accepts public fields and trims input", () => {
  assert.deepEqual(profileSchema.parse({
    name: " Ada ", bio: " Hello ", suspended: false, avatar: "external", role: "admin",
  }), { name: "Ada", bio: "Hello" });
  assert.equal(profileSchema.safeParse({ name: "  ", bio: "" }).success, false);
  assert.equal(profileSchema.safeParse({ name: "Ada", bio: "x".repeat(241) }).success, false);
});

test("members cannot assign a report status or submit admin actions", () => {
  const report = { action: "report", reason: "spam", details: "" };
  assert.deepEqual(listingAction.parse({ ...report, status: "resolved", reporterId: "another" }), report);
  for (const invalid of [{ action: "hide" }, { reason: "invented" }, { details: "x".repeat(501) }]) {
    assert.equal(listingAction.safeParse({ ...report, ...invalid }).success, false);
  }
  assert.deepEqual(listingAction.parse({ action: "save", userId: "other" }), { action: "save" });
});
