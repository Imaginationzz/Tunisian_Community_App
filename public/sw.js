const cacheName = "hometna-public-v3";
const files = ["/offline/ar.html", "/offline/en.html", "/offline/fr.html", "/icon-192.png?v=2", "/icon-512.png?v=2"];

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
  } else if (files.includes(url.pathname + url.search)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(request) || fetch(request)));
  }
});

function pushLanguage(value) {
  return value === "en" || value === "fr" ? value : "ar";
}

function publicationPath(kind, id) {
  if (typeof id === "string" && /^[\w-]+$/.test(id)) {
    if (kind === "requests") return "/requests/" + id;
    if (["jobs","services","housing","rides","businesses","discussions"].includes(kind))
      return "/community/" + kind + "/" + id;
  }
  if (kind === "review-event") return "/admin?tab=events&filter=pending";
  if (kind === "review-post") return "/community/manage?view=admin&status=pending";
  return (kind === "events" || kind === "giveaways") && typeof id === "string" && /^[\w-]+$/.test(id)
    ? "/" + kind + "/" + id : "/account#inbox";
}

self.addEventListener("push", event => {
  const raw = event.data?.text() || "";
  let payload = {};
  if (raw.startsWith("{")) {
    try { payload = JSON.parse(raw); } catch { /* Use the generic inbox alert. */ }
  }
  const lang = pushLanguage(payload.locale || raw);
  const { kind, id } = payload;
  const messages = {
    en: ["You have a new community notification.", "A new event has been published.", "A new giveaway is available."],
    fr: ["Nouvelle notification communautaire.", "Un nouvel événement a été publié.", "Un nouveau don est disponible."],
    ar: ["لديك إشعار جديد في حومتنا", "تم نشر فعالية جديدة", "هدية جديدة متاحة الآن"],
  };
  const review = {
    en: ["An event needs your approval.", "A community post needs your approval."],
    fr: ["Un événement attend votre approbation.", "Une publication attend votre approbation."],
    ar: ["فعالية بانتظار موافقتك", "منشور بانتظار موافقتك"],
  };
  const body = kind === "review-event" ? review[lang][0] : kind === "review-post" ? review[lang][1]
    : messages[lang][kind === "events" ? 1 : kind === "giveaways" ? 2 : 0];
  event.waitUntil(self.registration.showNotification("Hometna Ottawa", {
    body,
    icon: "/icon-192.png?v=2", lang, dir: lang === "ar" ? "rtl" : "ltr", data: { lang, kind, id },
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const { lang, kind, id } = event.notification.data || {};
  event.waitUntil(self.clients.openWindow("/" + pushLanguage(lang) + publicationPath(kind, id)));
});
