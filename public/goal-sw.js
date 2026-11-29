self.addEventListener('push', (event) => {
  const goal = event.data.json();
  event.waitUntil(
    self.registration.showNotification(goal.title, {
      body: goal.body,
      tag: 'gol-' + goal.matchId,
      icon: '/placar.svg',
      renotify: true,
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const site = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (site) await site.focus();
      else await self.clients.openWindow('/');
    })(),
  );
});
