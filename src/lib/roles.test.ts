import assert from "node:assert/strict";
import test from "node:test";
import { roleFor } from "./roles";

test("only exact configured session IDs grant admin access", () => {
  const original = process.env.ADMIN_USER_IDS;
  try {
    delete process.env.ADMIN_USER_IDS;
    assert.equal(roleFor("first"), "user");
    process.env.ADMIN_USER_IDS = "first, second,";
    assert.equal(roleFor(null), "guest");
    assert.equal(roleFor(""), "guest");
    assert.equal(roleFor("fir"), "user");
    assert.equal(roleFor("FIRST"), "user");
    assert.equal(roleFor("second"), "admin");
    process.env.ADMIN_USER_IDS = "";
    assert.equal(roleFor("second"), "user");
  } finally {
    if (original === undefined) delete process.env.ADMIN_USER_IDS;
    else process.env.ADMIN_USER_IDS = original;
  }
});
