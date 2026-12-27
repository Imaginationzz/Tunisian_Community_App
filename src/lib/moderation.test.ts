import test from "node:test";
import assert from "node:assert/strict";
import { moderationStatement } from "./moderation";

test("moderation uses the authenticated actor and validates actions", () => {
  const original = process.env.ADMIN_USER_IDS;
  try {
    process.env.ADMIN_USER_IDS = "admin,other-admin";
    const data = new FormData();
    data.set("actor", "admin");
    data.set("action", "suspend");
    data.set("id", "member");
    assert.equal(moderationStatement(undefined, data), null);
    assert.equal(moderationStatement("member", data), null);
    assert.ok(moderationStatement("admin", data));
    for (const id of ["admin", "other-admin", "  other-admin ", ""]) {
      data.set("id", id);
      assert.equal(moderationStatement("admin", data), null);
    }
    data.set("id", "post");
    data.set("action", "grant-admin");
    assert.equal(moderationStatement("admin", data), null);
    data.set("action", "edit");
    data.set("title", "New title");
    data.set("description", "   ");
    assert.equal(moderationStatement("admin", data), null);
    data.set("description", "Complete listing description");
    assert.ok(moderationStatement("admin", data));
  } finally {
    if (original === undefined) delete process.env.ADMIN_USER_IDS;
    else process.env.ADMIN_USER_IDS = original;
  }
});
