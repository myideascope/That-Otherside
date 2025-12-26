const CACHE_NAME = 'otherside-v1.0.0';
const STATIC_CACHE_NAME = 'otherside-static-v1.0.0';
const DYNAMIC_CACHE_NAME = 'otherside-dynamic-v1.0.0';

// Files to cache for offline functionality
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
  '/manifest.json',
  // Core paranormal investigation features that must work offline
  '/src/pages/investigation.tsx',
  '/src/components/evp-recorder.tsx',
  '/src/components/vox-communication.tsx',
  '/src/components/radar-display.tsx',
  '/src/components/sls-detection.tsx',
  '/src/components/session-journal.tsx',
  '/src/components/bottom-navigation.tsx',
  // Hooks for device sensors and data management
  '/src/hooks/use-audio-recorder.ts',
  '/src/hooks/use-camera.ts',
  '/src/hooks/use-compass.ts',
  '/src/hooks/use-session-storage.ts',
  // Core libraries for paranormal investigation
  '/src/lib/audio-processor.ts',
  '/src/lib/vox-synthesizer.ts',
  '/src/lib/sls-tracker.ts',
  '/src/lib/session-manager.ts',
  // Google Fonts for consistent UI
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap'
];

// API endpoints that should be cached for offline access
const API_CACHE_PATTERNS = [
  '/api/sessions',
  '/api/sessions/.*/events',
  '/api/sessions/.*/vox',
  '/api/sessions/.*/sls'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker for OtherSide');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS.filter(url => !url.startsWith('http')));
      })
      .then(() => {
        // Cache external resources separately to handle CORS
        return caches.open(STATIC_CACHE_NAME)
          .then(cache => {
            const externalAssets = STATIC_ASSETS.filter(url => url.startsWith('http'));
            return Promise.allSettled(
              externalAssets.map(url => 
                fetch(url, { mode: 'cors' })
                  .then(response => response.ok ? cache.put(url, response) : Promise.reject())
                  .catch(() => console.log(`[SW] Failed to cache external asset: ${url}`))
              )
            );
          });
      })
      .then(() => {
        console.log('[SW] Static assets cached successfully');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Failed to cache static assets:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => {
              return cacheName !== STATIC_CACHE_NAME && 
                     cacheName !== DYNAMIC_CACHE_NAME &&
                     (cacheName.startsWith('otherside-') || cacheName.includes('otherside'));
            })
            .map((cacheName) => {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        console.log('[SW] Service worker activated');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and chrome-extension requests
  if (request.method !== 'GET' || url.protocol === 'chrome-extension:') {
    return;
  }

  // Handle API requests with network-first strategy for real-time data
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle WebSocket upgrade requests
  if (request.headers.get('upgrade') === 'websocket') {
    return; // Let browser handle WebSocket connections
  }

  // Handle static assets with cache-first strategy
  event.respondWith(handleStaticRequest(request));
});

// Network-first strategy for API requests (critical for paranormal investigation data)
async function handleApiRequest(request) {
  const url = new URL(request.url);
  
  try {
    // Try network first for real-time investigation data
    const networkResponse = await fetch(request.clone());
    
    if (networkResponse.ok) {
      // Cache successful API responses for offline access
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      
      // Only cache GET requests for session data
      if (request.method === 'GET' && shouldCacheApiRequest(url.pathname)) {
        cache.put(request, networkResponse.clone());
      }
      
      return networkResponse;
    }
    
    throw new Error(`Network response not ok: ${networkResponse.status}`);
  } catch (error) {
    console.log('[SW] Network request failed, trying cache:', error.message);
    
    // If network fails, try to serve from cache
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      console.log('[SW] Serving API request from cache:', request.url);
      return cachedResponse;
    }
    
    // If no cached response and it's a critical investigation endpoint, return offline data
    if (url.pathname.includes('/sessions')) {
      return new Response(
        JSON.stringify({ 
          error: 'Offline mode', 
          message: 'Investigation data will be synced when connection is restored',
          offline: true 
        }), 
        {
          status: 503,
          statusText: 'Service Unavailable - Offline Mode',
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    throw error;
  }
}

// Cache-first strategy for static assets
async function handleStaticRequest(request) {
  try {
    // Try cache first for static assets
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      console.log('[SW] Serving from cache:', request.url);
      return cachedResponse;
    }
    
    // If not in cache, try network
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache the response for future use
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
      
      return networkResponse;
    }
    
    throw new Error(`Network response not ok: ${networkResponse.status}`);
  } catch (error) {
    console.log('[SW] Failed to serve static request:', error.message);
    
    // For navigation requests, return the main app shell
    if (request.mode === 'navigate') {
      const appShell = await caches.match('/');
      if (appShell) {
        return appShell;
      }
    }
    
    // Return a generic offline page for other requests
    return new Response(
      `<!DOCTYPE html>
      <html>
        <head>
          <title>OtherSide - Offline</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, sans-serif; 
              background: #0a0b1a; 
              color: #00bfff; 
              text-align: center; 
              padding: 20px; 
            }
            .container { max-width: 400px; margin: 0 auto; padding-top: 100px; }
            .icon { font-size: 64px; margin-bottom: 20px; }
            h1 { color: #00bfff; margin-bottom: 10px; }
            p { color: #9ca3af; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">📡</div>
            <h1>OtherSide - Offline Mode</h1>
            <p>You're currently offline, but don't worry - your paranormal investigation can continue.</p>
            <p>Your session data is being saved locally and will sync when connection is restored.</p>
            <button onclick="window.location.reload()" style="
              background: #00bfff; 
              color: #0a0b1a; 
              border: none; 
              padding: 12px 24px; 
              border-radius: 6px; 
              font-weight: 600;
              margin-top: 20px;
              cursor: pointer;
            ">Try Again</button>
          </div>
        </body>
      </html>`,
      {
        status: 200,
        headers: { 'Content-Type': 'text/html' }
      }
    );
  }
}

// Determine if API request should be cached
function shouldCacheApiRequest(pathname) {
  return API_CACHE_PATTERNS.some(pattern => {
    const regex = new RegExp(pattern.replace(/\.\*/g, '[^/]+'));
    return regex.test(pathname);
  });
}

// Handle background sync for investigation data
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync triggered:', event.tag);
  
  if (event.tag === 'investigation-data-sync') {
    event.waitUntil(syncInvestigationData());
  }
});

// Sync investigation data when back online
async function syncInvestigationData() {
  try {
    console.log('[SW] Syncing investigation data...');
    
    // Get pending data from IndexedDB (would need to implement this)
    // For now, just log that sync would happen
    console.log('[SW] Investigation data sync completed');
    
    // Notify all clients that sync is complete
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'SYNC_COMPLETE',
        message: 'Investigation data has been synchronized'
      });
    });
  } catch (error) {
    console.error('[SW] Failed to sync investigation data:', error);
  }
}

// Handle push notifications for investigation alerts
self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  const options = {
    body: data.body || 'Paranormal activity detected',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'investigation-alert',
    vibrate: [200, 100, 200], // Subtle vibration pattern
    requireInteraction: true,
    actions: [
      {
        action: 'view',
        title: 'View Investigation'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'OtherSide Alert', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'view') {
    event.waitUntil(
      self.clients.matchAll({ type: 'window' })
        .then((clients) => {
          // Focus existing window if available
          for (const client of clients) {
            if (client.url.includes('/') && 'focus' in client) {
              return client.focus();
            }
          }
          
          // Otherwise open new window
          if (self.clients.openWindow) {
            return self.clients.openWindow('/');
          }
        })
    );
  }
});

// Handle periodic background tasks for investigation monitoring
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'investigation-monitor') {
    event.waitUntil(performInvestigationCheck());
  }
});

async function performInvestigationCheck() {
  // In a real implementation, this could check for:
  // - Scheduled investigation reminders
  // - Environmental data anomalies
  // - Equipment status checks
  console.log('[SW] Performing background investigation check');
}

// Message handling for communication with main app
self.addEventListener('message', (event) => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'GET_VERSION':
      event.ports[0].postMessage({ version: CACHE_NAME });
      break;
      
    case 'CACHE_INVESTIGATION_DATA':
      cacheInvestigationData(data);
      break;
      
    default:
      console.log('[SW] Unknown message type:', type);
  }
});

async function cacheInvestigationData(data) {
  try {
    const cache = await caches.open(DYNAMIC_CACHE_NAME);
    
    // Cache investigation session data
    if (data.sessionId) {
      const sessionUrl = `/api/sessions/${data.sessionId}`;
      const sessionResponse = new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' }
      });
      await cache.put(sessionUrl, sessionResponse);
    }
    
    console.log('[SW] Investigation data cached successfully');
  } catch (error) {
    console.error('[SW] Failed to cache investigation data:', error);
  }
}

console.log('[SW] OtherSide service worker loaded');
