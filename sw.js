const CACHE = 'chaos-v13-7-neu';
const ASSETS = [
  './','index.html','manifest.json','cap-ble.js',
  'style-1.css','style-2.css','style-3.css',
  'icons-1.js','icons-2.js','icons-3.js',
  'engine-1.js','engine-2.js','engine-3.js',
  'ui-1.js','ui-2.js','ui-3.js','ui-4.js','ui-5.js','ui-6.js'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  e.respondWith(caches.match(e.request).then(r=>r || fetch(e.request)));
});
