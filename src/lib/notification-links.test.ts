import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

test("phone notifications open the localized review queue, publication or inbox", () => {
  const listeners: Record<string, (event: object) => void> = {};
  let data: unknown;
  let destination = "";
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self: {
    addEventListener(name: string, handler: (event: object) => void) { listeners[name] = handler; },
    registration: { showNotification(_: string, options: { data: unknown }) { data = options.data; } },
    clients: { openWindow(path: string) { destination = path; } },
  } });
  for (const locale of ["en", "fr", "ar"]) {
    for (const [kind, path] of Object.entries({
      "review-event": "/admin?tab=events&filter=pending",
      "review-post": "/community/manage?view=admin&status=pending",
      requests: "/requests/abc", jobs: "/community/jobs/abc", businesses: "/community/businesses/abc",
      events: "/events/abc", giveaways: "/giveaways/abc", "": "/account#inbox",
    })) {
      const raw = kind ? JSON.stringify({ locale, kind, id: "abc" }) : locale;
      listeners.push({ data: { text: () => raw }, waitUntil() {} });
      listeners.notificationclick({ notification: { data, close() {} }, waitUntil() {} });
      assert.equal(destination, "/" + locale + path);
    }
  }
});
