const C='dragon9-hologram-v1',A=['/','/index.html','/manifest.json','/shaders/hologram.vert','/shaders/hologram.frag'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/telemetry')||u.protocol==='ws:'||u.protocol==='wss:')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res&&res.status===200&&(res.type==='basic'||res.type==='cors')){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl));}return res;})));});
