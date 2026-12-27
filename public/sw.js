const SHELL = [
  "/",
  "/today",
  "/manifest.json",
  "/icons/icon-192.png",
  "/brand/nia-logo.png",
  "/brand/nia-mark.png",
  "/brand/nia-word.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("nia-shell-v2").then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open("nia-shell-v2").then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("/today"))),
  );
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : { title: "Nia", body: "A tiny habit is waiting.", url: "/today" };
  event.waitUntil(
    self.registration.showNotification(data.title || "Nia", {
      body: data.body,
      data: { url: data.url || "/today" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || "/today"));
});
