self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('LifeHub', { body: e.data?.text() || 'You have a reminder', icon: '/icon-192.png' })))
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('/')) })
