
const CACHE_NAME = 'bsu-cache-v1';
 
// ─── التثبيت ──────────────────────────────────────────────
self.addEventListener('install', (event) => {
    console.log('✅ Service Worker installed');
    self.skipWaiting();
});
 
// ─── التفعيل ──────────────────────────────────────────────
self.addEventListener('activate', (event) => {
    console.log('✅ Service Worker activated');
    event.waitUntil(clients.claim());
});
 
// ─── استقبال Push Notification من السيرفر ───────────────
self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data?.json() || {};
    } catch (e) {
        data = { title: '📢 إشعار جديد', body: event.data?.text() || '' };
    }
 
    const options = {
        body: data.body || 'لديك إشعار جديد',
        icon: data.icon || '/images/logo.png',
        badge: '/images/logo.png',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [200, 100, 200, 100, 200],
        tag: data.tag || 'bsu-notification',
        renotify: true,
        data: {
            url: data.url || '/',
            notificationId: data.id,
        },
        actions: [
            { action: 'view', title: '👁️ عرض', icon: '/images/logo.png' },
            { action: 'dismiss', title: '✕ إغلاق' }
        ]
    };
 
    event.waitUntil(
        self.registration.showNotification(data.title || '📢 إشعار من منصة BSU', options)
    );
});
 
// ─── النقر على الإشعار ───────────────────────────────────
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
 
    if (event.action === 'dismiss') return;
 
    const targetUrl = event.notification.data?.url || '/notification';
 
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
            // إذا كانت النافذة مفتوحة، ركز عليها
            for (const client of clientList) {
                if (client.url.includes(self.location.origin) && 'focus' in client) {
                    client.navigate(targetUrl);
                    return client.focus();
                }
            }
            // إذا لم تكن مفتوحة، افتح نافذة جديدة
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});
 
// ─── إغلاق الإشعار ───────────────────────────────────────
self.addEventListener('notificationclose', (event) => {
    console.log('Notification closed:', event.notification.tag);
});
 
// ─── رسائل من التطبيق ────────────────────────────────────
self.addEventListener('message', (event) => {
    if (event.data?.type === 'SHOW_NOTIFICATION') {
        const { title, body, icon, url } = event.data;
        self.registration.showNotification(title, {
            body,
            icon: icon || '/images/logo.png',
            badge: '/images/logo.png',
            dir: 'rtl',
            data: { url: url || '/notification' },
            vibrate: [200, 100, 200],
        });
    }
});