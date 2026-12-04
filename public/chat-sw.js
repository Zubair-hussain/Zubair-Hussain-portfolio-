/* Service worker that shows "Zubair replied" even after the visitor has left the page.
 *
 * A browser only lets a service worker run for the site it was registered on, so
 * this file must be served FROM YOUR OWN WEBSITE (for example https://your-site.com/chat-sw.js).
 * Copy it to your site's public folder, then add data-sw="/chat-sw.js" to the widget's
 * <script> tag. Without it the widget still alerts visitors while the tab is open.
 *
 * Security: it shows only the text sent by your own chat server, and it opens
 * only addresses on your own site.
 */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (event) { event.waitUntil(self.clients.claim()); });

self.addEventListener("push", function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  var title = typeof data.title === "string" && data.title ? data.title : "New reply";
  var body = typeof data.body === "string" ? data.body : "";
  var url = typeof data.url === "string" && data.url.charAt(0) === "/" && data.url.charAt(1) !== "/" ? data.url : "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (windows) {
      // If the visitor is looking at the site right now, the open chat already shows the reply.
      var watching = windows.some(function (w) { return w.visibilityState === "visible" && w.focused; });
      if (watching) return undefined;
      return self.registration.showNotification(title, {
        body: body,
        tag: "zubair-chat-reply", // a newer reply replaces the previous alert
        renotify: true,
        data: { url: url },
      });
    })
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var raw = (event.notification.data && event.notification.data.url) || "/";
  var target = new URL(raw, self.location.origin);
  if (target.origin !== self.location.origin) target = new URL("/", self.location.origin);

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (windows) {
      for (var i = 0; i < windows.length; i++) {
        if (new URL(windows[i].url).origin === self.location.origin) {
          windows[i].postMessage({ type: "open-chat" });
          return windows[i].focus();
        }
      }
      return self.clients.openWindow(target.href);
    })
  );
});
