import test from "node:test";
import assert from "node:assert/strict";
import { businessLinks } from "./business-links";

test("online-only businesses keep their website without a misleading map", () => {
  const links = businessLinks({ link: "https://www.mazricanada.com/" }, "Ottawa");
  assert.equal(links.website?.hostname, "www.mazricanada.com");
  assert.equal(links.maps, undefined);
});

test("map searches preserve special characters and avoid duplicate city names", () => {
  for (const address of ["12 A & B #3", "12 A & B #3, Ottawa"]) {
    const links = businessLinks({ address }, "Ottawa");
    const url = new URL(links.maps!);
    assert.equal(url.origin, "https://www.google.com");
    assert.equal(url.searchParams.get("query"), "12 A & B #3, Ottawa");
    assert.equal(links.website, undefined);
  }
});

test("invalid websites and blank addresses have no actions", () => {
  for (const link of ["javascript:alert(1)", "https://", ""]) {
    assert.deepEqual(businessLinks({ link, address: " " }, ""), { website: undefined, maps: undefined });
  }
});
