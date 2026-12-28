import assert from "node:assert/strict";
import test from "node:test";
import { exchangeStatement } from "./exchange";
import { createListingSchema } from "./validation";
import { OTTAWA_AREAS } from "./constants";
import { getDictionary } from "./i18n/dictionaries";

test("member actions reject missing sessions, impersonation and invalid messages", () => {
  const data = new FormData();
  data.set("action", "join");
  data.set("member", "alice");
  data.set("listing", "chair");
  assert.equal(exchangeStatement(undefined, data), null);
  assert.equal(exchangeStatement("bob", data), null);
  assert.ok(exchangeStatement("alice", data));
  data.set("action", "message");
  for (const body of [" ", "a".repeat(1201)]) {
    data.set("body", body);
    assert.equal(exchangeStatement("alice", data), null);
  }
  data.set("body", "Is it available?");
  assert.ok(exchangeStatement("alice", data));
});

test("all neighborhoods support five photos without public contact details", () => {
  const photos = Array.from({length:5}, (_,i)=>`https://example.org/${i}.png`);
  for (const area of OTTAWA_AREAS) {
    const input = { type:"giveaway", title:"Chair", category:"furniture", area:area.key, photos };
    assert.equal(createListingSchema.parse(input).contactInfo, "");
    assert.equal(createListingSchema.safeParse({...input, photos:[...photos,photos[0]]}).success,false);
    assert.ok(area.fr && area.ar && area.en);
  }
  assert.equal(getDictionary("fr").nav.giveaways, "Dons");
});
