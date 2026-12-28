import assert from "node:assert/strict";
import test from "node:test";
import { createListingSchema } from "./validation";

const item = { title: "Table", category: "furniture", area: "kanata", contactInfo: "test@example.org" };

test("giveaways allow missing, blank and short descriptions", () => {
  for (const description of [undefined, " ", "Small"]) {
    const result = createListingSchema.parse({ ...item, type: "giveaway", description });
    assert.equal(result.description, description?.trim() ?? "");
  }
  assert.equal(createListingSchema.safeParse({ ...item, type: "giveaway", description: "a".repeat(2001) }).success, false);
});

test("requests still require ten characters", () => {
  for (const description of [undefined, " ", "Short", "1234567890"]) {
    assert.equal(createListingSchema.safeParse({ ...item, type: "request", description }).success, description === "1234567890");
  }
});
