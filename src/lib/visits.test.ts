import assert from "node:assert/strict";
import test from "node:test";
import { activeVisit } from "./visits";

test("navigation extends the visit until 30 minutes of inactivity", () => {
  const minute = 60_000;
  const first = activeVisit(null, 0, () => "first");
  const next = activeVisit({ ...first, recorded: true }, 29 * minute, () => "different");
  assert.equal(next.id, "first");
  assert.equal(next.recorded, true);
  assert.equal(activeVisit(next, 58 * minute, () => "different").id, "first");
  const later = activeVisit(next, 59 * minute, () => "second");
  assert.equal(later.id, "second");
  assert.equal(later.recorded, false);
});

test("retrying an unconfirmed visit preserves its deduplication ID", () => {
  const first = activeVisit(null, 100, () => "first");
  assert.deepEqual(activeVisit(first, 200, () => "different"), { ...first, last: 200 });
});
