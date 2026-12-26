const CACHE_NAME = '__CACHE_NAME__';
const PRECACHE_URLS = __PRECACHE_URLS__;

const NEVER_CACHE_HOSTS = [
    'firestore.googleapis.com',
    'firebase.googleapis.com',
    'identitytoolkit.googleapis.com',
    'securetoken.googleapis.com',
    'accounts.google.com',
    'apis.google.com',
    'generativelanguage.googleapis.com',
    'google.serper.dev',
    'api.themoviedb.org',
    'www.googleapis.com',
    'firebaseio.com'
];

const STATIC_CDN_HOSTS = [
    'unpkg.com',
    'fonts.googleapis.com',
    'fonts.gstatic.com'
];

function isBlockedHost(url) {
    if (NEVER_CACHE_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) {
        return true;
    }
    if (url.pathname.indexOf('/__/auth/') !== -1) {
        return true;
    }
    return false;
}

function isAllowedStaticCdn(url) {
    if (STATIC_CDN_HOSTS.some((h) => url.hostname === h)) return true;
    if (url.hostname === 'www.gstatic.com' && url.pathname.indexOf('/firebasejs/') === 0) return true;
    return false;
}

function isNavigationOrIndex(request, url) {
    if (request.mode === 'navigate') return true;
    if (url.origin === self.location.origin) {
        const p = url.pathname;
        if (p === '/' || p.endsWith('/index.html') || p.endsWith('/')) return true;
    }
    return false;
}

function cachePutSafe(cacheName, request, response) {
    if (!response) return;
    if (response.status === 200 || response.type === 'opaque') {
        const clone = response.clone();
        caches.open(cacheName).then((cache) => cache.put(request, clone)).catch(() => {});
    }
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(PRECACHE_URLS).catch(() => {});
        })
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;

    let url;
    try {
        url = new URL(request.url);
    } catch (e) {
        return;
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

    // Nunca guardar em cache chamadas de login, Firestore, IA ou APIs externas
    if (isBlockedHost(url)) return;

    const sameOrigin = url.origin === self.location.origin;

    if (sameOrigin && isNavigationOrIndex(request, url)) {
        // index.html: network-first com fallback offline no cache
        event.respondWith(
            fetch(request)
                .then((response) => {
                    cachePutSafe(CACHE_NAME, './index.html', response);
                    return response;
                })
                .catch(() => {
                    return caches.match(request).then((hit) => hit || caches.match('./index.html') || caches.match('./'));
                })
        );
        return;
    }

    if (sameOrigin || isAllowedStaticCdn(url)) {
        // JS, CSS, imagens e assets estáticos versionados: cache-first
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) return cached;
                return fetch(request).then((response) => {
                    cachePutSafe(CACHE_NAME, request, response);
                    return response;
                });
            })
        );
    }
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (event.data && event.data.type === 'SHOW_REST_NOTIFICATION') {
        const title = event.data.title || 'Descanso finalizado!';
        const body = event.data.body || 'Hora da próxima série!';
        event.waitUntil(
            self.registration.showNotification(title, {
                body,
                icon: './icons/icon-192.png',
                badge: './icons/icon-192.png',
                tag: 'descanso-treino',
                renotify: true,
                vibrate: [300, 120, 300, 120, 300]
            })
        );
    } else if (event.data && event.data.type === 'SHOW_WATER_REMINDER') {
        const title = event.data.title || 'Hora de beber água!';
        const body = event.data.body || 'Você ainda não bateu sua meta de hidratação hoje.';
        event.waitUntil(
            self.registration.showNotification(title, {
                body,
                icon: './art/mascote-dieta.png',
                badge: './icons/icon-192.png',
                tag: 'lembrete-agua',
                renotify: true,
                vibrate: [200, 100, 200]
            })
        );
    }
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
            for (const client of clients) {
                if ('focus' in client) return client.focus();
            }
            if (self.clients.openWindow) return self.clients.openWindow('./index.html');
        })
    );
});
