const cacheName = "hometna-public-v2";
const files = ["/offline/ar.html", "/offline/en.html", "/offline/fr.html", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

// Only activate a waiting worker when the user accepts an update.
self.addEventListener("message", event => {
  if (event.data?.type === "ACTIVATE_UPDATE") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("hometna-public-") && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      url.pathname.startsWith("/api/") || request.headers.has("RSC")) return;

  if (request.mode === "navigate") {
    const lang = url.pathname.match(/^\/(?:offline\/)?(en|fr|ar)(?:\/|\.|$)/)?.[1] || "ar";
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return await cache.match("/offline/" + lang + ".html") || Response.error();
    }));
  } else if (files.includes(url.pathname) && !url.search) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(request) || fetch(request)));
  }
});

self.addEventListener("push", event => {
  const lang = event.data?.text() === "en" ? "en" : "ar";
  event.waitUntil(self.registration.showNotification("Hometna Ottawa", {
    body: lang === "ar" ? "لديك إشعار جديد في حومتنا" : "You have a new community notification.",
    icon: "/icon-192.png", lang, dir: lang === "ar" ? "rtl" : "ltr", data: { lang },
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const lang = event.notification.data?.lang === "en" ? "en" : "ar";
  event.waitUntil(self.clients.openWindow("/" + lang + "/account#inbox"));
});
