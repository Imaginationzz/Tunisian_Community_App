import test from "node:test";
import assert from "node:assert/strict";
import { shareUrl } from "./sharing";

test("social links share only the public path and preserve multilingual titles", () => {
  const url = "https://example.org/ar/community/businesses/123";
  const page = url + "?reviews=2&token=private#private-message";
  const title = "مكتبة & livres + 50%";
  const whatsapp = new URL(shareUrl("WhatsApp", page, title));
  assert.equal(whatsapp.hostname, "wa.me");
  assert.equal(whatsapp.searchParams.get("text"), title + "\n" + url);
  const facebook = new URL(shareUrl("Facebook", page, title));
  assert.equal(facebook.hostname, "www.facebook.com");
  assert.equal(facebook.searchParams.get("u"), url);
});
