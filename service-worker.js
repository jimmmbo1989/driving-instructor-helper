"use strict";

var CACHE_NAME = "driving-instructor-helper-v1";
var APP_ROOT = new URL("./", self.location.href).href;
var APP_ASSETS = [
  APP_ROOT,
  new URL("./manifest.webmanifest", self.location.href).href,
  new URL("./icons/map-pin.svg", self.location.href).href,
  new URL("./icons/icon-180.png", self.location.href).href,
  new URL("./icons/icon-192.png", self.location.href).href,
  new URL("./icons/icon-512.png", self.location.href).href
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (cacheNames) {
      return Promise.all(cacheNames.map(function (cacheName) {
        if (cacheName.indexOf("driving-instructor-helper-") === 0 && cacheName !== CACHE_NAME) {
          return caches.delete(cacheName);
        }
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET" || event.request.mode !== "navigate") return;

  event.respondWith(
    fetch(event.request).then(function (response) {
      if (response.ok) {
        var copy = response.clone();
        event.waitUntil(
          caches.open(CACHE_NAME).then(function (cache) {
            return cache.put(APP_ROOT, copy);
          })
        );
      }
      return response;
    }).catch(function () {
      return caches.match(APP_ROOT).then(function (cachedPage) {
        return cachedPage || Response.error();
      });
    })
  );
});
