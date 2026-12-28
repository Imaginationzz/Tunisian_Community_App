import assert from "node:assert/strict";
import test from "node:test";
import { isPushEndpoint, subscriptionSchema } from "./push-data";

test("push subscriptions only target supported HTTPS push services", () => {
  for (const host of ["web.push.apple.com", "fcm.googleapis.com", "updates.push.services.mozilla.com"]) {
    assert.ok(isPushEndpoint("https://" + host + "/test"));
  }
  for (const address of ["invalid", "https://localhost", "https://example.org",
    "https://fcm.googleapis.com.example.org", "http://web.push.apple.com",
    "https://web.push.apple.com:8080"]) {
    assert.equal(isPushEndpoint(address), false);
  }
});

test("phone subscriptions require both keys and a supported language", () => {
  const data = { endpoint: "https://web.push.apple.com/test", locale: "ar",
    keys: { auth: "a".repeat(22), p256dh: "b".repeat(87) } };
  assert.ok(subscriptionSchema.safeParse(data).success);
  assert.equal(subscriptionSchema.safeParse({ ...data, locale: "invalid" }).success, false);
  assert.equal(subscriptionSchema.safeParse({ ...data, keys: {} }).success, false);
});
